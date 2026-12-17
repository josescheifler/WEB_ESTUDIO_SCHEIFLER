/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

// Diapositivas de la clase pública en versión web (lienzo fijo de 1280 × 720, se escala a la pantalla).
// Mismo contenido y paleta que el .pptx: azul = cuantitativo, naranja = cualitativo.

export const COL = {
  dk: "#1C2B24",
  verde: "#1F4E3D",
  claro: "#EEF4F0",
  azul: "#2F6690",
  naranja: "#D9822B",
  salvia: "#7A9E8A",
  crema: "#F6E3CF",
  celeste: "#DCE8F2",
  gris: "#5B6B63",
};

export type Contexto = {
  paso: number;
  asistentes: { nombre: string }[];
  qrSvg: string;
  urlRegistro: string;
  votos: { si: number; no: number };
  votar: (k: "si" | "no", d: number) => void;
  cuenta: { restanteMs: number; corriendo: boolean };
  alternarCuenta: () => void;
  reiniciarCuenta: () => void;
};

export type Diapositiva = {
  titulo: string;
  pasos?: number; // revelados adicionales dentro de la misma diapositiva
  minuto: number; // minuto del plan en que debería empezar
  notas: string;
  oscura?: boolean;
  render: (c: Contexto) => ReactNode;
};

const IMG = "/clase-publica/";
const Ico = ({ n, c = "w", s = 48, className = "" }: { n: string; c?: "w" | "b" | "o" | "g"; s?: number; className?: string }) => (
  <img src={`${IMG}i_${n}_${c}.png`} alt="" width={s} height={s} className={className} style={{ width: s, height: s }} />
);
const Punto = ({ bg, children, s = 64, fs = 22 }: { bg: string; children: ReactNode; s?: number; fs?: number }) => (
  <div className="flex shrink-0 items-center justify-center rounded-full font-serif font-semibold text-white" style={{ background: bg, width: s, height: s, fontSize: fs }}>
    {children}
  </div>
);
const IcoPunto = ({ n, bg, s = 64 }: { n: string; bg: string; s?: number }) => (
  <Punto bg={bg} s={s}>
    <Ico n={n} s={Math.round(s * 0.5)} />
  </Punto>
);
const Retrato = ({ k, nombre, fechas, s = 92 }: { k: string; nombre: string; fechas: string; s?: number }) => (
  <div className="flex items-center gap-3">
    <img src={`${IMG}p_${k}.png`} alt={`Retrato de ${nombre}`} width={s} height={s} style={{ width: s, height: s }} />
    <div className="leading-tight">
      <div className="text-[19px] font-bold" style={{ color: COL.dk }}>{nombre}</div>
      <div className="text-[16px]" style={{ color: COL.gris }}>{fechas}</div>
    </div>
  </div>
);
const Tarjeta = ({ bg, className = "", children, style }: { bg: string; className?: string; children: ReactNode; style?: React.CSSProperties }) => (
  <div className={`rounded-[18px] ${className}`} style={{ background: bg, ...style }}>{children}</div>
);
const Aparece = ({ si, children, className = "" }: { si: boolean; children: ReactNode; className?: string }) => (
  <div className={`transition-all duration-500 ${si ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"} ${className}`}>{children}</div>
);

/** Marco de las diapositivas de contenido: título arriba, pie y número abajo. */
export function Marco({ titulo, n, children }: { titulo: string; n: number; children: ReactNode }) {
  return (
    <div className="relative h-full w-full bg-white px-[64px] pt-[36px] font-sans" style={{ color: COL.dk }}>
      <h2 className="font-serif text-[40px] font-semibold leading-tight" style={{ color: COL.verde }}>{titulo}</h2>
      <div className="mt-[26px]">{children}</div>
      <div className="absolute inset-x-[64px] bottom-[22px] flex justify-between text-[12px]" style={{ color: COL.salvia }}>
        <span>Clase pública · Concurso JTP Metodología de la Investigación · FCAD-UNER</span>
        <span>{n}</span>
      </div>
    </div>
  );
}
function Oscura({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full px-[76px] font-sans text-white" style={{ background: COL.verde }}>
      {children}
    </div>
  );
}

