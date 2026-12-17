"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { anotarse, type Resultado } from "../actions";
import { guardarIdentidad, leerIdentidad, olvidarIdentidad, type Identidad } from "../identidad";

const ROLES = ["Estudiante", "Jurado", "Docente", "Veedor/a", "Otro"];

function Boton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="mt-6 w-full rounded-full bg-[#D9822B] px-6 py-4 text-lg font-semibold text-white disabled:opacity-60">
      {pending ? "Registrando…" : "Registrarme"}
    </button>
  );
}

export default function FormRegistro() {
  const router = useRouter();
  const [r, setR] = useState<Resultado | null>(null);
  const [yo, setYo] = useState<Identidad | null>(null);

  useEffect(() => {
    setYo(leerIdentidad()); // eslint-disable-line react-hooks/set-state-in-effect -- localStorage solo existe en el navegador
  }, []);

  async function enviar(fd: FormData) {
    const res = await anotarse(fd);
    setR(res);
    if (res.ok) {
      guardarIdentidad(String(fd.get("nombre") ?? "").replace(/\s+/g, " ").trim());
      setTimeout(() => router.push("/clase-publica/sala"), 1400);
    }
  }

  if (r?.ok) {
    return (
      <div className="mt-8 animate-pop-in rounded-3xl bg-white p-8 text-center text-[#1C2B24]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F4E3D] text-3xl text-white">✓</div>
        <p className="mt-4 font-serif text-2xl">{r.mensaje}</p>
        <p className="mt-2 text-sm text-[#5B6B63]">Te llevamos a la clase: dejá esta página abierta para participar.</p>
      </div>
    );
  }

  if (yo) {
    return (
      <div className="mt-8 rounded-3xl bg-white p-6 text-[#1C2B24]">
        <p className="text-lg">Ya estás registrado/a como <b>{yo.nombre}</b>.</p>
        <a href="/clase-publica/sala" className="mt-5 block w-full rounded-full bg-[#D9822B] px-6 py-4 text-center text-lg font-semibold text-white">Entrar a la clase</a>
        <button onClick={() => { olvidarIdentidad(); setYo(null); }} className="mt-3 w-full text-sm text-[#5B6B63] underline">No soy yo</button>
      </div>
    );
  }

  return (
    <form action={enviar} className="mt-8 rounded-3xl bg-white p-6 text-[#1C2B24]">
      <label htmlFor="r-nombre" className="block text-sm font-semibold">Nombre y apellido</label>
      <input
        id="r-nombre"
        name="nombre"
        required
        minLength={3}
        maxLength={120}
        autoComplete="name"
        autoCapitalize="words"
        className="mt-2 w-full rounded-xl border border-[#C9D9CF] px-4 py-3 text-lg focus:border-[#1F4E3D] focus:outline-none focus:ring-2 focus:ring-[#1F4E3D]/20"
      />
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Participo como</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ROLES.map((rol, i) => (
            <label key={rol} className="cursor-pointer">
              <input type="radio" name="rol" value={rol} defaultChecked={i === 0} className="peer sr-only" />
              <span className="block rounded-full border border-[#C9D9CF] px-4 py-2 text-sm peer-checked:border-[#1F4E3D] peer-checked:bg-[#1F4E3D] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#D9822B]">
                {rol}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {/* Trampa para bots: oculto para las personas. */}
      <input type="text" name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />
      {r && !r.ok && <p role="alert" className="mt-4 text-sm font-medium text-red-700">{r.mensaje}</p>}
      <Boton />
    </form>
  );
}
