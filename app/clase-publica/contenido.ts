// Contenido compartido entre las diapositivas y el celular de los asistentes.

export type Enfoque = "cuanti" | "cuali" | "mixto";
export const ENFOQUES: { k: Enfoque; t: string }[] = [
  { k: "cuanti", t: "Cuantitativo" },
  { k: "cuali", t: "Cualitativo" },
  { k: "mixto", t: "Mixto" },
];

/** Actividades que se abren en los celulares según la diapositiva. */
export type Actividad = "credito" | "ronda" | "grilla" | "ticket";
export const ACTIVIDADES: { k: Actividad; t: string }[] = [
  { k: "credito", t: "Votación del disparador" },
  { k: "ronda", t: "Ronda rápida" },
  { k: "grilla", t: "Grilla del trabajo práctico" },
  { k: "ticket", t: "Ticket de salida" },
];
export const esActividad = (v: unknown): v is Actividad => ACTIVIDADES.some((a) => a.k === v);

export const PREGUNTA_CREDITO = "¿Pedirías un crédito bancario para tu negocio?";

export const RONDA: { t: string; r: Enfoque }[] = [
  { t: "Satisfacción de los contribuyentes con la atención de ATER en toda la provincia", r: "cuanti" },
  { t: "Cómo vivieron los empleados de una cooperativa citrícola el cambio a un ERP", r: "cuali" },
  { t: "Si la morosidad municipal cambió después de una moratoria, y por qué", r: "mixto" },
  { t: "Cómo deciden sus honorarios los estudios contables de Concordia", r: "cuali" },
];

export const CASOS: { n: number; titulo: string; texto: string }[] = [
  {
    n: 1,
    titulo: "Facturación electrónica y monotributo",
    texto:
      "Desde la obligatoriedad de la factura electrónica, el Consejo Profesional de Ciencias Económicas de Concordia observa que muchos monotributistas siguen emitiendo comprobantes con errores o fuera de término. Quiere entender el problema para diseñar una capacitación.",
  },
  {
    n: 2,
    titulo: "Información contable en la citricultura",
    texto:
      "Una asociación de productores citrícolas sospecha que la mayoría de sus socios usa los estados contables solo para cumplir con ARCA y el banco, y no para tomar decisiones de gestión. Quiere saber si es así y por qué.",
  },
  {
    n: 3,
    titulo: "Rotación de personal en el comercio",
    texto:
      "La Cámara de Comercio local recibe quejas de los socios por la alta rotación de empleados jóvenes en comercios minoristas. Quiere conocer la magnitud del fenómeno y sus causas para proponer medidas.",
  },
];

export const CONSIGNA =
  "Formulen el problema en dos versiones (cuantitativa y cualitativa) y completen la grilla. Al final, propongan en una oración cómo combinarían ambas en un diseño mixto.";

/** Filas de la grilla de diseño (Anexo B del plan). */
export const CAMPOS: { k: string; t: string; ayuda: string }[] = [
  { k: "pregunta", t: "Pregunta de investigación", ayuda: "¿Qué quieren saber?" },
  { k: "objetivo", t: "Objetivo general", ayuda: "Verbo en infinitivo" },
  { k: "unidad", t: "Unidad de análisis", ayuda: "¿Sobre quién o qué?" },
  { k: "muestra", t: "Muestra", ayuda: "Tipo y tamaño aproximado" },
  { k: "tecnica", t: "Técnica / instrumento", ayuda: "Cuestionario, entrevista…" },
  { k: "dato", t: "Tipo de dato", ayuda: "Números, palabras…" },
  { k: "analisis", t: "Cómo se analiza", ayuda: "Estadístico, temático…" },
  { k: "calidad", t: "Criterio de calidad", ayuda: "Validez, credibilidad…" },
];
export const MAX_CAMPO = 160;

export type Grilla = {
  caso: number;
  grupo: string;
  cuanti: Record<string, string>;
  cuali: Record<string, string>;
  mixto: string;
};
export type Ticket = { pregunta: string; enfoque: Enfoque; porque: string };

export const MATRIZ: [string, string, string][] = [
  ["Propósito", "Explicar, medir, contrastar hipótesis", "Comprender significados y procesos"],
  ["Lógica", "Hipotético-deductiva: de la teoría a los datos", "Inductiva / abductiva: ida y vuelta"],
  ["Pregunta típica", "¿Cuánto? ¿Qué variables se asocian?", "¿Cómo? ¿Por qué, según los actores?"],
  ["Diseño", "Estructurado, fijado de antemano", "Flexible, emergente"],
  ["Investigador", "Distancia y control de sesgos", "Implicación reflexiva: es instrumento"],
  ["Dato", "Número: variables con indicadores", "Palabra, imagen, acción"],
  ["Muestra", "Probabilística, grande, representativa", "Intencional o teórica, hasta saturar"],
  ["Instrumentos", "Cuestionario cerrado, escalas, estadísticas", "Entrevista en profundidad, observación, grupos"],
  ["Análisis", "Estadístico: descriptivo e inferencial", "Interpretativo: códigos y categorías"],
  ["Generalización", "Estadística: muestra → población", "Analítica: casos → conceptos"],
];

export const CALIDAD = {
  cuanti: [
    ["Validez", "¿medimos lo que queremos medir?"],
    ["Confiabilidad", "¿repetida la medición, da lo mismo?"],
  ],
  cuali: [
    ["Credibilidad", "¿los actores se reconocen en los resultados?"],
    ["Transferibilidad", "¿sirve para contextos similares?"],
    ["Dependencia y confirmabilidad", "¿otro puede seguir y auditar el proceso?"],
  ],
};

export const MIXTOS: [string, string][] = [
  ["Secuencial explicativo", "Primero cuantitativo; después cualitativo para explicar los resultados."],
  ["Secuencial exploratorio", "Primero cualitativo para generar categorías; después cuantitativo para medirlas."],
  ["Convergente", "Los dos a la vez, y se comparan los resultados (triangulación)."],
];

export const BIBLIOGRAFIA = [
  "Bonilla-Castro, E. y Rodríguez Sehk, P. (2005). Más allá del dilema de los métodos. Norma.",
  "Hernández Sampieri, R., Fernández, C. y Baptista, P. (2010). Metodología de la investigación (5.ª ed.). McGraw-Hill.",
  "Marradi, A., Archenti, N. y Piovani, J. I. (2018). Manual de metodología de las ciencias sociales. Siglo XXI.",
  "Sautu, R., Boniolo, P., Dalle, P. y Elbert, R. (2005). Manual de metodología. CLACSO.",
  "Piovani, J. I. et al. Producción y reproducción de sentidos en torno a lo cualitativo y lo cuantitativo. En Cohen y Piovani (comps.), La metodología de la investigación en debate.",
  "Barbosa, O., Mingo, G., Gamarci, A. y Weidmann, G. (2020). Nota de cátedra Unidad I. FCECO-UNER.",
  "Reyes Suárez, A., Piovani, J. I. y Potaschner, E. (2016). La investigación social y su práctica. UNLP.",
];
