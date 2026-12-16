# -*- coding: utf-8 -*-
import sys
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

OUT = sys.argv[1]
VERDE = RGBColor(0x1F, 0x4E, 0x3D)

doc = Document()
for s in doc.sections:
    s.top_margin = s.bottom_margin = Cm(2.2)
    s.left_margin = s.right_margin = Cm(2.5)
st = doc.styles["Normal"]
st.font.name = "Calibri"; st.font.size = Pt(11)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
for lvl, size in ((1, 15), (2, 12.5), (3, 11.5)):
    h = doc.styles[f"Heading {lvl}"]
    h.font.name = "Cambria"; h.font.size = Pt(size); h.font.color.rgb = VERDE
    h.element.rPr.rFonts.set(qn("w:eastAsia"), "Cambria")


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def p(text, bold=False, italic=False, size=None, align=None, after=4):
    par = doc.add_paragraph()
    r = par.add_run(text); r.bold = bold; r.italic = italic
    if size: r.font.size = Pt(size)
    if align: par.alignment = align
    par.paragraph_format.space_after = Pt(after)
    return par


def rich(parts, style=None, after=4):
    par = doc.add_paragraph(style=style)
    for t, b in parts:
        r = par.add_run(t); r.bold = b
    par.paragraph_format.space_after = Pt(after)
    return par


def bullets(items, style="List Bullet"):
    for it in items:
        if isinstance(it, tuple):
            rich([(it[0], True), (it[1], False)], style=style, after=2)
        else:
            par = doc.add_paragraph(it, style=style)
            par.paragraph_format.space_after = Pt(2)


def table(rows, widths, header=True, size=9.5):
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, row in enumerate(rows):
        for j, val in enumerate(row):
            c = t.cell(i, j); c.width = Cm(widths[j])
            c.text = ""
            r = c.paragraphs[0].add_run(val); r.font.size = Pt(size)
            if header and i == 0:
                r.bold = True; r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF); shade(c, "1F4E3D")
            elif j == 0:
                r.bold = True; shade(c, "E8F0EC")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


# ---------------- PORTADA ----------------
p("Universidad Nacional de Entre Ríos · Facultad de Ciencias de la Administración", size=10, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)
p("Concurso ordinario · Jefe de Trabajos Prácticos (dedicación simple) · Área Humanística", size=10, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)
p("Unidad curricular: Metodología de la Investigación (CP y LCA) · Res. «C.D.» N.º 085/26 · EXP_FCAD-UER 0000099/2025", size=10, align=WD_ALIGN_PARAGRAPH.CENTER, after=18)
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run("Planificación de la clase pública"); r.font.size = Pt(22); r.bold = True; r.font.name = "Cambria"; r.font.color.rgb = VERDE
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run("Tema 4: Enfoques cuantitativos y cualitativos del método científico"); r.font.size = Pt(15); r.font.name = "Cambria"; r.italic = True
p("Aspirante: Mg. José Antonio Scheifler", bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)
p("Tema sorteado el 16/12/2026 (propuesto por la jurada Elisa Fernanda Naef) · Orden de exposición: 2.º", size=10, align=WD_ALIGN_PARAGRAPH.CENTER, after=14)

# ---------------- 1 DATOS ----------------
doc.add_heading("1. Datos de la clase", 1)
table([
    ["Ítem", "Detalle"],
    ["Ubicación en el programa", "Unidad 1 «El conocimiento científico. Métodos y ciencia» (Res. «C.D.» N.º 256/24). Se articula con 1.2 (nexos entre epistemología y metodología; perspectivas y enfoques), con la Unidad 3 (diseños) y con la Unidad 4.3 (análisis cuantitativo y cualitativo de los datos)."],
    ["Destinatarios", "Estudiantes de 2.º año de Contador Público y Licenciatura en Ciencias de la Administración (cohorte estimada de 60, con trayectorias heterogéneas). La clase corresponde a las primeras semanas del cuatrimestre: ya trabajaron el concepto de ciencia y de conocimiento científico y todavía no diseñaron una investigación."],
    ["Duración prevista", "45 minutos: unos 22 de desarrollo dialogado, 3 de ronda rápida, 17 de trabajo práctico con puesta en común y 3 de ética y cierre (ver §6)."],
    ["Formato", "Clase teórico-práctica, propia de la función del JTP: exposición dialogada breve + trabajo práctico en grupos + puesta en común."],
    ["Recursos", "Proyector y presentación (16 diapositivas), pizarrón, 3 tarjetas de caso impresas (Anexo A), grilla de diseño impresa (Anexo B)."],
], [4.2, 11.8])

