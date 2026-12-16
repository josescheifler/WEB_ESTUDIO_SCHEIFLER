const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.argv[3]);
const OUT = process.argv[2];

const THEME = {
  name: "Clase publica Metodologia",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1C2B24", lt1: "FFFFFF", dk2: "1F4E3D", lt2: "EEF4F0",
    accent1: "2F6690", // cuantitativo
    accent2: "D9822B", // cualitativo (naranja citrus)
    accent3: "1F4E3D", accent4: "7A9E8A", accent5: "F6E3CF", accent6: "DCE8F2",
    hlink: "2F6690", folHlink: "6D597A",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "José Antonio Scheifler";
pres.title = "Enfoques cuantitativos y cualitativos del método científico";
const C = pres.SchemeColor;

const FOOT = "Clase pública · Concurso JTP Metodología de la Investigación · FCAD-UNER";
pres.defineSlideMaster({
  title: "DARK",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.5, w: 8.8, h: 1.6, fontSize: 38, bold: true, color: C.background1, fontFace: "Cambria", valign: "bottom", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.2, w: 8.8, h: 1.4, fontSize: 18, color: C.background2, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.75, fontSize: 28, bold: true, color: C.text2, fontFace: "Cambria", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.5, y: 5.2, w: 7.5, h: 0.3, fontSize: 9, color: "7A9E8A", margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.3, fontSize: 9, color: "7A9E8A", align: "right" },
});

let sec = "";
function slide(master, section) {
  if (section && section !== sec) { pres.addSection({ title: section }); sec = section; }
  return pres.addSlide({ masterName: master, sectionTitle: sec });
}
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, fontFace: "Calibri", fontSize: 14, color: C.text1, valign: "top", margin: 0.08 }, o));
const card = (s, x, y, w, h, fill, name) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.12, objectName: name });
const dot = (s, x, y, d, fill, label, fs) => {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } });
  s.addText(label, { isTextBox: true, x, y, w: d, h: d, align: "center", valign: "middle", fontSize: fs || 16, bold: true, color: C.background1, margin: 0, fontFace: "Cambria" });
};

const path = require("path");
const IMG = path.join(__dirname, "img");
const pic = (s, file, x, y, d, alt) => s.addImage({ path: path.join(IMG, file), x, y, w: d, h: d, altText: alt, objectName: alt });
const ico = (s, name, col, x, y, d) => pic(s, `i_${name}_${col}.png`, x, y, d, "Ícono " + name);
const iconDot = (s, x, y, d, fill, name) => {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } });
  ico(s, name, "w", x + d * 0.24, y + d * 0.24, d * 0.52);
};
const portrait = (s, key, x, y, d, name, dates, col) => {
  pic(s, "p_" + key + ".png", x, y, d, "Retrato de " + name.replace("\n", " "));
  T(s, [{ text: name, options: { bold: true, fontSize: 13, breakLine: true } }, { text: dates, options: { fontSize: 12, color: "5B6B63" } }], { x: x + d + 0.08, y, w: 1.25, h: d, valign: "middle", margin: 0, color: col });
};

// 1 PORTADA
let s = slide("DARK", "Inicio");
s.addText("Enfoques cuantitativos y cualitativos del método científico", { placeholder: "title" });
s.addText("Clase pública · Concurso JTP · Metodología de la Investigación\nFacultad de Ciencias de la Administración · UNER\nMg. José Antonio Scheifler · diciembre de 2026", { placeholder: "body" });
dot(s, 8.2, 0.45, 0.6, HEX.accent1, "123", 13);
dot(s, 8.95, 0.45, 0.6, HEX.accent2, "Aa", 15);
s.addNotes("Presentación breve: nombre, tema sorteado (n.º 4, Unidad 1 del programa). La clase dura 45 minutos e incluye un trabajo práctico en grupos. Objetivo de ensayo: cerrar en 42-43 minutos.");

