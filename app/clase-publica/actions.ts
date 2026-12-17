"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CLASE, COOKIE, isDocente, sessionToken } from "./auth";

export type Resultado = { ok: boolean; mensaje: string };
export type Asistente = { id: number; nombre: string; rol: string | null; origen: string; hora: string };

const ROLES = ["Estudiante", "Jurado", "Docente", "Veedor/a", "Otro"];

function texto(formData: FormData, name: string, max: number) {
  const v = formData.get(name);
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function rolValido(rol: string) {
  return ROLES.includes(rol) ? rol : null;
}

function nombreValido(nombre: string) {
  // Letras (con tildes), espacios, apóstrofo, punto y guion. Al menos 3 caracteres.
  return nombre.length >= 3 && /^[\p{L}][\p{L} .'’-]*$/u.test(nombre);
}

function claveCorrecta(input: string, expected: string) {
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function ingresar(formData: FormData): Promise<Resultado> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return { ok: false, mensaje: "Falta configurar ADMIN_PASSWORD en el servidor." };

  const ip = clientIp(await headers());
  const intentos = rateLimit(`clase:fail:${ip}`, 5, 15 * 60_000);
  if (!intentos.ok) {
    return { ok: false, mensaje: `Demasiados intentos. Probá en ${Math.ceil(intentos.retryAfterSec / 60)} min.` };
  }

  const clave = formData.get("clave");
  if (typeof clave !== "string" || !claveCorrecta(clave, expected)) {
    await new Promise((r) => setTimeout(r, 800));
    return { ok: false, mensaje: "Clave incorrecta." };
  }

  (await cookies()).set(COOKIE, sessionToken()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/clase-publica",
    maxAge: 60 * 60 * 12,
  });
  return { ok: true, mensaje: "Adentro." };
}

export async function salir() {
  (await cookies()).set(COOKIE, "", { path: "/clase-publica", maxAge: 0 });
}

/** Registro público: lo usa cada asistente desde el QR. */
export async function anotarse(formData: FormData): Promise<Resultado> {
  if (texto(formData, "sitio", 200)) return { ok: true, mensaje: "¡Listo!" }; // trampa para bots

  // Holgado: toda el aula puede salir por la misma IP (wifi de la facultad).
  const ip = clientIp(await headers());
  const limite = rateLimit(`clase:registro:${ip}`, 150, 10 * 60_000);
  if (!limite.ok) return { ok: false, mensaje: "Ya se registraron varias personas desde este equipo. Esperá unos minutos." };

  const nombre = texto(formData, "nombre", 120);
  if (!nombreValido(nombre)) return { ok: false, mensaje: "Escribí tu nombre y apellido (solo letras)." };

  try {
    await prisma.asistente.create({ data: { clase: CLASE, nombre, rol: rolValido(texto(formData, "rol", 40)), origen: "qr" } });
    return { ok: true, mensaje: `¡Gracias, ${nombre.split(" ")[0]}! Ya quedaste registrado/a.` };
  } catch (error) {
    console.error("[clase-publica] registro:", error);
    return { ok: false, mensaje: "No se pudo guardar. Avisale al docente." };
  }
}

export async function agregarManual(formData: FormData): Promise<Resultado> {
  if (!(await isDocente())) return { ok: false, mensaje: "Sesión vencida: volvé a ingresar." };
  const nombre = texto(formData, "nombre", 120);
  if (!nombreValido(nombre)) return { ok: false, mensaje: "Nombre inválido." };
  try {
    await prisma.asistente.create({ data: { clase: CLASE, nombre, rol: rolValido(texto(formData, "rol", 40)), origen: "manual" } });
    return { ok: true, mensaje: `${nombre} agregado/a.` };
  } catch (error) {
    console.error("[clase-publica] manual:", error);
    return { ok: false, mensaje: "Error al guardar en la base de datos." };
  }
}

export async function borrarAsistente(id: number): Promise<Resultado> {
  if (!(await isDocente())) return { ok: false, mensaje: "Sesión vencida: volvé a ingresar." };
  try {
    await prisma.asistente.deleteMany({ where: { id, clase: CLASE } });
    return { ok: true, mensaje: "Borrado." };
  } catch (error) {
    console.error("[clase-publica] borrar:", error);
    return { ok: false, mensaje: "No se pudo borrar." };
  }
}

export type Lista = { sesion: boolean; asistentes: Asistente[]; error?: string };

export async function listarAsistentes(): Promise<Lista> {
  if (!(await isDocente())) return { sesion: false, asistentes: [] };
  try {
    const filas = await prisma.asistente.findMany({ where: { clase: CLASE }, orderBy: { createdAt: "asc" }, take: 500 });
    return {
      sesion: true,
      asistentes: filas.map((f) => ({
        id: f.id,
        nombre: f.nombre,
        rol: f.rol,
        origen: f.origen,
        hora: f.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error("[clase-publica] listar:", error);
    return { sesion: true, asistentes: [], error: "No hay conexión con la base de datos." };
  }
}
