"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  BIBLIOGRAFIA,
  CALIDAD,
  CAMPOS,
  CASOS,
  CONSIGNA,
  ENFOQUES,
  MATRIZ,
  MAX_CAMPO,
  MIXTOS,
  PREGUNTA_CREDITO,
  RONDA,
  type Actividad,
  type Enfoque,
  type Grilla,
  type Ticket,
} from "../contenido";
import { leerIdentidad, type Identidad } from "../identidad";
import { estadoSala, responder } from "../participacion";

const AZUL = "#2F6690";
const NARANJA = "#D9822B";
const VERDE = "#1F4E3D";
const colorEnfoque: Record<Enfoque, string> = { cuanti: AZUL, cuali: NARANJA, mixto: VERDE };

type Enviar = (valor: unknown) => Promise<boolean>;
type Pestana = "ahora" | "casos" | "material";

const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-3xl bg-white p-5 text-[#1C2B24] shadow-lg ${className}`}>{children}</div>
);
const Titulo = ({ children }: { children: ReactNode }) => <h2 className="font-serif text-2xl font-semibold leading-tight text-[#1F4E3D]">{children}</h2>;
const campo =
  "mt-1 w-full rounded-xl border border-[#C9D9CF] px-3 py-2 text-base focus:border-[#1F4E3D] focus:outline-none focus:ring-2 focus:ring-[#1F4E3D]/20";

// ---------- Actividades ----------