// 2 DISPARADOR
s = slide("DARK", "Inicio");
s.addText("¿Por qué las pymes de Concordia casi no usan crédito bancario?", { placeholder: "title" });
iconDot(s, 7.45, 0.45, 0.75, HEX.accent4, "store");
s.addShape(pres.shapes.LINE, { x: 8.25, y: 0.825, w: 0.35, h: 0, line: { color: HEX.lt2, width: 1.5, dashType: "dash", endArrowType: "triangle" } });
iconDot(s, 8.65, 0.45, 0.75, HEX.accent4, "bank");
card(s, 0.6, 3.35, 4.2, 1.5, HEX.accent1, "col-cuanti");
ico(s, "chart", "w", 3.95, 3.75, 0.7);
T(s, [{ text: "¿Cuántas? ¿Cuáles?", options: { bold: true, fontSize: 20, breakLine: true } }, { text: "Contar, medir, buscar qué variables se asocian", options: { fontSize: 15 } }], { x: 0.8, y: 3.45, w: 3.05, h: 1.3, color: C.background1 });
card(s, 5.2, 3.35, 4.2, 1.5, HEX.accent2, "col-cuali");
ico(s, "talk", "w", 8.55, 3.75, 0.7);
T(s, [{ text: "¿Por qué? ¿Cómo lo viven?", options: { bold: true, fontSize: 20, breakLine: true } }, { text: "Comprender sentidos, experiencias, decisiones", options: { fontSize: 15 } }], { x: 5.4, y: 3.45, w: 3.05, h: 1.3, color: C.background1 });
s.addNotes("Mayéutica: '¿Qué harían primero si les encargaran averiguarlo?'. Anotar hipótesis del grupo en el pizarrón en dos columnas sin explicar el criterio. Recién después mostrar los dos recuadros: son dos formas de preguntar sobre el mismo problema. Ese es el tema de la clase.");

// 3 HOJA DE RUTA
s = slide("CONTENT", "Inicio");
s.addText("Hoja de ruta", { placeholder: "title" });
const pasos = [["1", "Método y enfoque", "¿En qué nivel se ubican?"], ["2", "Dos tradiciones", "Explicar y comprender"], ["3", "Comparación", "Matriz y un caso real"], ["4", "Manos a la obra", "Diseñamos en grupos"]];
pasos.forEach((p, i) => {
  const x = 0.5 + i * 2.3;
  card(s, x, 1.4, 2.05, 2.2, HEX.lt2, "paso" + p[0]);
  dot(s, x + 0.72, 1.6, 0.6, i < 3 ? HEX.dk2 : HEX.accent2, p[0], 18);
  T(s, [{ text: p[1], options: { bold: true, fontSize: 16, breakLine: true } }, { text: p[2], options: { fontSize: 14 } }], { x: x + 0.1, y: 2.35, w: 1.85, h: 1.15, align: "center" });
});
T(s, [{ text: "Objetivo: ", options: { bold: true, color: C.text2 } }, { text: "para un mismo problema de nuestro campo, formular una versión cuantitativa y otra cualitativa, y saber justificar cuál conviene." }], { x: 0.5, y: 3.95, w: 9.0, h: 0.9, fontSize: 16 });
s.addNotes("45 minutos: 0-22 desarrollo dialogado; 22-25 ronda rápida; 25-37 trabajo práctico; 37-42 puesta en común; 42-44 ética; 44-45 cierre.");