# ---------------- 2 FUNDAMENTACIÓN ----------------
doc.add_heading("2. Fundamentación", 1)
p("La oposición entre lo «cuantitativo» y lo «cualitativo» es una de las primeras categorías con las que les estudiantes de "
  "Ciencias Económicas se encuentran con la metodología, y suele llegar a ella como un estereotipo: números contra palabras, "
  "objetividad contra subjetividad. La clase busca desarmar ese estereotipo sin negar las diferencias reales. Se presentan "
  "los enfoques como estrategias de construcción del conocimiento con raíces epistemológicas distintas (la tradición "
  "explicativa del positivismo y la tradición comprensiva de la hermenéutica), que se traducen en decisiones concretas de "
  "diseño: cómo se formula la pregunta, qué es un dato, cómo se selecciona a quién estudiar, con qué instrumentos y con "
  "qué criterios de calidad.")
p("Siguiendo a Marradi, Archenti y Piovani (2018), se distingue entre método, metodología y técnicas, y se toma su "
  "advertencia de que la dicotomía es una simplificación: dentro de la investigación social conviven el método "
  "experimental, el de la asociación (encuesta y análisis estadístico) y un conjunto heterogéneo de enfoques «no "
  "estándar». Con Bonilla-Castro y Rodríguez Sehk (2005) se plantea la salida del «dilema de los métodos», y con "
  "Hernández Sampieri et al. (2010) se presenta la ruta mixta y la triangulación como respuesta operativa.")
p("La propuesta respeta la metodología de enseñanza que fija el programa: la premisa de que «la investigación se aprende "
  "investigando», el uso de la mayéutica para abrir el tema con preguntas, la construcción de cuadros y matrices "
  "comparativas y la vinculación de los contenidos con problemas de la administración y la contabilidad de la región. Por "
  "eso el eje de la clase es un problema local, el bajo uso del crédito bancario por las pymes de Concordia, que se "
  "investiga en dos versiones (una cuantitativa y una cualitativa) para mostrar que la elección del enfoque depende de la "
  "pregunta y no de una preferencia personal.")

# ---------------- 3 OBJETIVOS ----------------
doc.add_heading("3. Objetivos", 1)
p("Que al finalizar la clase les estudiantes puedan:", after=2)
bullets([
    "Distinguir método, metodología y técnica, y ubicar los enfoques cuantitativo y cualitativo en el nivel de la estrategia.",
    "Reconocer las raíces epistemológicas de cada enfoque (explicar / comprender) y relacionarlas con sus supuestos.",
    "Comparar ambos enfoques en sus dimensiones operativas: lógica, pregunta, muestra, instrumentos, análisis, calidad y generalización.",
    "Formular, para un mismo problema de su campo, una versión cuantitativa y otra cualitativa de la pregunta y del diseño.",
    "Argumentar por qué la elección depende del problema y reconocer la complementariedad (métodos mixtos, triangulación).",
], style="List Number")

