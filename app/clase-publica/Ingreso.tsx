"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ingresar } from "./actions";

function Boton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-gold w-full disabled:opacity-60">
      {pending ? "Verificando…" : "Entrar"}
    </button>
  );
}

export default function Ingreso() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function enviar(formData: FormData) {
    const r = await ingresar(formData);
    if (r.ok) router.refresh();
    else setError(r.mensaje);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6 pb-24 pt-32">
      <form action={enviar} className="w-full max-w-sm rounded-3xl border border-navy-900/[0.08] bg-white p-8 shadow-soft">
        <span className="eyebrow text-gold-dark">Acceso docente</span>
        <h1 className="mt-4 font-serif text-3xl font-light text-navy-900">Clase pública</h1>
        <label htmlFor="cp-clave" className="mb-2 mt-6 block text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-navy-900/55">
          Clave
        </label>
        <input
          id="cp-clave"
          name="clave"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="w-full rounded-xl border border-navy-900/15 bg-white px-4 py-3 text-navy-900 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
        />
        {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
        <div className="mt-6">
          <Boton />
        </div>
      </form>
    </main>
  );
}