// 4 MÉTODO / METODOLOGÍA / TÉCNICA
s = slide("CONTENT", "Desarrollo");
s.addText("Método, metodología y técnica", { placeholder: "title" });
const niv = [["Metodología", "Reflexión crítica sobre el método: sus supuestos, alcances y límites", HEX.dk2, 4.4], ["Método · enfoque", "La estrategia: el camino elegido para un objetivo cognitivo", HEX.accent4, 5.4], ["Técnicas", "Herramientas concretas: cuestionario, entrevista, observación, estadística", "A9C3B4", 6.4]];
niv.forEach((n, i) => {
  const w = n[3], x = 0.5 + (6.4 - w) / 2, y = 1.3 + i * 1.15;
  card(s, x, y, w, 1.0, n[2], "nivel" + i);
  T(s, [{ text: n[0], options: { bold: true, fontSize: 16, breakLine: true } }, { text: n[1], options: { fontSize: 14 } }], { x: x + 0.15, y: y + 0.08, w: w - 0.3, h: 0.86, color: i < 2 ? C.background1 : C.text1, align: "center" });
});
card(s, 7.15, 1.3, 2.35, 3.3, HEX.accent5, "callout-enfoque");
ico(s, "key", "o", 7.35, 1.5, 0.5);
T(s, [{ text: "Clave", options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } }, { text: "Cuantitativo y cualitativo son enfoques, no técnicas. Una entrevista puede estar en los dos: cambia cómo se usa.", options: { fontSize: 14 } }], { x: 7.3, y: 2.1, w: 2.05, h: 2.4 });
s.addNotes("Marradi, Archenti y Piovani: el método no es una receta sino un camino con elecciones. La metodología es la reflexión sobre esos caminos, que es lo que estudia la materia. Las técnicas no pertenecen a un enfoque: la entrevista estructurada sirve a la encuesta y la entrevista en profundidad al enfoque cualitativo.");

// 5 DOS TRADICIONES
s = slide("CONTENT", "Desarrollo");
s.addText("Dos tradiciones: explicar y comprender", { placeholder: "title" });
[[0.5, HEX.accent1, "EXPLICAR", "Positivismo", ["Lo social con el método de las ciencias naturales", "Tratar los hechos sociales como cosas (Durkheim, 1895)", "Busca regularidades y relaciones causales"], "chart", [["comte", "Auguste\nComte", "1798-1857"], ["durkheim", "Émile\nDurkheim", "1858-1917"]]],
 [5.1, HEX.accent2, "COMPRENDER", "Tradición hermenéutica", ["Ciencias del espíritu frente a ciencias de la naturaleza (Dilthey)", "Comprender el sentido de la acción: Verstehen (Weber)", "Busca significados desde los actores"], "talk", [["dilthey", "Wilhelm\nDilthey", "1833-1911"], ["weber", "Max\nWeber", "1864-1920"]]]].forEach(([x, col, k, sub, items, ic, ppl]) => {
  card(s, x, 1.2, 4.4, 3.45, HEX.lt2, "trad-" + k);
  iconDot(s, x + 0.2, 1.32, 0.6, col, ic);
  T(s, [{ text: k, options: { bold: true, fontSize: 20, color: col, breakLine: true } }, { text: sub, options: { fontSize: 14, italic: true } }], { x: x + 0.95, y: 1.3, w: 3.3, h: 0.7 });
  ppl.forEach((p, j) => portrait(s, p[0], x + 0.2 + j * 2.1, 2.08, 0.8, p[1], p[2], C.text1));
  T(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 4 } })), { x: x + 0.2, y: 3.02, w: 4.0, h: 1.55, fontSize: 14 });
});
s.addNotes("Cada enfoque arrastra supuestos sobre la realidad (ontológicos), la relación entre quien investiga y lo investigado (epistemológicos) y el modo de proceder (metodológicos). Kuhn: un paradigma es el conjunto de supuestos y modelos de problemas y soluciones que comparte una comunidad científica. Ver Sampieri, cap. 1 complementario (historia de los enfoques).");