# ---------------- 4 CONTENIDOS ----------------
doc.add_heading("4. Contenidos", 1)
bullets([
    ("Método, metodología y técnica. ", "La metodología como reflexión sobre el método; las técnicas como herramientas que no pertenecen en exclusiva a ningún enfoque (Marradi et al.)."),
    ("Raíces de los enfoques. ", "Positivismo (Comte, Durkheim: tratar los hechos sociales como cosas) y tradición comprensiva (Dilthey, Weber: Verstehen). Paradigma como conjunto de supuestos compartidos."),
    ("Enfoque cuantitativo. ", "Lógica hipotético-deductiva, variables operacionalizadas, medición, muestra probabilística, instrumentos estandarizados, análisis estadístico, validez y confiabilidad, generalización estadística."),
    ("Enfoque cualitativo. ", "Lógica inductiva/abductiva, diseño flexible, significados y perspectiva de los actores, muestreo intencional y saturación teórica, entrevista en profundidad, observación, grupos de discusión, análisis interpretativo; criterios de credibilidad, transferibilidad, dependencia y confirmabilidad (Guba y Lincoln)."),
    ("Debate. ", "Incompatibilidad paradigmática, complementariedad y superación de la díada. Métodos mixtos (secuencial explicativo, secuencial exploratorio, convergente) y triangulación (Denzin)."),
    ("Ética. ", "Consentimiento informado, confidencialidad y resguardo de datos en ambos enfoques (enlace con Mingo, 2016)."),
])

# ---------------- 5 ESTRATEGIA ----------------
doc.add_heading("5. Estrategia didáctica", 1)
p("Secuencia de tres momentos (inicio, desarrollo y cierre) organizada alrededor de un caso único. La exposición se reduce "
  "a lo indispensable para que el trabajo práctico tenga material: el JTP no repite la clase teórica, la lleva a la "
  "práctica. Las preguntas al grupo (mayéutica) abren cada bloque antes de dar la respuesta, y la matriz comparativa se "
  "completa con la clase y no se presenta ya hecha.")

doc.add_heading("Inserción en la propuesta de Trabajos Prácticos", 2)
p("Esta clase se ubica en las semanas 2 a 4 del cuatrimestre, dentro del Trabajo Práctico N.º 1 («Ruptura epistemológica "
  "y estado de la cuestión») de la propuesta de planificación de TP presentada para este concurso. Allí les estudiantes, "
  "agrupades por áreas de interés, fichan tres artículos académicos e identifican críticamente el enfoque teórico y "
  "metodológico de cada autor. La matriz comparativa que se construye en esta clase es la herramienta para hacer esa "
  "identificación, y el ejercicio de formular un mismo problema en clave cuantitativa y cualitativa anticipa el TP N.º 2, "
  "donde cada grupo redacta su problema y sus objetivos y justifica el diseño elegido (Bernal Torres, 2012; Sautu, 2003). "
  "La dimensión ética, que en el TP N.º 3 se trabaja sobre los instrumentos de campo, se introduce aquí como lo que no cambia "
  "entre enfoques. Con una cohorte de unos 60 estudiantes, las tres tarjetas de caso se reparten entre 12 a 15 grupos (cada "
  "caso lo trabajan cuatro o cinco grupos), lo que enriquece la puesta en común al comparar soluciones distintas para un "
  "mismo problema.")

