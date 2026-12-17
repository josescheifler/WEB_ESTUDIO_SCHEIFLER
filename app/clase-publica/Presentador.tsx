"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { COL, DIAPOSITIVAS, type Contexto } from "./diapositivas";
import { fijarActividad, type Resultados } from "./participacion";

const W = 1280;
const H = 720;
const CUENTA_MS = 12 * 60_000;
const DURACION_MIN = 45;

type Cuenta = { corriendo: boolean; finEn: number; restanteMs: number };
type Estado = { idx: number; paso: number; votos: { si: number; no: number }; cuenta: Cuenta; inicio: number | null; grilla: number | null };
type Mensaje = { tipo: "estado"; estado: Estado } | { tipo: "hola" };

// Canal compartido entre la ventana de la sala y la del orador (una sola instancia por ventana).
let canal: BroadcastChannel | null = null;

const INICIAL: Estado = {
  idx: 0,
  paso: 0,
  votos: { si: 0, no: 0 },
  cuenta: { corriendo: false, finEn: 0, restanteMs: CUENTA_MS },
  inicio: null,
  grilla: null,
};

/** Escala el lienzo de 1280 × 720 para que entre en su contenedor. */
function Lienzo({ children, className = "" }: { children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    const medir = () => setK(Math.min(el.clientWidth / W, el.clientHeight / H));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={caja} className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      <div className="shrink-0 overflow-hidden" style={{ width: W * k, height: H * k }}>
        <div style={{ width: W, height: H, transform: `scale(${k})`, transformOrigin: "top left" }}>{children}</div>
      </div>
    </div>
  );
}

