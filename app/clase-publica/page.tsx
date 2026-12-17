import { headers } from "next/headers";
import QRCode from "qrcode";
import { isDocente } from "./auth";
import { listarAsistentes } from "./actions";
import Ingreso from "./Ingreso";
import Panel from "./Panel";

export const dynamic = "force-dynamic";

export default async function ClasePublicaPage({ searchParams }: { searchParams: Promise<{ vista?: string }> }) {
  if (!(await isDocente())) return <Ingreso />;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "estudioscheifler.com.ar";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const urlRegistro = `${proto}://${host}/clase-publica/registro`;
  const qrSvg = await QRCode.toString(urlRegistro, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#1F4E3D", light: "#FFFFFF" } });

  const inicial = await listarAsistentes();
  const { vista } = await searchParams;

  return <Panel inicial={inicial} qrSvg={qrSvg} urlRegistro={urlRegistro} abrirOrador={vista === "orador"} />;
}