# ---------------- 6 SECUENCIA ----------------
doc.add_heading("6. Secuencia temporal", 1)
table([
    ["Min.", "Momento", "Actividad docente / de les estudiantes", "Diap."],
    ["0–4", "Inicio: problema", "Presentación y pregunta disparadora: «¿Por qué las pymes de Concordia casi no usan crédito bancario?». Se piden hipótesis al grupo y se anotan en el pizarrón separándolas, sin decirlo, en dos columnas: las que piden contar («las más chicas», «las informales») y las que piden comprender («desconfían», «no quieren deberle a nadie»). Hoja de ruta.", "1–3"],
    ["4–7", "Desarrollo 1", "Método, metodología y técnica. Se revelan las dos columnas: son dos formas de preguntar. Enfoque = estrategia, no técnica.", "4"],
    ["7–10", "Desarrollo 2", "Dos tradiciones: explicar y comprender (Comte, Durkheim, Dilthey, Weber). Noción de paradigma.", "5"],
    ["10–16", "Desarrollo 3", "Matriz comparativa construida en diálogo, fila por fila (propósito, lógica, pregunta, diseño, dato, muestra, instrumentos, análisis, generalización) y criterios de calidad de cada enfoque.", "6–8"],
    ["16–19", "Desarrollo 4", "Aplicación: el caso de las pymes en sus dos diseños y una versión mixta.", "9"],
    ["19–22", "Desarrollo 5", "¿Dilema o complementariedad? Tres posturas y los diseños mixtos (explicativo, exploratorio, convergente).", "10"],
    ["22–25", "Ronda rápida", "En parejas, 30 segundos por enunciado: «¿cuanti, cuali o mixto?, ¿por qué?». Se contrastan las respuestas en voz alta.", "11"],
    ["25–37", "Trabajo práctico", "Grupos de 4–5. Cada grupo recibe una tarjeta de caso (Anexo A) y completa la grilla (Anexo B) en las dos versiones, más una propuesta de diseño mixto. El docente recorre los grupos y corrige la coherencia entre pregunta, muestra e instrumento.", "12"],
    ["37–42", "Puesta en común", "Pasa un grupo por caso (unos 90 segundos cada uno): lee su pregunta cuantitativa, su pregunta cualitativa y su diseño mixto. El resto valida o corrige con la matriz; el docente completa la grilla proyectada.", "13"],
    ["42–44", "Ética", "Lo que no cambia entre enfoques: consentimiento informado, confidencialidad, secreto profesional y devolución de resultados. Pregunta al grupo sobre el caso trabajado.", "14"],
    ["44–45", "Cierre", "Tres ideas fuerza. Puente con el TP N.º 1 (fichaje: identificar el enfoque de cada artículo) y el TP N.º 2 (justificar el diseño). Ticket de salida.", "15–16"],
], [1.3, 2.6, 10.6, 1.5], size=9)
p("Manejo del tiempo:", bold=True, after=2)
bullets([
    ("Colchón: ", "en el ensayo la clase tiene que cerrar en 42 o 43 minutos. Los grupos suelen tardar más de lo previsto en arrancar."),
    ("Si hay atraso: ", "la ronda rápida se reduce a 2 enunciados (se ganan 1,5 min) y en la puesta en común pasan 2 grupos en lugar de 3 (se gana 1,5 min). El trabajo práctico no se recorta: es el núcleo de la clase de un JTP."),
    ("Si sobra tiempo: ", "en la puesta en común se pide a otro grupo que critique el diseño mixto de un compañero, o se lee en voz alta un ticket de salida."),
])

# ---------------- 7 GUION ----------------
doc.add_heading("7. Guion de la exposición", 1)
p("Lo que sigue es el contenido mínimo de cada bloque, para usar como ayuda memoria (también está en las notas del orador de cada diapositiva).", italic=True)

doc.add_heading("7.1 Apertura: el problema", 2)
p("«Imaginemos que el Consejo Profesional o la Municipalidad nos encarga averiguar por qué las pymes de Concordia casi no "
  "toman crédito bancario. ¿Qué harían primero?». Se recogen respuestas. Habitualmente aparecen dos familias: «hacer una "
  "encuesta y ver cuáles piden y cuáles no» y «hablar con los dueños para entender qué piensan». Esa intuición es el tema "
  "de la clase: no hay una sola manera de investigar el mismo problema.")

doc.add_heading("7.2 Método, metodología, técnica", 2)
bullets([
    ("Método: ", "el camino para alcanzar un objetivo cognitivo; supone elecciones del investigador, no una receta (Marradi)."),
    ("Metodología: ", "la reflexión crítica sobre el método, sus supuestos y sus límites. Es lo que estudiamos en esta materia."),
    ("Técnicas: ", "procedimientos concretos de recolección y análisis (cuestionario, entrevista, observación, análisis estadístico, análisis de contenido)."),
    ("Enfoque: ", "nivel estratégico que articula supuestos sobre la realidad y el conocimiento con decisiones de diseño. Una misma técnica (la entrevista) puede estar en los dos enfoques: cambia cómo se usa."),
])

