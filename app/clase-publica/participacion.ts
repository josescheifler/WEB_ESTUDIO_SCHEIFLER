"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CLASE, isDocente } from "./auth";
import { CAMPOS, ENFOQUES, MAX_CAMPO, RONDA, esActividad, type Actividad, type Enfoque, type Grilla, type Ticket } from "./contenido";

// Participación en vivo: los celulares consultan qué actividad está abierta y mandan sus respuestas;
// el docente abre y cierra actividades (al cambiar de diapositiva) y lee los resultados.

const TOKEN = /^[A-Za-z0-9-]{16,64}$/;
const limpio = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const enfoque = (v: unknown): Enfoque | null => (ENFOQUES.some((e) => e.k === v) ? (v as Enfoque) : null);

async function actividadAbierta(): Promise<Actividad | null> {
  const e = await prisma.estadoClase.findUnique({ where: { clase: CLASE } });
  return esActividad(e?.actividad) ? e.actividad : null;
}

export type Sala = { actividad: Actividad | null; mia: unknown; error?: string };

/** Público: lo consulta cada celular cada pocos segundos. */
export async function estadoSala(participante: string): Promise<Sala> {
  try {
    const actividad = await actividadAbierta();
    let mia: unknown = null;
    if (actividad && TOKEN.test(participante)) {
      const r = await prisma.respuesta.findUnique({ where: { clase_actividad_participante: { clase: CLASE, actividad, participante } } });
      mia = r ? JSON.parse(r.valor) : null;
    }
    return { actividad, mia };
  } catch (error) {
    console.error("[clase-publica] estadoSala:", error);
    return { actividad: null, mia: null, error: "Sin conexión" };
  }
}

/** Valida y normaliza la respuesta según la actividad. Devuelve null si no sirve. */
function normalizar(actividad: Actividad, v: unknown): unknown {
  if (actividad === "credito") return v === "si" || v === "no" ? v : null;
  if (actividad === "ronda") {
    if (!Array.isArray(v) || v.length !== RONDA.length) return null;
    const r = v.map((x) => (x === null ? null : enfoque(x)));
    return r.some((x, i) => x === null && v[i] !== null) ? null : r;
  }
  if (actividad === "grilla") {
    const g = v as Partial<Grilla> | null;
    if (!g || typeof g !== "object" || ![1, 2, 3].includes(Number(g.caso))) return null;
    const lado = (o: unknown) => Object.fromEntries(CAMPOS.map((c) => [c.k, limpio((o as Record<string, unknown> | null)?.[c.k], MAX_CAMPO)]));
    const out: Grilla = { caso: Number(g.caso), grupo: limpio(g.grupo, 120), cuanti: lado(g.cuanti), cuali: lado(g.cuali), mixto: limpio(g.mixto, 240) };
    return out.cuanti.pregunta || out.cuali.pregunta ? out : null;
  }
  const t = v as Partial<Ticket> | null;
  if (!t || typeof t !== "object") return null;
  const e = enfoque(t.enfoque);
  const pregunta = limpio(t.pregunta, 240);
  return e && pregunta.length >= 10 ? ({ pregunta, enfoque: e, porque: limpio(t.porque, 200) } satisfies Ticket) : null;
}

export async function responder(participante: string, autor: string, actividad: string, valor: unknown): Promise<{ ok: boolean; mensaje: string }> {
  if (!TOKEN.test(participante) || !esActividad(actividad)) return { ok: false, mensaje: "Datos inválidos." };
  const nombre = limpio(autor, 120) || "Anónimo";

  // Toda un aula puede salir por la misma IP (wifi de la facultad): límites holgados.
  const ip = clientIp(await headers());
  if (!rateLimit(`clase:resp:${participante}`, 40, 60_000).ok || !rateLimit(`clase:resp-ip:${ip}`, 1500, 10 * 60_000).ok) {
    return { ok: false, mensaje: "Demasiados envíos seguidos. Esperá un momento." };
  }

  const v = normalizar(actividad, valor);
  if (v === null) return { ok: false, mensaje: actividad === "ticket" ? "Escribí la pregunta y elegí un enfoque." : "Completá la respuesta." };

  try {
    if ((await actividadAbierta()) !== actividad) return { ok: false, mensaje: "Esta actividad ya se cerró." };
    const data = { autor: nombre, valor: JSON.stringify(v) };
    await prisma.respuesta.upsert({
      where: { clase_actividad_participante: { clase: CLASE, actividad, participante } },
      create: { clase: CLASE, actividad, participante, ...data },
      update: data,
    });
    return { ok: true, mensaje: "¡Enviado!" };
  } catch (error) {
    console.error("[clase-publica] responder:", error);
    return { ok: false, mensaje: "No se pudo enviar. Probá de nuevo." };
  }
}

// ---------- Docente ----------

export async function fijarActividad(actividad: string | null): Promise<boolean> {
  if (!(await isDocente())) return false;
  const a = esActividad(actividad) ? actividad : null;
  try {
    await prisma.estadoClase.upsert({ where: { clase: CLASE }, create: { clase: CLASE, actividad: a }, update: { actividad: a } });
    return true;
  } catch (error) {
    console.error("[clase-publica] fijarActividad:", error);
    return false;
  }
}

export type GrillaEnviada = Grilla & { id: number; autor: string };
export type TicketEnviado = Ticket & { id: number; autor: string };
export type Resultados = {
  sesion: boolean;
  actividad: Actividad | null;
  credito: { si: number; no: number };
  ronda: Record<Enfoque, number>[];
  rondaTotal: number;
  grillas: GrillaEnviada[];
  tickets: TicketEnviado[];
};

const vacio = (): Resultados => ({
  sesion: false,
  actividad: null,
  credito: { si: 0, no: 0 },
  ronda: RONDA.map(() => ({ cuanti: 0, cuali: 0, mixto: 0 })),
  rondaTotal: 0,
  grillas: [],
  tickets: [],
});

export async function resultados(): Promise<Resultados> {
  const r = vacio();
  if (!(await isDocente())) return r;
  r.sesion = true;
  try {
    const [filas, actividad] = await Promise.all([
      prisma.respuesta.findMany({ where: { clase: CLASE }, orderBy: { updatedAt: "asc" }, take: 2000 }),
      actividadAbierta(),
    ]);
    r.actividad = actividad;
    for (const f of filas) {
      const v = JSON.parse(f.valor);
      if (f.actividad === "credito" && (v === "si" || v === "no")) r.credito[v as "si" | "no"]++;
      else if (f.actividad === "ronda" && Array.isArray(v)) {
        r.rondaTotal++;
        v.forEach((x: Enfoque | null, i: number) => x && r.ronda[i] && r.ronda[i][x]++);
      } else if (f.actividad === "grilla") r.grillas.push({ ...(v as Grilla), id: f.id, autor: f.autor });
      else if (f.actividad === "ticket") r.tickets.push({ ...(v as Ticket), id: f.id, autor: f.autor });
    }
  } catch (error) {
    console.error("[clase-publica] resultados:", error);
  }
  return r;
}

/** Borra respuestas (por ejemplo, las del ensayo). Sin actividad, borra todas. */
export async function borrarRespuestas(actividad?: string): Promise<boolean> {
  if (!(await isDocente())) return false;
  try {
    await prisma.respuesta.deleteMany({ where: { clase: CLASE, ...(esActividad(actividad) ? { actividad } : {}) } });
    return true;
  } catch (error) {
    console.error("[clase-publica] borrarRespuestas:", error);
    return false;
  }
}