// 6-7 MATRIZ
const hdr = (t, col) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: col }, fontSize: 14 } });
const row = (a, b, c) => [{ text: a, options: { bold: true, color: HEX.dk2, fill: { color: HEX.lt2 } } }, { text: b }, { text: c }];
function matriz(title, rows, notes) {
  const sl = slide("CONTENT", "Desarrollo");
  sl.addText(title, { placeholder: "title" });
  sl.addTable([[hdr("Dimensión", HEX.dk2), hdr("Cuantitativo", HEX.accent1), hdr("Cualitativo", HEX.accent2)], ...rows],
    { x: 0.5, y: 1.25, w: 9.0, colW: [1.9, 3.55, 3.55], fontFace: "Calibri", fontSize: 14, color: HEX.dk1, border: { type: "solid", pt: 0.75, color: "C9D9CF" }, valign: "middle", margin: 0.08, rowH: 0.62 });
  sl.addNotes(notes);
}
matriz("Matriz comparativa I: supuestos y lógica", [
  row("Propósito", "Explicar, medir, contrastar hipótesis", "Comprender significados y procesos"),
  row("Lógica", "Hipotético-deductiva: de la teoría a los datos", "Inductiva / abductiva: ida y vuelta"),
  row("Pregunta típica", "¿Cuánto? ¿Qué variables se asocian?", "¿Cómo? ¿Por qué, según los actores?"),
  row("Diseño", "Estructurado, fijado de antemano", "Flexible, emergente"),
  row("Investigador", "Distancia y control de sesgos", "Implicación reflexiva: es instrumento"),
], "Construir la matriz preguntando antes de mostrar cada fila (se puede revelar fila por fila). Advertir que es un tipo ideal: en la práctica los rasgos se combinan.");
matriz("Matriz comparativa II: datos y análisis", [
  row("Dato", "Número: variables con indicadores", "Palabra, imagen, acción"),
  row("Muestra", "Probabilística, grande, representativa", "Intencional o teórica, hasta saturar"),
  row("Instrumentos", "Cuestionario cerrado, escalas, estadísticas", "Entrevista en profundidad, observación, grupos"),
  row("Análisis", "Estadístico: descriptivo e inferencial", "Interpretativo: códigos y categorías"),
  row("Generalización", "Estadística: muestra → población", "Analítica: casos → conceptos"),
], "En ningún enfoque los datos se recolectan pasivamente: se producen en la interacción (Marradi, Archenti y Piovani). Ejemplos de campo: estadísticas del INDEC o de ARCA y estados contables como fuentes cuantitativas; entrevistas a contadores o a dueños de pymes como fuentes cualitativas. Marradi distingue además el método experimental, el de la asociación (encuesta) y los enfoques no estándar.");

// 8 CALIDAD
s = slide("CONTENT", "Desarrollo");
s.addText("¿Cómo sabemos que es buena ciencia?", { placeholder: "title" });
[[0.5, HEX.accent1, "Cuantitativo", [["Validez", "¿medimos lo que queremos medir?", "target"], ["Confiabilidad", "¿repetida la medición, da lo mismo?", "redo"]]],
 [5.1, HEX.accent2, "Cualitativo", [["Credibilidad", "¿los actores se reconocen en los resultados?", "usercheck"], ["Transferibilidad", "¿sirve para contextos similares?", "transfer"], ["Dependencia y confirmabilidad", "¿otro puede seguir y auditar el proceso?", "search"]]]].forEach(([x, col, k, items]) => {
  T(s, k, { x, y: 1.2, w: 4.4, h: 0.45, fontSize: 18, bold: true, color: col, margin: 0 });
  items.forEach((it, i) => {
    const y = 1.75 + i * 0.95;
    card(s, x, y, 4.4, 0.8, i % 2 ? HEX.lt2 : (col === HEX.accent1 ? HEX.accent6 : HEX.accent5), k + i);
    ico(s, it[2], col === HEX.accent1 ? "b" : "o", x + 0.18, y + 0.18, 0.44);
    T(s, [{ text: it[0] + ": ", options: { bold: true } }, { text: it[1] }], { x: x + 0.75, y: y + 0.08, w: 3.55, h: 0.66, valign: "middle" });
  });
});
T(s, [{ text: "Los dos son científicos: ", options: { bold: true, color: C.text2 } }, { text: "sistemáticos, empíricos y críticos, cada uno con sus propios criterios." }], { x: 0.5, y: 4.0, w: 4.4, h: 0.95, fontSize: 14 });
s.addNotes("Criterios de calidad cualitativa de Guba y Lincoln (1985). Desmontar el prejuicio de que lo cualitativo es 'opinión': tiene criterios de rigor tan exigentes como la estadística.");