doc.add_heading("7.3 Dos tradiciones: explicar y comprender", 2)
bullets([
    ("Positivismo: ", "Comte (Curso de filosofía positiva, 1830–1842) propone estudiar lo social con el método de las ciencias naturales; Durkheim (Las reglas del método sociológico, 1895) pide tratar los hechos sociales como cosas, exteriores al individuo y medibles. Búsqueda de regularidades y relaciones causales: explicar."),
    ("Tradición comprensiva: ", "Dilthey distingue las ciencias del espíritu, que comprenden, de las de la naturaleza, que explican; Weber define la sociología como ciencia que comprende el sentido de la acción social (Verstehen). Interés por los significados que los actores dan a sus actos: comprender."),
    ("Paradigma (Kuhn): ", "conjunto de supuestos, valores y modelos de problema y solución compartidos por una comunidad científica. Cada enfoque arrastra supuestos ontológicos (cómo es la realidad), epistemológicos (qué relación hay entre quien investiga y lo investigado) y metodológicos."),
])

doc.add_heading("7.4 Matriz comparativa", 2)
table([
    ["Dimensión", "Enfoque cuantitativo", "Enfoque cualitativo"],
    ["Propósito", "Explicar, medir, contrastar hipótesis, generalizar", "Comprender significados, procesos y contextos"],
    ["Lógica", "Hipotético-deductiva: de la teoría a los datos", "Inductiva/abductiva: ida y vuelta entre datos y teoría"],
    ["Pregunta típica", "¿Cuánto? ¿Con qué frecuencia? ¿Qué variables se asocian?", "¿Cómo? ¿Por qué, desde la perspectiva de los actores?"],
    ["Diseño", "Estructurado y definido de antemano", "Flexible y emergente"],
    ["Dato", "Número: variables operacionalizadas en indicadores", "Palabra, imagen, acción: relatos, documentos, observaciones"],
    ["Muestra", "Probabilística, grande, busca representatividad", "Intencional o teórica, pequeña, hasta la saturación"],
    ["Instrumentos", "Cuestionario cerrado, escalas, fuentes estadísticas, experimento", "Entrevista en profundidad, observación participante, grupos de discusión, análisis documental"],
    ["Análisis", "Estadístico: descriptivo e inferencial", "Interpretativo: codificación, categorías, análisis temático"],
    ["Calidad", "Validez y confiabilidad", "Credibilidad, transferibilidad, dependencia, confirmabilidad"],
    ["Generalización", "Estadística: de la muestra a la población", "Analítica o teórica: de los casos a los conceptos"],
    ["Investigador", "Distancia, control de sesgos", "Implicación reflexiva; él mismo es instrumento"],
], [3.2, 6.4, 6.4], size=9)
p("Sobre la fila «Dato»: en ningún enfoque los datos se «recolectan» pasivamente; se producen en la interacción entre "
  "quien investiga y lo investigado (Marradi, Archenti y Piovani, 2007). La diferencia está en cómo se registran y se "
  "tratan.", italic=True)
p("Advertencia para la clase: la matriz es un tipo ideal. En la práctica los rasgos se combinan; por ejemplo, un estudio "
  "cualitativo puede contar frecuencias de categorías y un cuestionario puede tener preguntas abiertas.", italic=True)

doc.add_heading("7.5 El mismo problema, dos diseños", 2)
table([
    ["", "Versión cuantitativa", "Versión cualitativa"],
    ["Pregunta", "¿Qué proporción de las pymes de Concordia usó crédito bancario en el último año y qué características (tamaño, antigüedad, sector, formalidad) se asocian a ese uso?", "¿Cómo interpretan los dueños de pymes de Concordia el endeudamiento bancario y qué experiencias y valores orientan su decisión de no tomar crédito?"],
    ["Hipótesis / supuesto", "H: las pymes de menor tamaño y con menor formalización usan menos el crédito bancario.", "Supuesto de trabajo: la decisión se apoya en sentidos sobre la deuda («no deberle a nadie»), en la memoria de crisis y en la relación con el banco."],
    ["Unidad de análisis y muestra", "Pyme. Muestra aleatoria de un padrón de empresas registradas.", "Dueño/a o gerente. Selección intencional por sector y tamaño, hasta la saturación (≈ 10 a 15 entrevistas)."],
    ["Instrumento", "Cuestionario estandarizado con preguntas cerradas.", "Guía de entrevista semiestructurada."],
    ["Análisis", "Tablas de contingencia, prueba de chi-cuadrado, regresión logística.", "Codificación, categorías emergentes, análisis temático."],
    ["Resultado esperado", "Perfil de las pymes que usan o no crédito y peso de cada variable.", "Tipología de lógicas frente al endeudamiento."],
], [3.2, 6.4, 6.4], size=9)
p("Diseño mixto posible: secuencial explicativo. Primero la encuesta muestra quiénes no usan crédito; después, entrevistas "
  "a ese grupo explican por qué. O al revés (secuencial exploratorio): las entrevistas generan categorías que luego se "
  "convierten en preguntas cerradas de la encuesta.")

