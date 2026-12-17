import FormRegistro from "./FormRegistro";

export const metadata = { title: "Registro de asistencia" };

export default function RegistroPage() {
  // Capa a pantalla completa: en el celular del asistente no se ve la web del estudio, solo el formulario.
  return (
    <div className="fixed inset-0 z-[200] overflow-auto bg-[#1F4E3D] px-5 py-10 text-white">
      <div className="mx-auto flex min-h-full max-w-md flex-col justify-center">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F6E3CF]">Clase pública · FCAD-UNER</div>
        <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight">Registro de asistencia</h1>
        <p className="mt-3 text-white/75">Enfoques cuantitativos y cualitativos del método científico · Metodología de la Investigación</p>
        <FormRegistro />
        <p className="mt-8 text-xs text-white/50">Tu nombre solo se usa para la lista de asistencia de esta clase.</p>
      </div>
    </div>
  );
}