// 9 MISMO PROBLEMA DOS DISEÑOS
s = slide("CONTENT", "Desarrollo");
s.addText("Un problema, dos diseños", { placeholder: "title" });
[[0.5, HEX.accent1, HEX.accent6, "Versión cuantitativa", "clipboard", "¿Qué proporción de pymes usó crédito y qué características se asocian a ese uso?", ["Muestra aleatoria de un padrón de pymes", "Cuestionario cerrado", "Tablas, chi-cuadrado, regresión logística"]],
 [5.1, HEX.accent2, HEX.accent5, "Versión cualitativa", "mic", "¿Cómo interpretan los dueños el endeudamiento y por qué deciden no tomar crédito?", ["10 a 15 dueños elegidos por sector y tamaño", "Entrevista semiestructurada", "Codificación y análisis temático"]]].forEach(([x, col, bg, k, ic, q, items]) => {
  card(s, x, 1.2, 4.4, 3.2, bg, k);
  T(s, k, { x: x + 0.2, y: 1.3, w: 3.4, h: 0.4, fontSize: 17, bold: true, color: col });
  ico(s, ic, col === HEX.accent1 ? "b" : "o", x + 3.75, 1.3, 0.45);
  T(s, q, { x: x + 0.2, y: 1.72, w: 4.0, h: 0.95, fontSize: 14, italic: true });
  T(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 4 } })), { x: x + 0.2, y: 2.7, w: 4.0, h: 1.6, fontSize: 14 });
});
T(s, [{ text: "Diseño mixto: ", options: { bold: true, color: C.text2 } }, { text: "la encuesta dice quiénes no usan crédito; las entrevistas explican por qué." }], { x: 0.5, y: 4.55, w: 9.0, h: 0.5, fontSize: 15 });
s.addNotes("Hipótesis cuantitativa posible: las pymes de menor tamaño y menor formalización usan menos crédito. Supuesto cualitativo: la decisión se apoya en sentidos sobre la deuda ('no deberle a nadie'), memoria de crisis y relación con el banco. Resultado cuantitativo: perfil y peso de variables. Resultado cualitativo: una tipología de lógicas frente al endeudamiento.");