doc.add_heading("7.6 ¿Dilema o complementariedad?", 2)
bullets([
    ("Incompatibilidad: ", "los enfoques responden a paradigmas con supuestos irreconciliables; mezclarlos sería incoherente."),
    ("Complementariedad: ", "cada enfoque ilumina un aspecto distinto del fenómeno; la triangulación (Denzin) combina datos, investigadores, teorías o métodos para fortalecer las conclusiones. De aquí surgen los diseños mixtos (Hernández Sampieri et al.)."),
    ("Más allá de la díada: ", "la oposición cualitativo/cuantitativo simplifica demasiado y se reproduce más por tradición que por necesidad lógica. Lo que define la estrategia es el problema (Bonilla-Castro y Rodríguez Sehk; Marradi et al.; Piovani)."),
])
p("Ronda rápida «¿cuanti, cuali o mixto?» (respuestas sugeridas):", bold=True, after=2)
bullets([
    "Medir el grado de satisfacción de los contribuyentes con la atención de ATER en todo Entre Ríos → cuantitativo (encuesta con muestra probabilística).",
    "Comprender cómo vivieron los empleados de una cooperativa citrícola el cambio a un sistema de gestión ERP → cualitativo (entrevistas, observación).",
    "Evaluar si la morosidad de un municipio cambió después de un plan de moratoria y por qué → mixto (serie de datos de recaudación + entrevistas a contribuyentes y funcionarios).",
    "Analizar cómo los estudios contables de Concordia deciden sus honorarios → cualitativo, con posible etapa cuantitativa posterior.",
], style="List Bullet")

doc.add_heading("7.7 Ética: lo que no cambia entre enfoques", 2)
p("Pregunta de apertura, sobre el caso que acaban de trabajar: «Si un dueño de pyme les cuenta en una entrevista que tiene "
  "empleados en negro, ¿qué hacen con ese dato?». A partir de las respuestas:", after=2)
bullets([
    ("Consentimiento informado: ", "las personas saben para qué se las estudia y pueden negarse o retirarse. Vale para la encuesta y para la entrevista."),
    ("Confidencialidad y anonimato: ", "en la encuesta se protege agregando los datos; en lo cualitativo, donde hay pocos casos y mucho detalle, hay que cuidar que nadie pueda ser reconocido."),
    ("Secreto profesional: ", "el contador investigador trabaja muchas veces con información contable y tributaria sensible; investigar no lo libera de ese deber."),
    ("Devolución: ", "los resultados vuelven a quienes participaron (Mingo, 2016: la dimensión ética atraviesa toda la investigación, no solo la recolección)."),
])

doc.add_heading("7.8 Cierre: tres ideas fuerza", 2)
bullets([
    "La pregunta manda: el enfoque se elige según el problema y el objetivo de conocimiento, no por gusto ni por moda.",
    "Ambos enfoques son científicos: los dos son sistemáticos, empíricos, críticos y tienen criterios propios de calidad.",
    "Los enfoques se pueden combinar: los diseños mixtos y la triangulación aprovechan lo mejor de cada uno.",
], style="List Number")
p("Puente con el taller: «En el TP N.º 1 van a fichar tres artículos sobre la problemática que elijan: en cada uno tienen "
  "que identificar el enfoque, con esta matriz. En el TP N.º 2 van a tener que justificar qué diseño eligen para su propio "
  "proyecto, y en la Unidad 4 vamos a ver cómo se analizan los datos de cada enfoque». Ticket de salida en papel (1 minuto).")