function Credito({ mia, enviar }: { mia: unknown; enviar: Enviar }) {
  const [v, setV] = useState<string | null>(typeof mia === "string" ? mia : null);
  return (
    <Card>
      <div className="text-xs font-semibold uppercase tracking-widest text-[#7A9E8A]">Votación</div>
      <Titulo>{PREGUNTA_CREDITO}</Titulo>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {[["si", "Sí"], ["no", "No"]].map(([k, t]) => (
          <button
            key={k}
            onClick={async () => { setV(k); await enviar(k); }}
            className={`rounded-2xl py-6 text-2xl font-bold transition ${v === k ? "bg-[#1F4E3D] text-white ring-4 ring-[#D9822B]" : "bg-[#EEF4F0] text-[#1F4E3D]"}`}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-[#5B6B63]">{v ? "Tu voto ya cuenta en la pantalla. Podés cambiarlo." : "Tocá una opción: el resultado aparece en la pantalla."}</p>
    </Card>
  );
}

function Ronda({ mia, enviar }: { mia: unknown; enviar: Enviar }) {
  const [v, setV] = useState<(Enfoque | null)[]>(Array.isArray(mia) ? (mia as (Enfoque | null)[]) : RONDA.map(() => null));
  async function elegir(i: number, e: Enfoque) {
    const nuevo = v.map((x, j) => (j === i ? e : x));
    setV(nuevo);
    await enviar(nuevo);
  }
  return (
    <div className="space-y-3">
      <Card>
        <div className="text-xs font-semibold uppercase tracking-widest text-[#7A9E8A]">Ronda rápida</div>
        <Titulo>¿Cuanti, cuali o mixto?</Titulo>
        <p className="mt-1 text-sm text-[#5B6B63]">Elegí un enfoque para cada tema. Pensá el porqué: el docente lo va a preguntar.</p>
      </Card>
      {RONDA.map((c, i) => (
        <Card key={c.t}>
          <div className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1F4E3D] font-semibold text-white">{i + 1}</span>
            <p className="text-base leading-snug">{c.t}</p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {ENFOQUES.map((e) => (
              <button
                key={e.k}
                onClick={() => elegir(i, e.k)}
                className="rounded-xl border-2 py-2 text-sm font-semibold transition"
                style={v[i] === e.k ? { background: colorEnfoque[e.k], borderColor: colorEnfoque[e.k], color: "#fff" } : { borderColor: "#C9D9CF", color: colorEnfoque[e.k] }}
              >
                {e.t}
              </button>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

const BORRADOR = "cp_grilla";
const grillaVacia = (): Grilla => ({ caso: 0, grupo: "", cuanti: {}, cuali: {}, mixto: "" });

function GrillaForm({ mia, enviar }: { mia: unknown; enviar: Enviar }) {
  const [g, setG] = useState<Grilla>(() => {
    if (mia && typeof mia === "object") return mia as Grilla;
    try {
      return { ...grillaVacia(), ...JSON.parse(localStorage.getItem(BORRADOR) ?? "{}") };
    } catch {
      return grillaVacia();
    }
  });
  const [enviada, setEnviada] = useState(!!mia);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    localStorage.setItem(BORRADOR, JSON.stringify(g));
  }, [g]);

  const cambiar = (lado: "cuanti" | "cuali", k: string, t: string) => {
    setEnviada(false);
    setG((x) => ({ ...x, [lado]: { ...x[lado], [k]: t } }));
  };
  const caso = CASOS.find((c) => c.n === g.caso);

  return (
    <div className="space-y-3">
      <Card>
        <div className="text-xs font-semibold uppercase tracking-widest text-[#7A9E8A]">Trabajo práctico · una grilla por grupo</div>
        <Titulo>Grilla de diseño</Titulo>
        <p className="mt-1 text-sm text-[#5B6B63]">{CONSIGNA}</p>
        <div className="mt-4 text-sm font-semibold">Caso del grupo</div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {CASOS.map((c) => (
            <button key={c.n} onClick={() => { setEnviada(false); setG((x) => ({ ...x, caso: c.n })); }} className={`rounded-xl py-3 text-lg font-bold ${g.caso === c.n ? "bg-[#D9822B] text-white" : "bg-[#F6E3CF] text-[#1F4E3D]"}`}>
              {c.n}
            </button>
          ))}
        </div>
        {caso && (
          <div className="mt-3 rounded-2xl bg-[#EEF4F0] p-3 text-sm leading-snug">
            <b>{caso.titulo}.</b> {caso.texto}
          </div>
        )}
        <label className="mt-4 block text-sm font-semibold">
          Integrantes
          <input value={g.grupo} maxLength={120} onChange={(e) => { setEnviada(false); setG((x) => ({ ...x, grupo: e.target.value })); }} placeholder="Nombres del grupo" className={campo} />
        </label>
      </Card>

      {(["cuanti", "cuali"] as const).map((lado) => (
        <details key={lado} open={lado === "cuanti"} className="rounded-3xl bg-white text-[#1C2B24] shadow-lg">
          <summary className="cursor-pointer rounded-3xl px-5 py-4 text-lg font-bold text-white" style={{ background: lado === "cuanti" ? AZUL : NARANJA }}>
            Versión {lado === "cuanti" ? "cuantitativa" : "cualitativa"}
          </summary>
          <div className="space-y-3 p-5">
            {CAMPOS.map((c) => (
              <label key={c.k} className="block text-sm font-semibold">
                {c.t} <span className="font-normal text-[#7A9E8A]">· {c.ayuda}</span>
                <textarea rows={c.k === "pregunta" || c.k === "objetivo" ? 3 : 2} maxLength={MAX_CAMPO} value={g[lado][c.k] ?? ""} onChange={(e) => cambiar(lado, c.k, e.target.value)} className={campo} />
              </label>
            ))}
          </div>
        </details>
      ))}

      <Card>
        <label className="block text-sm font-semibold">
          Diseño mixto propuesto (una oración)
          <textarea rows={3} maxLength={240} value={g.mixto} onChange={(e) => { setEnviada(false); setG((x) => ({ ...x, mixto: e.target.value })); }} className={campo} />
        </label>
        <button
          disabled={!g.caso || ocupado}
          onClick={async () => { setOcupado(true); setEnviada(await enviar(g)); setOcupado(false); }}
          className="mt-4 w-full rounded-full bg-[#D9822B] py-4 text-lg font-semibold text-white disabled:opacity-50"
        >
          {ocupado ? "Enviando…" : enviada ? "Enviada ✓ · volver a enviar" : "Enviar grilla"}
        </button>
        <p className="mt-2 text-xs text-[#5B6B63]">{g.caso ? "Se guarda en este celular mientras escriben. Pueden corregir y reenviar hasta la puesta en común." : "Primero elijan el número de caso."}</p>
      </Card>
    </div>
  );
}

function TicketForm({ mia, enviar }: { mia: unknown; enviar: Enviar }) {
  const [t, setT] = useState<Ticket>(() => (mia && typeof mia === "object" ? (mia as Ticket) : { pregunta: "", enfoque: "" as Enfoque, porque: "" }));
  const [enviado, setEnviado] = useState(!!mia);
  const [ocupado, setOcupado] = useState(false);
  const set = (p: Partial<Ticket>) => { setEnviado(false); setT((x) => ({ ...x, ...p })); };
  return (
    <Card>
      <div className="text-xs font-semibold uppercase tracking-widest text-[#7A9E8A]">Ticket de salida</div>
      <Titulo>Una pregunta sobre tu futura profesión</Titulo>
      <label className="mt-4 block text-sm font-semibold">
        Tu pregunta de investigación
        <textarea rows={3} maxLength={240} value={t.pregunta} onChange={(e) => set({ pregunta: e.target.value })} className={campo} placeholder="¿…?" />
      </label>
      <div className="mt-3 text-sm font-semibold">Enfoque que usarías</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {ENFOQUES.map((e) => (
          <button key={e.k} onClick={() => set({ enfoque: e.k })} className="rounded-xl border-2 py-2 text-sm font-semibold" style={t.enfoque === e.k ? { background: colorEnfoque[e.k], borderColor: colorEnfoque[e.k], color: "#fff" } : { borderColor: "#C9D9CF", color: colorEnfoque[e.k] }}>
            {e.t}
          </button>
        ))}
      </div>
      <label className="mt-3 block text-sm font-semibold">
        ¿Por qué?
        <textarea rows={2} maxLength={200} value={t.porque} onChange={(e) => set({ porque: e.target.value })} className={campo} />
      </label>
      <button
        disabled={ocupado || t.pregunta.trim().length < 10 || !t.enfoque}
        onClick={async () => { setOcupado(true); setEnviado(await enviar(t)); setOcupado(false); }}
        className="mt-4 w-full rounded-full bg-[#D9822B] py-4 text-lg font-semibold text-white disabled:opacity-50"
      >
        {ocupado ? "Enviando…" : enviado ? "Enviado ✓ · gracias" : "Enviar"}
      </button>
    </Card>
  );
}

// ---------- Material ----------

function Casos() {
  return (
    <div className="space-y-3">
      {CASOS.map((c) => (
        <Card key={c.n}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9822B] text-lg font-bold text-white">{c.n}</span>
            <Titulo>{c.titulo}</Titulo>
          </div>
          <p className="mt-3 leading-snug">{c.texto}</p>
        </Card>
      ))}
      <Card>
        <Titulo>Consigna</Titulo>
        <p className="mt-2 leading-snug">{CONSIGNA}</p>
        <div className="mt-3 text-sm font-semibold">La grilla tiene estas filas, en versión cuantitativa y cualitativa:</div>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {CAMPOS.map((c) => <li key={c.k}><b>{c.t}</b> · {c.ayuda}</li>)}
        </ol>
      </Card>
    </div>
  );
}

function Material() {
  return (
    <div className="space-y-3">
      <Card>
        <Titulo>Matriz comparativa</Titulo>
        <p className="mt-1 text-xs text-[#5B6B63]">Es un tipo ideal: en la práctica los rasgos se combinan.</p>
        <div className="mt-3 space-y-3">
          {MATRIZ.map(([d, a, b]) => (
            <div key={d} className="rounded-2xl bg-[#EEF4F0] p-3 text-sm">
              <div className="font-bold text-[#1F4E3D]">{d}</div>
              <div className="mt-1"><span className="font-semibold" style={{ color: AZUL }}>Cuanti:</span> {a}</div>
              <div><span className="font-semibold" style={{ color: NARANJA }}>Cuali:</span> {b}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <Titulo>Criterios de calidad</Titulo>
        {(["cuanti", "cuali"] as const).map((k) => (
          <div key={k} className="mt-3">
            <div className="text-sm font-bold" style={{ color: colorEnfoque[k] }}>{k === "cuanti" ? "Cuantitativo" : "Cualitativo"}</div>
            <ul className="mt-1 space-y-1 text-sm">
              {CALIDAD[k].map(([t, d]) => <li key={t}><b>{t}:</b> {d}</li>)}
            </ul>
          </div>
        ))}
      </Card>
      <Card>
        <Titulo>Diseños mixtos</Titulo>
        <ul className="mt-2 space-y-2 text-sm">
          {MIXTOS.map(([t, d]) => <li key={t}><b>{t}:</b> {d}</li>)}
        </ul>
      </Card>
      <Card>
        <Titulo>Bibliografía</Titulo>
        <ul className="mt-2 space-y-2 text-sm leading-snug">
          {BIBLIOGRAFIA.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </Card>
    </div>
  );
}

// ---------- Página ----------

export default function Sala() {
  const router = useRouter();
  const [yo, setYo] = useState<Identidad | null>(null);
  const [act, setAct] = useState<Actividad | null>(null);
  const [mia, setMia] = useState<unknown>(null);
  const [listo, setListo] = useState(false);
  const [sinRed, setSinRed] = useState(false);
  const [pestana, setPestana] = useState<Pestana>("ahora");
  const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null);
  const actRef = useRef<Actividad | null>(null);

  useEffect(() => {
    const id = leerIdentidad();
    if (!id) router.replace("/clase-publica/registro");
    else setYo(id); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage solo existe en el navegador
  }, [router]);

  const consultar = useCallback(async () => {
    if (!yo) return;
    const s = await estadoSala(yo.token);
    setSinRed(!!s.error);
    if (s.error) return;
    if (s.actividad !== actRef.current) {
      actRef.current = s.actividad;
      setMia(s.mia);
      setAct(s.actividad);
      if (s.actividad) {
        setPestana("ahora");
        navigator.vibrate?.(120);
      }
    }
    setListo(true);
  }, [yo]);

  useEffect(() => {
    if (!yo) return;
    const t0 = setTimeout(consultar, 0);
    const t = setInterval(consultar, 3500);
    const vis = () => document.visibilityState === "visible" && consultar();
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [yo, consultar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 2500);
    return () => clearTimeout(t);
  }, [aviso]);

  const enviar: Enviar = useCallback(
    async (valor) => {
      if (!yo || !act) return false;
      const r = await responder(yo.token, yo.nombre, act, valor);
      setAviso({ ok: r.ok, t: r.mensaje });
      if (!r.ok && r.mensaje.includes("cerró")) consultar();
      return r.ok;
    },
    [yo, act, consultar],
  );

  if (!yo) return null;

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F6E3CF]">Clase pública · FCAD-UNER</div>
      <h1 className="mt-1 font-serif text-2xl font-semibold leading-tight">Enfoques cuantitativos y cualitativos</h1>
      <p className="mt-1 text-sm text-white/70">Hola, {yo.nombre.split(" ")[0]}. Dejá esta página abierta.</p>
      {sinRed && <p className="mt-3 rounded-xl bg-red-700/80 px-3 py-2 text-sm">Sin conexión: reintentando…</p>}

      <div className="mt-5">
        {pestana === "ahora" &&
          (!listo ? (
            <p className="text-white/70">Conectando…</p>
          ) : act === "credito" ? (
            <Credito key="credito" mia={mia} enviar={enviar} />
          ) : act === "ronda" ? (
            <Ronda key="ronda" mia={mia} enviar={enviar} />
          ) : act === "grilla" ? (
            <GrillaForm key="grilla" mia={mia} enviar={enviar} />
          ) : act === "ticket" ? (
            <TicketForm key="ticket" mia={mia} enviar={enviar} />
          ) : (
            <Card>
              <Titulo>Seguí la clase en la pantalla</Titulo>
              <p className="mt-2 leading-snug text-[#5B6B63]">Cuando haya una actividad (votar, clasificar casos, completar la grilla del grupo), aparece acá sola. Mientras tanto podés mirar los casos y el material.</p>
            </Card>
          ))}
        {pestana === "casos" && <Casos />}
        {pestana === "material" && <Material />}
      </div>

      {aviso && (
        <div role="status" className={`fixed inset-x-4 bottom-24 z-10 mx-auto max-w-md rounded-2xl px-4 py-3 text-center font-semibold shadow-xl ${aviso.ok ? "bg-white text-[#1F4E3D]" : "bg-red-700 text-white"}`}>
          {aviso.t}
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-white/15 bg-[#163a2d]/95 backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {([["ahora", act ? "Actividad •" : "Ahora"], ["casos", "Casos"], ["material", "Material"]] as [Pestana, string][]).map(([k, t]) => (
            <button key={k} onClick={() => setPestana(k)} className={`py-4 text-sm font-semibold ${pestana === k ? "text-[#F6E3CF]" : "text-white/60"}`}>
              {t}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