const Tabla = ({ filas, paso, cab = "Dimensión" }: { filas: [string, string, string][]; paso: number; cab?: string }) => (
  <table className="w-full border-collapse text-[19px]">
    <thead>
      <tr className="text-left text-white">
        <th className="w-[22%] px-4 py-3" style={{ background: COL.verde }}>{cab}</th>
        <th className="px-4 py-3" style={{ background: COL.azul }}>Cuantitativo</th>
        <th className="px-4 py-3" style={{ background: COL.naranja }}>Cualitativo</th>
      </tr>
    </thead>
    <tbody>
      {filas.map((f, i) => (
        <tr key={f[0]} className={`transition-opacity duration-500 ${i < paso ? "opacity-100" : "opacity-0"}`} style={{ borderBottom: "1px solid #C9D9CF" }}>
          <td className="px-4 py-[13px] font-bold" style={{ background: COL.claro, color: COL.verde }}>{f[0]}</td>
          <td className="px-4 py-[13px]">{f[1]}</td>
          <td className="px-4 py-[13px]">{f[2]}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

const mmss = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export const DIAPOSITIVAS: Diapositiva[] = [
  {
    titulo: "Bienvenida y asistencia",
    minuto: 0,
    oscura: true,
    notas: "Proyectar mientras entra el jurado. Cada asistente escanea el QR y se anota; el contador sube en vivo. Con la flecha → empieza la clase y arranca el cronómetro.",
    render: ({ asistentes, qrSvg, urlRegistro }) => (
      <Oscura>
        <div className="grid h-full grid-cols-[1fr_380px] items-center gap-16">
          <div>
            <div className="text-[16px] font-semibold uppercase tracking-[0.2em]" style={{ color: COL.crema }}>Antes de empezar</div>
            <h1 className="mt-4 font-serif text-[58px] font-semibold leading-[1.05]">Registrá tu asistencia</h1>
            <p className="mt-5 text-[22px] text-white/80">Escaneá el código con la cámara del celular y escribí tu nombre.</p>
            <p className="mt-2 break-all font-mono text-[17px] text-white/60">{urlRegistro.replace(/^https?:\/\//, "")}</p>
            <div className="mt-10 flex items-end gap-4">
              <span className="font-serif text-[96px] font-semibold leading-none" style={{ color: COL.crema }}>{asistentes.length}</span>
              <span className="pb-3 text-[22px] text-white/80">{asistentes.length === 1 ? "persona registrada" : "personas registradas"}</span>
            </div>
            <div className="mt-5 flex max-h-[96px] flex-wrap gap-2 overflow-hidden">
              {asistentes.slice(-8).reverse().map((a, i) => (
                <span key={a.nombre + i} className="animate-pop-in rounded-full bg-white/10 px-4 py-1.5 text-[17px]">{a.nombre}</span>
              ))}
            </div>
          </div>
          <div className="rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="aspect-square w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          </div>
        </div>
      </Oscura>
    ),
  },
  {
    titulo: "Portada",
    minuto: 0,
    oscura: true,
    notas: "Presentación breve: nombre, tema sorteado (n.º 4, Unidad 1 del programa). La clase dura 45 minutos e incluye un trabajo práctico en grupos. Objetivo de ensayo: cerrar en 42-43 minutos.",
    render: () => (
      <Oscura>
        <div className="absolute right-[76px] top-[48px] flex gap-3">
          <Punto bg={COL.azul} s={70} fs={18}>123</Punto>
          <Punto bg={COL.naranja} s={70} fs={22}>Aa</Punto>
        </div>
        <div className="flex h-full flex-col justify-center">
          <h1 className="max-w-[1000px] font-serif text-[60px] font-semibold leading-[1.08]">Enfoques cuantitativos y cualitativos del método científico</h1>
          <div className="mt-8 space-y-1 text-[22px]" style={{ color: COL.claro }}>
            <p>Clase pública · Concurso JTP · Metodología de la Investigación</p>
            <p>Facultad de Ciencias de la Administración · UNER</p>
            <p>Mg. José Antonio Scheifler · diciembre de 2026</p>
          </div>
        </div>
      </Oscura>
    ),
  },
  {
    titulo: "Disparador",
    pasos: 2,
    minuto: 0,
    oscura: true,
    notas: "Mayéutica: '¿Qué harían primero si les encargaran averiguarlo?'. Paso 1 (opcional): mano alzada '¿Pedirías un crédito bancario para tu negocio?' y contar con los botones; después preguntarle '¿por qué?' a alguien que dijo que no. Paso 2: los dos recuadros. Son dos formas de preguntar sobre el mismo problema: ese es el tema de la clase.",
    render: ({ paso, votos, votar }) => (
      <Oscura>
        <div className="absolute right-[76px] top-[48px] flex items-center gap-3">
          <IcoPunto n="store" bg={COL.salvia} s={84} />
          <span className="text-[28px] text-white/70">⇢</span>
          <IcoPunto n="bank" bg={COL.salvia} s={84} />
        </div>
        <h1 className="absolute left-[76px] top-[190px] max-w-[1050px] font-serif text-[54px] font-semibold leading-[1.1]">¿Por qué las pymes de Concordia casi no usan crédito bancario?</h1>
        <div className="absolute inset-x-[76px] top-[420px]">
          {paso === 1 && (
            <Aparece si className="flex items-center gap-8">
              <span className="text-[24px] text-white/85">¿Pedirías un crédito bancario para tu negocio?</span>
              {(["si", "no"] as const).map((k) => (
                <div key={k} className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-3">
                  <span className="text-[22px] font-semibold uppercase">{k === "si" ? "Sí" : "No"}</span>
                  <button onClick={() => votar(k, -1)} className="h-10 w-10 rounded-full bg-white/15 text-[24px] hover:bg-white/25">−</button>
                  <span className="w-[64px] text-center font-serif text-[48px] font-semibold" style={{ color: COL.crema }}>{votos[k]}</span>
                  <button onClick={() => votar(k, 1)} className="h-10 w-10 rounded-full bg-white/15 text-[24px] hover:bg-white/25">+</button>
                </div>
              ))}
            </Aparece>
          )}
          <Aparece si={paso >= 2} className="grid grid-cols-2 gap-8">
            {[
              [COL.azul, "¿Cuántas? ¿Cuáles?", "Contar, medir, buscar qué variables se asocian", "chart"],
              [COL.naranja, "¿Por qué? ¿Cómo lo viven?", "Comprender sentidos, experiencias, decisiones", "talk"],
            ].map(([bg, t, d, ic]) => (
              <Tarjeta key={t} bg={bg} className="flex items-center justify-between gap-4 px-7 py-6">
                <div>
                  <div className="text-[28px] font-bold">{t}</div>
                  <div className="mt-1 text-[20px] text-white/90">{d}</div>
                </div>
                <Ico n={ic} s={78} />
              </Tarjeta>
            ))}
          </Aparece>
        </div>
      </Oscura>
    ),
  },
  {
    titulo: "Hoja de ruta",
    minuto: 3,
    notas: "45 minutos: 0-22 desarrollo dialogado; 22-25 ronda rápida; 25-37 trabajo práctico; 37-42 puesta en común; 42-44 ética; 44-45 cierre.",
    render: () => (
      <Marco titulo="Hoja de ruta" n={3}>
        <div className="grid grid-cols-4 gap-6">
          {[["1", "Método y enfoque", "¿En qué nivel se ubican?"], ["2", "Dos tradiciones", "Explicar y comprender"], ["3", "Comparación", "Matriz y un caso real"], ["4", "Manos a la obra", "Diseñamos en grupos"]].map((p, i) => (
            <Tarjeta key={p[0]} bg={COL.claro} className="flex h-[280px] flex-col items-center px-4 pt-7 text-center">
              <Punto bg={i < 3 ? COL.verde : COL.naranja} s={76} fs={28}>{p[0]}</Punto>
              <div className="mt-6 text-[23px] font-bold">{p[1]}</div>
              <div className="mt-2 text-[19px]">{p[2]}</div>
            </Tarjeta>
          ))}
        </div>
        <p className="mt-10 text-[23px] leading-snug">
          <b style={{ color: COL.verde }}>Objetivo:</b> para un mismo problema de nuestro campo, formular una versión cuantitativa y otra cualitativa, y saber justificar cuál conviene.
        </p>
      </Marco>
    ),
  },
  {
    titulo: "Método, metodología y técnica",
    minuto: 4,
    notas: "Marradi, Archenti y Piovani: el método no es una receta sino un camino con elecciones. La metodología es la reflexión sobre esos caminos, que es lo que estudia la materia. Las técnicas no pertenecen a un enfoque: la entrevista estructurada sirve a la encuesta y la entrevista en profundidad al enfoque cualitativo.",
    render: () => (
      <Marco titulo="Método, metodología y técnica" n={4}>
        <div className="grid grid-cols-[1fr_290px] gap-8">
          <div className="flex flex-col items-center gap-4">
            {[["Metodología", "Reflexión crítica sobre el método: sus supuestos, alcances y límites", COL.verde, 560, true], ["Método · enfoque", "La estrategia: el camino elegido para un objetivo cognitivo", COL.salvia, 690, true], ["Técnicas", "Herramientas concretas: cuestionario, entrevista, observación, estadística", "#A9C3B4", 820, false]].map(([t, d, bg, w, claro]) => (
              <Tarjeta key={t as string} bg={bg as string} className="flex h-[128px] flex-col items-center justify-center px-6 text-center" style={{ width: w as number, color: claro ? "#fff" : COL.dk }}>
                <div className="text-[23px] font-bold">{t as string}</div>
                <div className="mt-1 text-[19px]">{d as string}</div>
              </Tarjeta>
            ))}
          </div>
          <Tarjeta bg={COL.crema} className="px-6 py-6">
            <Ico n="key" c="o" s={60} />
            <div className="mt-5 text-[23px] font-bold" style={{ color: COL.verde }}>Clave</div>
            <p className="mt-2 text-[20px] leading-snug">Cuantitativo y cualitativo son <b>enfoques</b>, no técnicas. Una entrevista puede estar en los dos: cambia cómo se usa.</p>
          </Tarjeta>
        </div>
      </Marco>
    ),
  },
  {
    titulo: "Dos tradiciones",
    minuto: 7,
    notas: "Cada enfoque arrastra supuestos sobre la realidad (ontológicos), la relación entre quien investiga y lo investigado (epistemológicos) y el modo de proceder (metodológicos). Kuhn: un paradigma es el conjunto de supuestos y modelos de problemas y soluciones que comparte una comunidad científica. Ver Sampieri, cap. 1 complementario (historia de los enfoques).",
    render: () => (
      <Marco titulo="Dos tradiciones: explicar y comprender" n={5}>
        <div className="grid grid-cols-2 gap-8">
          {[
            [COL.azul, "EXPLICAR", "Positivismo", "chart", [["comte", "Auguste Comte", "1798-1857"], ["durkheim", "Émile Durkheim", "1858-1917"]], ["Lo social con el método de las ciencias naturales", "Tratar los hechos sociales como cosas (Durkheim, 1895)", "Busca regularidades y relaciones causales"]],
            [COL.naranja, "COMPRENDER", "Tradición hermenéutica", "talk", [["dilthey", "Wilhelm Dilthey", "1833-1911"], ["weber", "Max Weber", "1864-1920"]], ["Ciencias del espíritu frente a ciencias de la naturaleza (Dilthey)", "Comprender el sentido de la acción: Verstehen (Weber)", "Busca significados desde los actores"]],
          ].map(([col, k, sub, ic, ppl, items]) => (
            <Tarjeta key={k as string} bg={COL.claro} className="px-7 py-6">
              <div className="flex items-center gap-4">
                <IcoPunto n={ic as string} bg={col as string} s={70} />
                <div>
                  <div className="text-[28px] font-bold" style={{ color: col as string }}>{k as string}</div>
                  <div className="text-[19px] italic">{sub as string}</div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {(ppl as string[][]).map((p) => <Retrato key={p[0]} k={p[0]} nombre={p[1]} fechas={p[2]} />)}
              </div>
              <ul className="mt-5 list-disc space-y-2 pl-6 text-[19px] leading-snug">
                {(items as string[]).map((t) => <li key={t}>{t}</li>)}
              </ul>
            </Tarjeta>
          ))}
        </div>
      </Marco>
    ),
  },
  {
    titulo: "Matriz I",
    pasos: 5,
    minuto: 10,
    notas: "Construir la matriz preguntando antes de mostrar cada fila (→ revela la siguiente). Advertir que es un tipo ideal: en la práctica los rasgos se combinan. Marradi propone hablar de enfoques estándar y no estándar en lugar de la dicotomía cuanti/cuali.",
    render: ({ paso }) => (
      <Marco titulo="Matriz comparativa I: supuestos y lógica" n={6}>
        <Tabla paso={paso} filas={[
          ["Propósito", "Explicar, medir, contrastar hipótesis", "Comprender significados y procesos"],
          ["Lógica", "Hipotético-deductiva: de la teoría a los datos", "Inductiva / abductiva: ida y vuelta"],
          ["Pregunta típica", "¿Cuánto? ¿Qué variables se asocian?", "¿Cómo? ¿Por qué, según los actores?"],
          ["Diseño", "Estructurado, fijado de antemano", "Flexible, emergente"],
          ["Investigador", "Distancia y control de sesgos", "Implicación reflexiva: es instrumento"],
        ]} />
      </Marco>
    ),
  },
  {
    titulo: "Matriz II",
    pasos: 5,
    minuto: 13,
    notas: "En ningún enfoque los datos se recolectan pasivamente: se producen en la interacción (Marradi, Archenti y Piovani). Ejemplos de campo: estadísticas del INDEC o de ARCA y estados contables como fuentes cuantitativas; entrevistas a contadores o a dueños de pymes como fuentes cualitativas.",
    render: ({ paso }) => (
      <Marco titulo="Matriz comparativa II: datos y análisis" n={7}>
        <Tabla paso={paso} filas={[
          ["Dato", "Número: variables con indicadores", "Palabra, imagen, acción"],
          ["Muestra", "Probabilística, grande, representativa", "Intencional o teórica, hasta saturar"],
          ["Instrumentos", "Cuestionario cerrado, escalas, estadísticas", "Entrevista en profundidad, observación, grupos"],
          ["Análisis", "Estadístico: descriptivo e inferencial", "Interpretativo: códigos y categorías"],
          ["Generalización", "Estadística: muestra → población", "Analítica: casos → conceptos"],
        ]} />
      </Marco>
    ),
  },
  {
    titulo: "Calidad",
    minuto: 14,
    notas: "Criterios de calidad cualitativa de Guba y Lincoln (1985). Desmontar el prejuicio de que lo cualitativo es 'opinión': tiene criterios de rigor tan exigentes como la estadística.",
    render: () => (
      <Marco titulo="¿Cómo sabemos que es buena ciencia?" n={8}>
        <div className="grid grid-cols-2 gap-8">
          {[
            [COL.azul, "Cuantitativo", "b", COL.celeste, [["Validez", "¿medimos lo que queremos medir?", "target"], ["Confiabilidad", "¿repetida la medición, da lo mismo?", "redo"]]],
            [COL.naranja, "Cualitativo", "o", COL.crema, [["Credibilidad", "¿los actores se reconocen en los resultados?", "usercheck"], ["Transferibilidad", "¿sirve para contextos similares?", "transfer"], ["Dependencia y confirmabilidad", "¿otro puede seguir y auditar el proceso?", "search"]]],
          ].map(([col, k, c, bg, items]) => (
            <div key={k as string}>
              <div className="text-[25px] font-bold" style={{ color: col as string }}>{k as string}</div>
              <div className="mt-3 space-y-3">
                {(items as string[][]).map((it, i) => (
                  <Tarjeta key={it[0]} bg={i % 2 ? COL.claro : (bg as string)} className="flex items-center gap-4 px-5 py-4">
                    <Ico n={it[2]} c={c as "b" | "o"} s={44} />
                    <span className="text-[19px] leading-snug"><b>{it[0]}:</b> {it[1]}</span>
                  </Tarjeta>
                ))}
              </div>
              {k === "Cuantitativo" && (
                <p className="mt-8 text-[20px] leading-snug"><b style={{ color: COL.verde }}>Los dos son científicos:</b> sistemáticos, empíricos y críticos, cada uno con sus propios criterios.</p>
              )}
            </div>
          ))}
        </div>
      </Marco>
    ),
  },
  {
    titulo: "Un problema, dos diseños",
    minuto: 16,
    notas: "Hipótesis cuantitativa posible: las pymes de menor tamaño y menor formalización usan menos crédito. Supuesto cualitativo: la decisión se apoya en sentidos sobre la deuda ('no deberle a nadie'), memoria de crisis y relación con el banco. Resultado cuantitativo: perfil y peso de variables. Resultado cualitativo: una tipología de lógicas frente al endeudamiento.",
    render: () => (
      <Marco titulo="Un problema, dos diseños" n={9}>
        <div className="grid grid-cols-2 gap-8">
          {[
            [COL.azul, COL.celeste, "Versión cuantitativa", "clipboard", "b", "¿Qué proporción de pymes usó crédito y qué características se asocian a ese uso?", ["Muestra aleatoria de un padrón de pymes", "Cuestionario cerrado", "Tablas, chi-cuadrado, regresión logística"]],
            [COL.naranja, COL.crema, "Versión cualitativa", "mic", "o", "¿Cómo interpretan los dueños el endeudamiento y por qué deciden no tomar crédito?", ["10 a 15 dueños elegidos por sector y tamaño", "Entrevista semiestructurada", "Codificación y análisis temático"]],
          ].map(([col, bg, k, ic, c, q, items]) => (
            <Tarjeta key={k as string} bg={bg as string} className="h-[380px] px-7 py-6">
              <div className="flex items-center justify-between">
                <span className="text-[25px] font-bold" style={{ color: col as string }}>{k as string}</span>
                <Ico n={ic as string} c={c as "b" | "o"} s={52} />
              </div>
              <p className="mt-3 text-[20px] italic leading-snug">{q as string}</p>
              <ul className="mt-5 list-disc space-y-2 pl-6 text-[19px]">
                {(items as string[]).map((t) => <li key={t}>{t}</li>)}
              </ul>
            </Tarjeta>
          ))}
        </div>
        <p className="mt-6 text-[21px]"><b style={{ color: COL.verde }}>Diseño mixto:</b> la encuesta dice quiénes no usan crédito; las entrevistas explican por qué.</p>
      </Marco>
    ),
  },
  {
    titulo: "¿Dilema o complementariedad?",
    minuto: 19,
    notas: "Bonilla-Castro y Rodríguez Sehk proponen ir 'más allá del dilema'. Piovani muestra que la oposición se reproduce más por tradición que por necesidad lógica. Secuencial explicativo: primero cuanti, después cuali para explicar. Exploratorio: primero cuali para generar categorías, después cuanti para medirlas. Convergente: ambos a la vez y se comparan.",
    render: () => (
      <Marco titulo="¿Dilema o complementariedad?" n={10}>
        <div className="grid grid-cols-3 gap-6">
          {[["Incompatibilidad", "Paradigmas inconmensurables (Kuhn): no se mezclan", "kuhn", "Thomas Kuhn"], ["Complementariedad", "Triangulación (Denzin): combinar datos, teorías o métodos", "denzin", "Norman Denzin"], ["Más allá de la díada", "La pregunta define la estrategia (Bonilla-Castro, Marradi, Piovani)", "", ""]].map(([t, d, k, nom], i) => (
            <Tarjeta key={t} bg={i === 2 ? COL.verde : COL.claro} className="h-[220px] px-5 py-5" style={{ color: i === 2 ? "#fff" : COL.dk }}>
              <div className="flex items-center gap-4">
                {k ? <img src={`${IMG}p_${k}.png`} alt={`Retrato de ${nom}`} width={76} height={76} style={{ width: 76, height: 76 }} /> : <IcoPunto n="compass" bg={COL.naranja} s={76} />}
                <span className="text-[23px] font-bold leading-tight">{t}</span>
              </div>
              <p className="mt-4 text-[19px] leading-snug">{d}</p>
            </Tarjeta>
          ))}
        </div>
        <div className="mt-6 text-[22px] font-bold" style={{ color: COL.verde }}>Diseños mixtos más usados</div>
        <div className="mt-4 grid grid-cols-3 text-center text-[19px]">
          {[["123", "Aa", "→", "Secuencial explicativo", COL.azul, COL.naranja], ["Aa", "123", "→", "Secuencial exploratorio", COL.naranja, COL.azul], ["123", "Aa", "+", "Convergente", COL.azul, COL.naranja]].map(([a, b, op, lab, ca, cb]) => (
            <div key={lab}>
              <div className="flex items-center justify-center gap-4">
                <Punto bg={ca} s={66} fs={a === "Aa" ? 22 : 17}>{a}</Punto>
                <span className="text-[30px] font-bold">{op}</span>
                <Punto bg={cb} s={66} fs={b === "Aa" ? 22 : 17}>{b}</Punto>
              </div>
              <div className="mt-2">{lab}</div>
            </div>
          ))}
        </div>
      </Marco>
    ),
  },
  {
    titulo: "Ronda rápida",
    pasos: 4,
    minuto: 22,
    notas: "En parejas, 30 segundos por enunciado; después contraste en voz alta. Cada → revela una respuesta. Pedir siempre el porqué: lo que importa es la justificación. Si hay atraso, usar solo 1 y 3.",
    render: ({ paso }) => {
      const casos: [string, string, string, string][] = [
        ["Satisfacción de los contribuyentes con la atención de ATER en toda la provincia", "users", "Cuantitativo", COL.azul],
        ["Cómo vivieron los empleados de una cooperativa citrícola el cambio a un ERP", "laptop", "Cualitativo", COL.naranja],
        ["Si la morosidad municipal cambió después de una moratoria, y por qué", "invoice", "Mixto", COL.verde],
        ["Cómo deciden sus honorarios los estudios contables de Concordia", "calc", "Cualitativo", COL.naranja],
      ];
      return (
        <Marco titulo="Ronda rápida: ¿cuanti, cuali o mixto?" n={11}>
          <div className="grid grid-cols-2 gap-6">
            {casos.map(([t, ic, r, col], i) => (
              <Tarjeta key={t} bg={COL.claro} className="relative flex h-[200px] items-center gap-5 px-6">
                <IcoPunto n={ic} bg={COL.verde} s={72} />
                <p className="text-[22px] leading-snug">{t}</p>
                <span className={`absolute right-4 top-3 rounded-full px-4 py-1 text-[16px] font-bold text-white transition-all duration-500 ${i < paso ? "scale-100 opacity-100" : "scale-75 opacity-0"}`} style={{ background: col }}>{r}</span>
              </Tarjeta>
            ))}
          </div>
        </Marco>
      );
    },
  },
  {
    titulo: "Manos a la obra",
    minuto: 25,
    notas: "Repartir tarjetas (Anexo A) y grillas (Anexo B). Click en el reloj (o tecla C) para iniciar la cuenta regresiva de 12 minutos. Recorrer los grupos: revisar la coherencia entre pregunta, unidad de análisis, muestra e instrumento. Error frecuente: una pregunta 'cualitativa' que en realidad pide contar.",
    render: ({ cuenta, alternarCuenta, reiniciarCuenta }) => (
      <Marco titulo="Manos a la obra" n={12}>
        <div className="grid grid-cols-[1fr_400px] gap-8">
          <Tarjeta bg={COL.claro} className="h-[500px] px-8 py-7">
            <div className="text-[24px] font-bold" style={{ color: COL.verde }}>Consigna (grupos de 4 o 5)</div>
            <ol className="mt-4 list-decimal space-y-4 pl-7 text-[21px] leading-snug">
              <li>Formulen el problema de su tarjeta en versión cuantitativa y cualitativa</li>
              <li>Completen la grilla: pregunta, objetivo, unidad de análisis, muestra, técnica, dato, análisis, criterio de calidad</li>
              <li>Propongan en una oración un diseño mixto</li>
            </ol>
          </Tarjeta>
          <div className="flex flex-col gap-4">
            {[["1", "Facturación electrónica y monotributo"], ["2", "Información contable en la citricultura"], ["3", "Rotación de personal en el comercio"]].map(([n, t]) => (
              <div key={n} className="flex items-center gap-4">
                <Punto bg={COL.naranja} s={66} fs={26}>{n}</Punto>
                <span className="text-[21px] leading-snug">{t}</span>
              </div>
            ))}
            <button onClick={alternarCuenta} onDoubleClick={reiniciarCuenta} title="Click: iniciar/pausar · doble click: reiniciar" className="mt-auto flex h-[150px] items-center justify-center gap-4 rounded-[18px] text-white" style={{ background: cuenta.restanteMs === 0 ? COL.naranja : COL.verde }}>
              <Ico n="clock" s={52} className={cuenta.corriendo ? "animate-pulse" : ""} />
              <span className="font-serif text-[64px] font-semibold tabular-nums">{mmss(cuenta.restanteMs)}</span>
            </button>
          </div>
        </div>
      </Marco>
    ),
  },
  {
    titulo: "Puesta en común",
    minuto: 37,
    notas: "5 minutos: pasa un grupo por caso (unos 90 segundos cada uno); si hay atraso, solo 2 grupos. Leen sus dos preguntas y su diseño mixto; el resto valida con la matriz. Completar la grilla en vivo. Corregir un error en voz alta con los criterios: coherencia pregunta-unidad-instrumento, justificación del enfoque, criterio de calidad.",
    render: () => (
      <Marco titulo="Puesta en común" n={13}>
        <Tabla paso={6} cab="Decisión" filas={["Pregunta", "Unidad de análisis", "Muestra", "Técnica", "Análisis", "Calidad"].map((r) => [r, "", ""] as [string, string, string])} />
      </Marco>
    ),
  },
  {
    titulo: "Ética",
    minuto: 42,
    notas: "2 minutos. Abrir con la pregunta del pie antes de comentar las tarjetas. Enlace con Mingo (2016), La dimensión ética en la ciencia (bibliografía de la Unidad I): la ética atraviesa toda la investigación, no solo la recolección.",
    render: () => (
      <Marco titulo="Ética: lo que no cambia entre enfoques" n={14}>
        <div className="grid grid-cols-2 gap-6">
          {[["Consentimiento informado", "Saber para qué se los estudia y poder negarse", "sign"], ["Confidencialidad", "En lo cualitativo, pocos casos y mucho detalle: cuidar que nadie sea reconocible", "mask"], ["Secreto profesional", "Datos contables y tributarios sensibles: investigar no exime", "lock"], ["Devolución", "Los resultados vuelven a quienes participaron", "hands"]].map(([t, d, ic], i) => (
            <Tarjeta key={t} bg={i % 3 === 0 ? COL.claro : COL.crema} className="flex h-[165px] items-start justify-between gap-4 px-6 py-5">
              <div>
                <div className="text-[23px] font-bold" style={{ color: COL.verde }}>{t}</div>
                <p className="mt-1 text-[19px] leading-snug">{d}</p>
              </div>
              <Ico n={ic} c="g" s={56} />
            </Tarjeta>
          ))}
        </div>
        <p className="mt-7 text-[21px]"><b style={{ color: COL.verde }}>Para pensar:</b> <i>un dueño de pyme les cuenta en la entrevista que tiene empleados en negro. ¿Qué hacen con ese dato?</i></p>
      </Marco>
    ),
  },
  {
    titulo: "Cierre",
    minuto: 44,
    oscura: true,
    notas: "Puente con el taller: en el TP 1 van a fichar tres artículos y, con esta matriz, identificar el enfoque de cada autor; en el TP 2 van a justificar el diseño de su propio proyecto. Pedir el ticket de salida en papel (1 minuto).",
    render: () => (
      <Oscura>
        <h1 className="absolute left-[76px] top-[200px] font-serif text-[64px] font-semibold">La pregunta manda</h1>
        <div className="absolute inset-x-[76px] top-[350px] grid grid-cols-3 gap-8">
          {[["1", "El enfoque se elige según el problema, no por gusto"], ["2", "Ambos son ciencia: cada uno con su rigor"], ["3", "Se combinan: diseños mixtos y triangulación"]].map(([n, t], i) => (
            <div key={n} className="flex items-center gap-4">
              <Punto bg={i === 1 ? COL.azul : COL.naranja} s={70} fs={26}>{n}</Punto>
              <span className="text-[22px] leading-snug">{t}</span>
            </div>
          ))}
        </div>
        <p className="absolute inset-x-[76px] top-[530px] text-[20px] italic" style={{ color: COL.claro }}>
          Ticket de salida: escribí una pregunta de investigación sobre tu futura profesión y el enfoque que usarías, y por qué.
        </p>
      </Oscura>
    ),
  },
  {
    titulo: "Bibliografía",
    minuto: 45,
    notas: "Bibliografía obligatoria del programa (Res. C.D. 256/24), Unidad I y IV, más material de apoyo de acceso abierto.",
    render: () => (
      <Marco titulo="Bibliografía" n={16}>
        <ul className="space-y-[10px] text-[17px] leading-snug">
          {[
            "Bonilla-Castro, E. y Rodríguez Sehk, P. (2005). Más allá del dilema de los métodos. Norma.",
            "Hernández Sampieri, R., Fernández, C. y Baptista, P. (2010). Metodología de la investigación (5.ª ed.). McGraw-Hill.",
            "Marradi, A., Archenti, N. y Piovani, J. I. (2018). Manual de metodología de las ciencias sociales. Siglo XXI.",
            "Sautu, R., Boniolo, P., Dalle, P. y Elbert, R. (2005). Manual de metodología. CLACSO.",
            "Piovani, J. I. et al. Producción y reproducción de sentidos en torno a lo cualitativo y lo cuantitativo. En Cohen y Piovani (comps.), La metodología de la investigación en debate.",
            "Barbosa, O., Mingo, G., Gamarci, A. y Weidmann, G. (2020). Nota de cátedra Unidad I. FCECO-UNER.",
            "Reyes Suárez, A., Piovani, J. I. y Potaschner, E. (2016). La investigación social y su práctica. UNLP.",
          ].map((r) => <li key={r} className="pl-8 -indent-8">{r}</li>)}
        </ul>
        <p className="mt-6 text-[13px] italic" style={{ color: COL.gris }}>
          Retratos: Wikimedia Commons. Comte, Durkheim, Dilthey, Weber y Kuhn (B. Bielk, 1977): dominio público. Denzin: foto de Sarina Chen, CC BY-SA 4.0. Íconos: Font Awesome (CC BY 4.0).
        </p>
      </Marco>
    ),
  },
];