# ---------------- 8 EVALUACIÓN ----------------
doc.add_heading("8. Evaluación", 1)
bullets([
    ("Durante la clase (formativa): ", "calidad de las respuestas en la ronda rápida y en la puesta en común."),
    ("Producto del trabajo práctico: ", "grilla completa. Criterios: coherencia entre pregunta, unidad de análisis, muestra, instrumento y análisis; pertinencia de la pregunta para el enfoque; uso correcto del vocabulario."),
    ("Ticket de salida (1 minuto, en papel): ", "«Escribí una pregunta de investigación sobre tu futura profesión e indicá qué enfoque usarías y por qué». Sirve para iniciar la clase siguiente."),
])

# ---------------- 9 BIBLIOGRAFÍA ----------------
doc.add_heading("9. Bibliografía", 1)
doc.add_heading("Del programa de la asignatura (Res. «C.D.» N.º 256/24)", 3)
for ref in [
    "Barbosa, O., Mingo, G., Gamarci, A. y Weidmann, G. (2020). Nota de cátedra Unidad I. Ciencia, método, metodología, métodos en ciencias sociales. Paradigmas. Holismo, individualismo y pluralismo metodológico. FCECO-UNER.",
    "Bonilla-Castro, E. y Rodríguez Sehk, P. (2005). Más allá del dilema de los métodos: la investigación en ciencias sociales. Bogotá: Norma.",
    "Hernández Sampieri, R., Fernández Collado, C. y Baptista Lucio, P. (2010). Metodología de la investigación (5.ª ed.). México: McGraw-Hill.",
    "Marradi, A., Archenti, N. y Piovani, J. I. (2018). Manual de metodología de las ciencias sociales. Buenos Aires: Siglo XXI.",
    "Fassio, A. (2015). Apuntes para desarrollar una investigación en el campo de la administración y el análisis organizacional. Buenos Aires: Eudeba.",
    "Mingo, G. (2016). La dimensión ética en la ciencia. Especialización en Metodología de la Investigación, FCECO-UNER.",
    "Piovani, J. I. et al. Producción y reproducción de sentidos en torno a lo cualitativo y lo cuantitativo en la sociología. En Cohen, N. y Piovani, J. I. (comps.), La metodología de la investigación en debate. La Plata: EDULP / EUDEBA.",
    "Sautu, R., Boniolo, P., Dalle, P. y Elbert, R. (2005). Manual de metodología. Construcción del marco teórico, formulación de los objetivos y elección de la metodología. Buenos Aires: CLACSO.",
    "Sautu, R. (2003). Todo es teoría. Objetivos y métodos de investigación. Buenos Aires: Lumiere.",
    "Ynoub, R. (2015). Cuestión de método. Aportes para una metodología crítica. Tomo I. México: Cengage.",
    "Bernal Torres, C. A. (2012). Metodología de la investigación. Para la administración, economía, humanidades y ciencias sociales (3.ª ed.). México: Pearson.",
    "Bunge, M. (2000). La investigación científica, su estrategia y su filosofía. México: Siglo XXI. (Complementaria).",
    "Chalmers, A. (2000). ¿Qué es esa cosa llamada ciencia? Madrid: Siglo XXI. (Complementaria).",
]:
    par = doc.add_paragraph(ref); par.paragraph_format.left_indent = Cm(0.8); par.paragraph_format.first_line_indent = Cm(-0.8); par.paragraph_format.space_after = Pt(3)
