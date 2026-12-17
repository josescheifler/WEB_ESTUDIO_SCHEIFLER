import Sala from "./Sala";

export const metadata = { title: "Clase pública" };

export default function SalaPage() {
  // Capa a pantalla completa, como el registro: en el celular solo se ve la clase.
  return (
    <div className="fixed inset-0 z-[200] overflow-auto bg-[#1F4E3D] text-white">
      <Sala />
    </div>
  );
}