const reloj = (ms: number) => {
  const neg = ms < 0;
  const t = Math.floor(Math.abs(ms) / 1000);
  return `${neg ? "−" : ""}${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export default function Presentador({
  modo,
  asistentes,
  qrSvg,
  urlRegistro,
  res,
  onCerrar,
}: {
  modo: "sala" | "orador";
  asistentes: { nombre: string }[];
  qrSvg: string;
  urlRegistro: string;
  res: Resultados;
  onCerrar: () => void;
}) {
  const [est, setEst] = useState<Estado>(INICIAL);
  const [ahora, setAhora] = useState(() => Date.now());
  const [notas, setNotas] = useState(modo === "orador");
  const [barra, setBarra] = useState(true);
  const estRef = useRef(est);
  useEffect(() => {
    estRef.current = est;
  }, [est]);

  // Sincroniza la sala (proyector) y la vista del orador (notebook) en la misma computadora.
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel("clase-publica");
    canal = ch;
    ch.onmessage = (e: MessageEvent<Mensaje>) => {
      if (e.data.tipo === "estado") setEst(e.data.estado);
      if (e.data.tipo === "hola") ch.postMessage({ tipo: "estado", estado: estRef.current } satisfies Mensaje);
    };
    ch.postMessage({ tipo: "hola" } satisfies Mensaje);
    return () => {
      ch.close();
      canal = null;
    };
  }, []);

  const aplicar = useCallback((f: (e: Estado) => Estado) => {
    setEst((prev) => {
      const nuevo = f(prev);
      canal?.postMessage({ tipo: "estado", estado: nuevo } satisfies Mensaje);
      return nuevo;
    });
  }, []);

  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  // Abre en los celulares la actividad de la diapositiva actual (y la cierra al salir de ella).
  const actividad = DIAPOSITIVAS[est.idx].actividad ?? null;
  const enviada = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (enviada.current === actividad) return;
    enviada.current = actividad;
    fijarActividad(actividad);
  }, [actividad]);

  const ultimo = DIAPOSITIVAS.length - 1;
  const siguiente = useCallback(
    () =>
      aplicar((e) => {
        const pasos = DIAPOSITIVAS[e.idx].pasos ?? 0;
        if (e.paso < pasos) return { ...e, paso: e.paso + 1 };
        if (e.idx >= ultimo) return e;
        return { ...e, idx: e.idx + 1, paso: 0, inicio: e.inicio ?? Date.now() };
      }),
    [aplicar, ultimo],
  );
  const anterior = useCallback(
    () =>
      aplicar((e) => {
        if (e.paso > 0) return { ...e, paso: e.paso - 1 };
        if (e.idx === 0) return e;
        return { ...e, idx: e.idx - 1, paso: DIAPOSITIVAS[e.idx - 1].pasos ?? 0 };
      }),
    [aplicar],
  );
  const ir = useCallback((i: number) => aplicar((e) => ({ ...e, idx: i, paso: DIAPOSITIVAS[i].pasos ?? 0, inicio: e.inicio ?? (i > 0 ? Date.now() : null) })), [aplicar]);

  const alternarCuenta = useCallback(
    () =>
      aplicar((e) => {
        const c = e.cuenta;
        if (c.corriendo) return { ...e, cuenta: { corriendo: false, finEn: 0, restanteMs: Math.max(0, c.finEn - Date.now()) } };
        const base = c.restanteMs > 0 ? c.restanteMs : CUENTA_MS;
        return { ...e, cuenta: { corriendo: true, finEn: Date.now() + base, restanteMs: base } };
      }),
    [aplicar],
  );
  const reiniciarCuenta = useCallback(() => aplicar((e) => ({ ...e, cuenta: { corriendo: false, finEn: 0, restanteMs: CUENTA_MS } })), [aplicar]);

  const pantallaCompleta = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      const tag = (ev.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = ev.key;
      if (["ArrowRight", "PageDown", " ", "Enter", "ArrowDown"].includes(k)) { ev.preventDefault(); siguiente(); }
      else if (["ArrowLeft", "PageUp", "Backspace", "ArrowUp"].includes(k)) { ev.preventDefault(); anterior(); }
      else if (k === "Home") ir(0);
      else if (k === "End") ir(ultimo);
      else if (k === "f" || k === "F") pantallaCompleta();
      else if (k === "n" || k === "N") setNotas((v) => !v);
      else if (k === "c" || k === "C") alternarCuenta();
      else if (k === "Escape" && !document.fullscreenElement) onCerrar();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [siguiente, anterior, ir, ultimo, pantallaCompleta, alternarCuenta, onCerrar]);

  // La barra de controles se esconde sola cuando no se mueve el mouse.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const mover = () => {
      setBarra(true);
      clearTimeout(t);
      t = setTimeout(() => setBarra(false), 2500);
    };
    mover();
    window.addEventListener("mousemove", mover);
    return () => {
      clearTimeout(t);
      window.removeEventListener("mousemove", mover);
    };
  }, []);

  // Bloquea el scroll de la página de fondo mientras se presenta.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const restante = est.cuenta.corriendo ? Math.max(0, est.cuenta.finEn - ahora) : est.cuenta.restanteMs;
  const ctx = (idx: number, paso: number): Contexto => ({
    paso,
    asistentes,
    qrSvg,
    urlRegistro,
    votos: est.votos,
    votar: (k, d) => aplicar((e) => ({ ...e, votos: { ...e.votos, [k]: Math.max(0, e.votos[k] + d) } })),
    cuenta: { restanteMs: restante, corriendo: est.cuenta.corriendo },
    alternarCuenta,
    reiniciarCuenta,
    res,
    grillaSel: est.grilla,
    elegirGrilla: (id) => aplicar((e) => ({ ...e, grilla: id })),
  });

  const d = DIAPOSITIVAS[est.idx];
  const actual = d.render(ctx(est.idx, est.paso));
  const transcurrido = est.inicio ? ahora - est.inicio : 0;
  const desvio = est.inicio ? transcurrido - d.minuto * 60_000 : 0;
  const colorDesvio = !est.inicio ? "text-white/50" : desvio > 3 * 60_000 ? "text-red-400" : desvio > 60_000 ? "text-amber-300" : "text-emerald-300";
  const sig = est.idx < ultimo ? DIAPOSITIVAS[est.idx + 1] : null;
  const pasosTotal = d.pasos ?? 0;

  const abrirOrador = () => window.open("/clase-publica?vista=orador", "clase-orador", "width=1280,height=800");

  if (modo === "orador") {
    return (
      <div className="fixed inset-0 z-[200] grid grid-cols-[1.55fr_1fr] gap-4 bg-[#0e1a15] p-4 text-white">
        <div className="flex min-h-0 flex-col gap-3">
          <Lienzo className="min-h-0 flex-1 rounded-xl bg-black">{actual}</Lienzo>
          <div className="flex items-center gap-2">
            <button onClick={anterior} className="rounded-lg bg-white/10 px-5 py-3 text-lg hover:bg-white/20">← Anterior</button>
            <button onClick={siguiente} className="flex-1 rounded-lg px-5 py-3 text-lg font-semibold hover:opacity-90" style={{ background: COL.naranja }}>Siguiente →</button>
            <select value={est.idx} onChange={(e) => ir(Number(e.target.value))} className="rounded-lg bg-white/10 px-3 py-3 text-white [&>option]:text-black">
              {DIAPOSITIVAS.map((x, i) => <option key={x.titulo} value={i}>{i}. {x.titulo}</option>)}
            </select>
            <button onClick={onCerrar} className="rounded-lg bg-white/10 px-4 py-3 hover:bg-white/20">Salir</button>
          </div>
        </div>
        <div className="flex min-h-0 flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/5 p-4">
              <div className="text-xs uppercase tracking-widest text-white/50">Tiempo de clase</div>
              <div className="font-mono text-4xl tabular-nums">{reloj(transcurrido)}</div>
              <div className={`mt-1 text-sm ${colorDesvio}`}>
                {est.inicio ? `Plan: min ${d.minuto} · ${desvio >= 0 ? "+" : ""}${reloj(desvio)}` : "Arranca al pasar de la bienvenida"}
              </div>
              <div className="mt-1 text-xs text-white/40">Quedan {reloj(DURACION_MIN * 60_000 - transcurrido)} de {DURACION_MIN} min</div>
            </div>
            <div className="rounded-xl bg-white/5 p-4">
              <div className="text-xs uppercase tracking-widest text-white/50">Diapositiva</div>
              <div className="text-4xl font-semibold">{est.idx}<span className="text-white/40">/{ultimo}</span></div>
              <div className="mt-1 text-sm text-white/60">{pasosTotal ? `Paso ${est.paso} de ${pasosTotal}` : d.titulo}</div>
              <div className="mt-1 text-xs text-white/40">Presentes: {asistentes.length}{actividad ? ` · celulares: ${actividad}` : ""}</div>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto rounded-xl bg-white/5 p-5">
            <div className="text-xs uppercase tracking-widest text-white/50">Notas · {d.titulo}</div>
            <p className="mt-2 text-[1.35rem] leading-relaxed text-white/90">{d.notas}</p>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <div className="mb-2 text-xs uppercase tracking-widest text-white/50">Sigue: {sig ? sig.titulo : "fin"}</div>
            {sig && <Lienzo className="pointer-events-none aspect-video w-full">{sig.render(ctx(est.idx + 1, 0))}</Lienzo>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 z-[200] bg-black ${barra ? "" : "cursor-none"}`}>
      <Lienzo className="h-full w-full">
        <div key={est.idx} className="h-full w-full animate-fade-in" style={{ animationDuration: "0.35s" }}>{actual}</div>
      </Lienzo>

      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <div className="h-full transition-all duration-500" style={{ width: `${(est.idx / ultimo) * 100}%`, background: COL.naranja }} />
      </div>

      {notas && (
        <div className="absolute inset-x-6 bottom-6 max-h-[40vh] overflow-auto rounded-2xl bg-black/85 p-5 text-white shadow-2xl backdrop-blur">
          <div className="flex justify-between text-xs uppercase tracking-widest text-white/50">
            <span>Notas · {d.titulo}</span>
            <span className={colorDesvio}>{est.inicio ? `${reloj(transcurrido)} · plan min ${d.minuto}` : ""}</span>
          </div>
          <p className="mt-2 text-lg leading-relaxed">{d.notas}</p>
        </div>
      )}

      <div className={`absolute right-4 top-4 flex gap-2 transition-opacity duration-300 ${barra ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        {[
          ["←", anterior, "Anterior"],
          [`${est.idx}/${ultimo}`, () => {}, "Diapositiva"],
          ["→", siguiente, "Siguiente"],
          ["Notas (N)", () => setNotas((v) => !v), "Mostrar u ocultar notas"],
          ["Orador", abrirOrador, "Abrir la vista del orador en otra ventana"],
          ["Pantalla completa (F)", pantallaCompleta, "Pantalla completa"],
          ["Salir", onCerrar, "Volver al panel"],
        ].map(([t, f, title]) => (
          <button key={title as string} title={title as string} onClick={f as () => void} className="rounded-lg bg-black/60 px-3 py-2 text-sm text-white backdrop-blur hover:bg-black/80">
            {t as string}
          </button>
        ))}
      </div>
    </div>
  );
}