doc.add_heading("De apoyo (acceso abierto)", 3)
for ref in [
    "Hernández Sampieri, R. y Mendoza, C. (2018). Capítulo 1 complementario: Historia de los enfoques cuantitativo, cualitativo y mixto. McGraw-Hill (material en línea del editor).",
    "Reyes Suárez, A., Piovani, J. I. y Potaschner, E. (comps.) (2016). La investigación social y su práctica. Aportes latinoamericanos a los debates metodológicos de las ciencias sociales. La Plata: UNLP. (Módulo III: «traspasando la díada cuantitativo-cualitativo»).",
    "Rodríguez Jiménez, A. y Pérez Jacinto, A. O. (2017). Métodos científicos de indagación y de construcción del conocimiento. Revista Escuela de Administración de Negocios, 82, 1–26.",
    "Salazar Arenas, O. I. (2005). Métodos, técnicas de investigación y la apertura de las ciencias sociales. Revista Colombiana de Sociología, 25, 199–212.",
    "Guba, E. y Lincoln, Y. (1985). Naturalistic Inquiry. Beverly Hills: Sage. (Criterios de calidad en investigación cualitativa).",
    "Denzin, N. (1970). The Research Act. Chicago: Aldine. (Triangulación).",
]:
    par = doc.add_paragraph(ref); par.paragraph_format.left_indent = Cm(0.8); par.paragraph_format.first_line_indent = Cm(-0.8); par.paragraph_format.space_after = Pt(3)

# ---------------- ANEXO A ----------------
doc.add_page_break()
doc.add_heading("Anexo A · Tarjetas de caso para el trabajo práctico", 1)
p("Imprimir una tarjeta por grupo. Los casos son hipotéticos y están pensados para el campo de la contabilidad y la administración en la región.", italic=True)
for titulo, texto in [
    ("Caso 1 · Facturación electrónica y monotributo",
     "Desde la obligatoriedad de la factura electrónica, el Consejo Profesional de Ciencias Económicas de Concordia observa que muchos "
     "monotributistas siguen emitiendo comprobantes con errores o fuera de término. Quiere entender el problema para diseñar una "
     "capacitación."),
    ("Caso 2 · Información contable y decisiones en la citricultura",
     "Una asociación de productores citrícolas sospecha que la mayoría de sus socios usa los estados contables solo para cumplir con "
     "ARCA y el banco, y no para tomar decisiones de gestión. Quiere saber si es así y por qué."),
    ("Caso 3 · Rotación de personal en el comercio",
     "La Cámara de Comercio local recibe quejas de los socios por la alta rotación de empleados jóvenes en comercios minoristas. "
     "Quiere conocer la magnitud del fenómeno y sus causas para proponer medidas."),
]:
    tb = doc.add_table(rows=1, cols=1); tb.style = "Table Grid"
    c = tb.cell(0, 0); shade(c, "F2F7F4")
    c.text = ""
    r = c.paragraphs[0].add_run(titulo); r.bold = True; r.font.size = Pt(12); r.font.color.rgb = VERDE
    c.add_paragraph(texto)
    c.add_paragraph("Consigna: formulen el problema en dos versiones (cuantitativa y cualitativa) y completen la grilla del Anexo B. "
                    "Al final, propongan cómo combinarían ambas en un diseño mixto (una oración).").runs[0].italic = True
    doc.add_paragraph()

# ---------------- ANEXO B ----------------
doc.add_heading("Anexo B · Grilla de diseño (una por grupo)", 1)
p("Caso N.º ____   Integrantes: ______________________________________________", after=8)
table([
    ["Decisión", "Versión cuantitativa", "Versión cualitativa"],
    ["Pregunta de investigación", "\n\n", "\n\n"],
    ["Objetivo general", "\n\n", "\n\n"],
    ["Unidad de análisis", "\n", "\n"],
    ["Muestra (tipo y tamaño aproximado)", "\n", "\n"],
    ["Técnica / instrumento", "\n", "\n"],
    ["Tipo de dato que se obtiene", "\n", "\n"],
    ["Cómo se analiza", "\n", "\n"],
    ["Criterio de calidad clave", "\n", "\n"],
], [4.4, 5.8, 5.8], size=10)
p("Diseño mixto propuesto (una oración): ____________________________________________________________", after=4)
p("______________________________________________________________________________________________")

doc.save(OUT)
print("ok", OUT)
