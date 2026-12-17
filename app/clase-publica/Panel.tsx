"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { agregarManual, borrarAsistente, listarAsistentes, salir, type Lista } from "./actions";
import Presentador from "./Presentador";

const ROLES = ["Estudiante", "Jurado", "Docente", "Veedor/a", "Otro"];
const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
const input =
  "w-full rounded-xl border border-navy-900/15 bg-white px-4 py-3 text-navy-900 placeholder:text-navy-900/30 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30";

export default function Panel({
  inicial,
  qrSvg,
  urlRegistro,
  abrirOrador,
}: {
  inicial: Lista;
  qrSvg: string;
  urlRegistro: string;
  abrirOrador: boolean;
}) {
  const router = useRouter();
  const [lista, setLista] = useState(inicial);
  const [modo, setModo] = useState<null | "sala" | "orador">(abrirOrador ? "orador" : null);
  const [aviso, setAviso] = useState("");
  const form = useRef<HTMLFormElement>(null);

  const refrescar = useCallback(async () => {
    const l = await listarAsistentes();
    if (!l.sesion) router.refresh();
    else setLista(l);
  }, [router]);

  // Actualiza la lista cada 4 segundos (el contador de la bienvenida sube en vivo).
  useEffect(() => {
    const t = setInterval(refrescar, 4000);
    return () => clearInterval(t);
  }, [refrescar]);

  async function agregar(fd: FormData) {
    const r = await agregarManual(fd);
    setAviso(r.mensaje);
    if (r.ok) form.current?.reset();
    refrescar();
  }

  async function borrar(id: number, nombre: string) {
    if (!confirm(`¿Borrar a ${nombre} de la lista?`)) return;
    const r = await borrarAsistente(id);
    setAviso(r.mensaje);
    refrescar();
  }

  function descargarCsv() {
    const filas = [["N.º", "Nombre y apellido", "Rol", "Hora", "Origen"], ...lista.asistentes.map((a, i) => [String(i + 1), a.nombre, a.rol ?? "", hora(a.hora), a.origen === "qr" ? "QR" : "Manual"])];
    const csv = filas.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "asistencia-clase-publica.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function cerrarSesion() {
    await salir();
    router.refresh();
  }

  const asistentes = lista.asistentes;

  return (
    <main className="min-h-screen bg-paper pb-24 pt-32 sm:pt-36">
      {modo && (
        <Presentador
          modo={modo}
          asistentes={asistentes}
          qrSvg={qrSvg}
          urlRegistro={urlRegistro}
          onCerrar={() => {
            if (document.fullscreenElement) document.exitFullscreen();
            if (modo === "orador" && abrirOrador) window.close();
            setModo(null);
          }}
        />
      )}

      <div className="container-site max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="eyebrow text-gold-dark">Concurso JTP · Metodología de la Investigación · FCAD-UNER</span>
            <h1 className="mt-4 font-serif text-display-md font-light text-navy-900">
              Clase <span className="italic">pública</span>
            </h1>
            <p className="mt-2 text-navy-900/60">Tema 4 · Enfoques cuantitativos y cualitativos del método científico</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setModo("sala")} className="btn-gold">▶ Presentar</button>
            <button
              onClick={() => window.open("/clase-publica?vista=orador", "clase-orador", "width=1280,height=800")}
              className="rounded-full border border-navy-900/20 px-6 py-3 text-sm font-semibold text-navy-900 hover:bg-white"
            >
              Vista del orador
            </button>
            <button onClick={cerrarSesion} className="rounded-full px-4 py-3 text-sm text-navy-900/60 hover:text-navy-900">Salir</button>
          </div>
        </div>

        <details className="mt-6 rounded-2xl border border-navy-900/[0.08] bg-white/60 px-5 py-3 text-sm text-navy-900/70">
          <summary className="cursor-pointer font-semibold text-navy-900">Cómo usarlo el día de la clase</summary>
          <ol className="mt-3 list-decimal space-y-1 pl-5">
            <li>Conectá la notebook al proyector en modo <b>extender</b> pantalla.</li>
            <li>Tocá <b>Presentar</b>, arrastrá esa ventana al proyector y apretá <b>F</b> (pantalla completa).</li>
            <li>En la notebook abrí la <b>Vista del orador</b>: ves notas, cronómetro, la diapositiva siguiente, y manejás las dos ventanas a la vez.</li>
            <li>La primera diapositiva muestra el QR: el jurado se registra y el contador sube solo.</li>
            <li>Teclas: → / espacio avanza, ← retrocede, N notas, C cuenta regresiva del TP, F pantalla completa, Esc sale. Sirve un control remoto de presentaciones.</li>
          </ol>
        </details>

        <div className="mt-8 grid gap-6 lg:grid-cols-[340px_1fr]">
          <section className="rounded-3xl border border-navy-900/[0.08] bg-white p-6 shadow-soft">
            <h2 className="font-serif text-xl text-navy-900">Registro por QR</h2>
            <div className="mt-4 aspect-square w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <a href={urlRegistro} target="_blank" rel="noreferrer" className="mt-3 block break-all text-sm text-navy-900/60 underline decoration-gold underline-offset-4">
              {urlRegistro.replace(/^https?:\/\//, "")}
            </a>
            <div className="mt-6 flex items-end gap-3">
              <span className="font-serif text-6xl text-navy-900">{asistentes.length}</span>
              <span className="pb-2 text-navy-900/60">presentes</span>
            </div>
          </section>

          <section className="rounded-3xl border border-navy-900/[0.08] bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl text-navy-900">Asistentes</h2>
              <button onClick={descargarCsv} disabled={!asistentes.length} className="rounded-full border border-navy-900/15 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-paper disabled:opacity-40">
                Descargar CSV
              </button>
            </div>

            {lista.error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{lista.error}</p>}

            <form ref={form} action={agregar} className="mt-5 grid gap-3 sm:grid-cols-[1fr_170px_auto]">
              <input name="nombre" required minLength={3} maxLength={120} placeholder="Agregar a mano: nombre y apellido" className={input} />
              <select name="rol" defaultValue="Estudiante" className={input}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
              <button type="submit" className="btn-gold">Agregar</button>
            </form>
            {aviso && <p role="status" className="mt-2 text-sm text-navy-900/60">{aviso}</p>}

            <ol className="mt-5 divide-y divide-line">
              {asistentes.length === 0 && <li className="py-6 text-center text-navy-900/50">Todavía no se registró nadie.</li>}
              {asistentes.map((a, i) => (
                <li key={a.id} className="flex items-center gap-4 py-3">
                  <span className="w-7 text-right font-mono text-sm text-navy-900/40">{i + 1}</span>
                  <span className="flex-1 font-medium text-navy-900">{a.nombre}</span>
                  {a.rol && <span className="rounded-full bg-sand px-3 py-1 text-xs text-navy-900/70">{a.rol}</span>}
                  <span className="text-xs text-navy-900/40">{hora(a.hora)} · {a.origen === "qr" ? "QR" : "manual"}</span>
                  <button onClick={() => borrar(a.id, a.nombre)} aria-label={`Borrar a ${a.nombre}`} className="rounded-full px-2 text-navy-900/30 hover:bg-red-50 hover:text-red-700">✕</button>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