// 10 DILEMA
s = slide("CONTENT", "Desarrollo");
s.addText("¿Dilema o complementariedad?", { placeholder: "title" });
[["Incompatibilidad", "Paradigmas inconmensurables (Kuhn): no se mezclan", "kuhn"], ["Complementariedad", "Triangulación (Denzin): combinar datos, teorías o métodos", "denzin"], ["Más allá de la díada", "La pregunta define la estrategia (Bonilla-Castro, Marradi, Piovani)", null]].forEach((p, i) => {
  const x = 0.5 + i * 3.05, dark = i === 2;
  card(s, x, 1.2, 2.85, 1.85, dark ? HEX.dk2 : HEX.lt2, "postura" + i);
  if (p[2]) pic(s, "p_" + p[2] + ".png", x + 0.14, 1.32, 0.62, "Retrato de " + (p[2] === "kuhn" ? "Thomas Kuhn" : "Norman Denzin"));
  else iconDot(s, x + 0.14, 1.32, 0.62, HEX.accent2, "compass");
  T(s, p[0], { x: x + 0.86, y: 1.32, w: 1.9, h: 0.62, fontSize: 16, bold: true, valign: "middle", margin: 0, color: dark ? C.background1 : C.text1 });
  T(s, p[1], { x: x + 0.12, y: 2.02, w: 2.6, h: 0.98, fontSize: 14, color: dark ? C.background1 : C.text1 });
});
T(s, "Diseños mixtos más usados", { x: 0.5, y: 3.2, w: 9, h: 0.4, fontSize: 16, bold: true, color: C.text2, margin: 0 });
const flow = (x, y, a, b, ca, cb, lab) => {
  dot(s, x, y, 0.6, ca, a, 13); s.addShape(pres.shapes.LINE, { x: x + 0.65, y: y + 0.3, w: 0.45, h: 0, line: { color: HEX.dk1, width: 1.5, endArrowType: "triangle" } }); dot(s, x + 1.15, y, 0.6, cb, b, 13);
  T(s, lab, { x: x - 0.1, y: y + 0.65, w: 2.0, h: 0.5, fontSize: 14, align: "center" });
};
flow(0.85, 3.68, "123", "Aa", HEX.accent1, HEX.accent2, "Secuencial explicativo");
flow(3.9, 3.68, "Aa", "123", HEX.accent2, HEX.accent1, "Secuencial exploratorio");
dot(s, 6.95, 3.68, 0.6, HEX.accent1, "123", 13); T(s, "+", { x: 7.55, y: 3.68, w: 0.5, h: 0.6, fontSize: 22, bold: true, align: "center", valign: "middle" }); dot(s, 8.1, 3.68, 0.6, HEX.accent2, "Aa", 13);
T(s, "Convergente", { x: 6.85, y: 4.33, w: 2.0, h: 0.6, fontSize: 14, align: "center" });
s.addNotes("Bonilla-Castro y Rodríguez Sehk proponen ir 'más allá del dilema'. Piovani muestra que la oposición se reproduce más por tradición que por necesidad lógica. Hernández Sampieri presenta la 'ruta mixta'. Secuencial explicativo: primero cuanti, después cuali para explicar. Exploratorio: primero cuali para generar categorías, después cuanti para medirlas. Convergente: ambos a la vez y se comparan.");

// 11 RONDA RÁPIDA
s = slide("CONTENT", "Práctica");
s.addText("Ronda rápida: ¿cuanti, cuali o mixto?", { placeholder: "title" });
["Satisfacción de los contribuyentes con la atención de ATER en toda la provincia", "Cómo vivieron los empleados de una cooperativa citrícola el cambio a un ERP", "Si la morosidad municipal cambió después de una moratoria, y por qué", "Cómo deciden sus honorarios los estudios contables de Concordia"].forEach((t, i) => {
  const ics = ["users", "laptop", "invoice", "calc"];
  const x = 0.5 + (i % 2) * 4.6, y = 1.25 + Math.floor(i / 2) * 1.85;
  card(s, x, y, 4.4, 1.6, HEX.lt2, "ronda" + i);
  iconDot(s, x + 0.2, y + 0.5, 0.6, HEX.dk2, ics[i]);
  T(s, t, { x: x + 1.0, y: y + 0.15, w: 3.25, h: 1.3, fontSize: 15, valign: "middle" });
});
s.addNotes("En parejas, 30 segundos por enunciado, y después contraste en voz alta (3 min en total). Si hay atraso, usar solo 1 y 3. Respuestas: 1) cuantitativo (encuesta, muestra probabilística). 2) cualitativo (entrevistas, observación). 3) mixto (serie de recaudación + entrevistas a contribuyentes y funcionarios). 4) cualitativo, con posible etapa cuantitativa posterior. Pedir siempre el porqué: lo que importa es la justificación.");

