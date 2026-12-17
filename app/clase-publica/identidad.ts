// Identidad del asistente en su celular: un identificador aleatorio y el nombre con que se registró.
// Se guarda en localStorage; no es un login, solo evita votos duplicados desde el mismo celular.

export type Identidad = { token: string; nombre: string };
const CLAVE = "cp_participante";

export function leerIdentidad(): Identidad | null {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    return v && typeof v.token === "string" && typeof v.nombre === "string" ? v : null;
  } catch {
    return null;
  }
}

export function guardarIdentidad(nombre: string): Identidad {
  const previa = leerIdentidad();
  const token = previa?.token ?? (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);
  const id = { token, nombre };
  localStorage.setItem(CLAVE, JSON.stringify(id));
  return id;
}

export function olvidarIdentidad() {
  localStorage.removeItem(CLAVE);
}
