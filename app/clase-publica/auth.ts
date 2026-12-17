import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Sesión del docente para /clase-publica. Usa la misma clave que /admin (ADMIN_PASSWORD):
// la cookie guarda un HMAC derivado de la clave, nunca la clave en sí.
export const COOKIE = "cp_sesion";
export const CLASE = "concurso-jtp-2026";

function token(password: string) {
  return createHmac("sha256", password).update("clase-publica:v1").digest("hex");
}

function sameText(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function sessionToken() {
  const password = process.env.ADMIN_PASSWORD;
  return password ? token(password) : null;
}

export async function isDocente() {
  const expected = sessionToken();
  if (!expected) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return !!value && sameText(value, expected);
}