// 12 MANOS A LA OBRA
s = slide("CONTENT", "Práctica");
s.addText("Manos a la obra", { placeholder: "title" });
card(s, 0.5, 1.2, 5.3, 3.75, HEX.lt2, "consigna");
T(s, [{ text: "Consigna (grupos de 4 o 5)", options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
  { text: "Formulen el problema de su tarjeta en versión cuantitativa y cualitativa", options: { bullet: { type: "number" }, breakLine: true, paraSpaceAfter: 4 } },
  { text: "Completen la grilla: pregunta, objetivo, unidad de análisis, muestra, técnica, dato, análisis, criterio de calidad", options: { bullet: { type: "number" }, breakLine: true, paraSpaceAfter: 4 } },
  { text: "Propongan en una oración un diseño mixto", options: { bullet: { type: "number" } } }], { x: 0.7, y: 1.35, w: 4.9, h: 3.5, fontSize: 14 });
[["1", "Facturación electrónica y monotributo"], ["2", "Información contable en la citricultura"], ["3", "Rotación de personal en el comercio"]].forEach((c, i) => {
  const y = 1.2 + i * 0.95;
  dot(s, 6.1, y + 0.1, 0.6, HEX.accent2, c[0], 18);
  T(s, c[1], { x: 6.85, y, w: 2.65, h: 0.8, fontSize: 14, valign: "middle" });
});
card(s, 6.1, 4.15, 3.4, 0.8, HEX.dk2, "timer");
ico(s, "clock", "w", 6.45, 4.33, 0.44);
T(s, "12 minutos", { x: 6.95, y: 4.15, w: 2.4, h: 0.8, fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle" });
s.addNotes("Repartir tarjetas (Anexo A) y grillas (Anexo B). Recorrer los grupos: revisar la coherencia entre pregunta, unidad de análisis, muestra e instrumento. Error frecuente: una pregunta 'cualitativa' que en realidad pide contar ('¿cuántos monotributistas...?').");

// 13 PUESTA EN COMÚN
s = slide("CONTENT", "Práctica");
s.addText("Puesta en común", { placeholder: "title" });
const g = [[hdr("Decisión", HEX.dk2), hdr("Cuantitativo", HEX.accent1), hdr("Cualitativo", HEX.accent2)]];
["Pregunta", "Unidad de análisis", "Muestra", "Técnica", "Análisis", "Calidad"].forEach(r => g.push(row(r, "", "")));
s.addTable(g, { x: 0.5, y: 1.2, w: 9.0, colW: [2.2, 3.4, 3.4], fontFace: "Calibri", fontSize: 14, color: HEX.dk1, border: { type: "solid", pt: 0.75, color: "C9D9CF" }, valign: "middle", margin: 0.08, rowH: 0.52 });
s.addNotes("5 minutos: pasa un grupo por caso (unos 90 segundos cada uno); si hay atraso, solo 2 grupos. Leen sus dos preguntas y su diseño mixto; el resto valida con la matriz. Completar la grilla en vivo (pizarrón o proyector). Cerrar preguntando qué diseño mixto combinaría ambas versiones.");

// ÉTICA
s = slide("CONTENT", "Cierre");
s.addText("Ética: lo que no cambia entre enfoques", { placeholder: "title" });
[["Consentimiento informado", "Saber para qué se los estudia y poder negarse", "sign"], ["Confidencialidad", "En lo cualitativo, pocos casos y mucho detalle: cuidar que nadie sea reconocible", "mask"], ["Secreto profesional", "Datos contables y tributarios sensibles: investigar no exime", "lock"], ["Devolución", "Los resultados vuelven a quienes participaron", "hands"]].forEach((e, i) => {
  const x = 0.5 + (i % 2) * 4.6, y = 1.25 + Math.floor(i / 2) * 1.55;
  card(s, x, y, 4.4, 1.35, i % 3 === 0 ? HEX.lt2 : HEX.accent5, "etica" + i);
  T(s, [{ text: e[0], options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } }, { text: e[1], options: { fontSize: 14 } }], { x: x + 0.2, y: y + 0.12, w: 3.4, h: 1.15 });
  ico(s, e[2], "g", x + 3.72, y + 0.18, 0.5);
});
T(s, [{ text: "Para pensar: ", options: { bold: true, color: C.text2 } }, { text: "un dueño de pyme les cuenta en la entrevista que tiene empleados en negro. ¿Qué hacen con ese dato?", options: { italic: true } }], { x: 0.5, y: 4.4, w: 9.0, h: 0.65, fontSize: 15 });
s.addNotes("2 minutos. Abrir con la pregunta del pie antes de comentar las tarjetas. Enlace con Mingo (2016), La dimensión ética en la ciencia (bibliografía de la Unidad I): la ética atraviesa toda la investigación, no solo la recolección.");

// 14 CIERRE
s = slide("DARK", "Cierre");
s.addText("La pregunta manda", { placeholder: "title" });
[["1", "El enfoque se elige según el problema, no por gusto"], ["2", "Ambos son ciencia: cada uno con su rigor"], ["3", "Se combinan: diseños mixtos y triangulación"]].forEach((c, i) => {
  const x = 0.6 + i * 3.0;
  dot(s, x, 3.3, 0.6, i === 1 ? HEX.accent1 : HEX.accent2, c[0], 18);
  T(s, c[1], { x: x + 0.7, y: 3.2, w: 2.15, h: 0.95, fontSize: 15, color: C.background1, valign: "middle" });
});
T(s, "Ticket de salida: escribí una pregunta de investigación sobre tu futura profesión y el enfoque que usarías, y por qué.", { x: 0.6, y: 4.4, w: 8.8, h: 0.8, fontSize: 13, color: C.background2, italic: true });
s.addNotes("Puente con el taller: en el TP 1 van a fichar tres artículos y, con esta matriz, identificar el enfoque de cada autor; en el TP 2 van a justificar el diseño de su propio proyecto. Pedir el ticket de salida en papel (1 minuto).");

// 15 BIBLIOGRAFÍA
s = slide("CONTENT", "Cierre");
s.addText("Bibliografía", { placeholder: "title" });
const refs = [
  "Bonilla-Castro, E. y Rodríguez Sehk, P. (2005). Más allá del dilema de los métodos. Norma.",
  "Hernández Sampieri, R., Fernández, C. y Baptista, P. (2010). Metodología de la investigación (5.ª ed.). McGraw-Hill.",
  "Marradi, A., Archenti, N. y Piovani, J. I. (2018). Manual de metodología de las ciencias sociales. Siglo XXI.",
  "Sautu, R., Boniolo, P., Dalle, P. y Elbert, R. (2005). Manual de metodología. CLACSO.",
  "Piovani, J. I. et al. Producción y reproducción de sentidos en torno a lo cualitativo y lo cuantitativo. En Cohen y Piovani (comps.), La metodología de la investigación en debate.",
  "Barbosa, O., Mingo, G., Gamarci, A. y Weidmann, G. (2020). Nota de cátedra Unidad I. FCECO-UNER.",
  "Reyes Suárez, A., Piovani, J. I. y Potaschner, E. (2016). La investigación social y su práctica. UNLP.",
];
T(s, refs.map((t, i) => ({ text: t, options: { breakLine: i < refs.length - 1, paraSpaceAfter: 5 } })), { x: 0.5, y: 1.2, w: 9.0, h: 3.5, fontSize: 12 });
T(s, "Retratos: Wikimedia Commons. Comte, Durkheim, Dilthey, Weber y Kuhn (B. Bielk, 1977): dominio público. Denzin: foto de Sarina Chen, CC BY-SA 4.0. Íconos: Font Awesome (CC BY 4.0).", { x: 0.5, y: 4.72, w: 9.0, h: 0.42, fontSize: 10, color: "5B6B63", italic: true });
s.addNotes("Bibliografía obligatoria del programa (Res. C.D. 256/24), Unidad I y IV, más material de apoyo de acceso abierto.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("ok", OUT);
})();
