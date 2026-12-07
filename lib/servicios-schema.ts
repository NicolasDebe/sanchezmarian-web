/**
 * Esquema de contenido editable de /servicios.
 * Fuente única de verdad: sitio público (fallback), seed y editor admin.
 * Los fallbacks son EXACTAMENTE los textos oficiales aprobados por Marian
 * ("Pilares del servicio" / PDF), palabra por palabra. Si Supabase está vacío,
 * la página se ve idéntica y el build nunca falla.
 *
 * Estructura: hero + pilares + 4 bloques de servicio + CTA final. Las listas de
 * ítems se editan como longtext multilínea (un ítem por línea).
 */
import type { SectionDef } from "@/lib/content-schema"
import { fallbacksForIn, fallbackOfIn } from "@/lib/content-schema"

export const SERVICIOS_SECTIONS: SectionDef[] = [
  {
    section: "hero",
    title: "Hero",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (línea superior)", fallback: "Servicios", maxChars: 30, resizable: true },
      {
        field: "h1",
        type: "longtext",
        // Es el H1 de la página: no puede llevar HTML adentro.
        plain: true,
        label: "Título principal (H1)",
        fallback: "Servicios de comunicación estratégica",
        maxChars: 120,
        resizable: true,
      },
      {
        field: "description",
        type: "longtext",
        label: "Bajada (opcional — el título solo basta)",
        fallback: "<p>Soluciones diseñadas para empresas, instituciones y marcas personales.</p>",
        maxChars: 400,
        resizable: true,
      },
    ],
  },

  /* ───────────── PILARES ───────────── */
  {
    section: "pilares",
    title: "Pilares del servicio",
    legend: "Tres pilares en columnas. Cada pilar: título + ítems (uno por línea). La nota final es la bisagra hacia el catálogo de servicios.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Pilares", maxChars: 30, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Una comunicación sólida se construye sobre tres pilares:", maxChars: 80, resizable: true },
      { field: "pilar_1_title", type: "text", label: "Pilar 01 — Título", fallback: "Propósito", maxChars: 60, resizable: true },
      { field: "pilar_1_items", type: "longtext", plain: true, label: "Pilar 01 — Ítems (uno por línea)", fallback: "Partimos siempre de la identidad y el porqué de cada empresa, institución o referente.\nLa comunicación refleja valores reales, visión y coherencia.\nEvitamos mensajes vacíos o desconectados de la realidad del negocio.", maxChars: 600, resizable: true },
      { field: "pilar_2_title", type: "text", label: "Pilar 02 — Título", fallback: "Plataformas adecuadas", maxChars: 60, resizable: true },
      { field: "pilar_2_items", type: "longtext", plain: true, label: "Pilar 02 — Ítems (uno por línea)", fallback: "Elegimos los canales según la estrategia, el momento y los públicos clave.\nIntegramos medios tradicionales y digitales, redes sociales, eventos presenciales, piezas audiovisuales y activaciones.\nNo hay fórmulas únicas: cada empresa o proyecto necesita su propio mix.", maxChars: 700, resizable: true },
      { field: "pilar_3_title", type: "text", label: "Pilar 03 — Título", fallback: "Objetivos estratégicos y comerciales", maxChars: 60, resizable: true },
      { field: "pilar_3_items", type: "longtext", plain: true, label: "Pilar 03 — Ítems (uno por línea)", fallback: "Cada acción responde a metas concretas de negocio, posicionamiento o vinculación.\nBuscamos visibilidad relevante, legitimidad, reputación y resultados medibles.\nEvaluamos y ajustamos el plan de forma periódica según su impacto real.", maxChars: 600, resizable: true },
      { field: "intro_note", type: "longtext", label: "Nota introductoria al catálogo", fallback: "<p>Nuestro esquema se organiza en <strong>1 servicio rector de Dirección de Comunicación</strong> que engloba toda la estrategia y <strong>4 líneas de trabajo</strong> que pueden activarse de manera integral o puntual.</p>", maxChars: 400, resizable: true },
    ],
  },

  /* ───────────── BLOQUE 01 — Estrategia y Consultoría General ───────────── */
  {
    section: "servicio_01",
    title: "Servicio 01 — Estrategia y consultoría",
    legend: "Servicio principal. La descripción admite varios párrafos (separalos con una línea en blanco).",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Servicio Rector", maxChars: 40, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Dirección de Comunicación (Plan Estratégico Integral)", maxChars: 90, resizable: true },
      {
        field: "intro",
        type: "longtext",
        plain: true,
        label: "Descripción introductoria",
        fallback: "El servicio general que articula y conduce toda la comunicación. Diseñado para empresas, sus líderes, instituciones y marcas personales que buscan ordenar su mensaje y delegar la dirección estratégica con confianza, liberando tiempo clave de su agenda para enfocarse en el crecimiento del negocio.\n\nTrabajamos con un esquema flexible que se adapta a tu estructura: puedo coordinar y potenciar a los equipos o proveedores que ya tengas contratados, o convocar a los especialistas adecuados mediante alianzas estratégicas.",
        maxChars: 900,
        resizable: true,
      },
      { field: "includes_label", type: "text", label: "Label de la lista", fallback: "Qué incluye:", maxChars: 40, resizable: true },
      { field: "sub_1_title", type: "text", label: "Punto 1 — Título", fallback: "Planificación y visión integral", maxChars: 80, resizable: true },
      { field: "sub_1_desc", type: "longtext", plain: true, label: "Punto 1 — Descripción", fallback: "Diseñamos o ordenamos la estrategia general y articulamos cada acción interna y externa bajo una misma dirección.", maxChars: 400, resizable: true },
      { field: "sub_2_title", type: "text", label: "Punto 2 — Título", fallback: "Delegación sin sobrecarga operativa", maxChars: 80, resizable: true },
      { field: "sub_2_desc", type: "longtext", plain: true, label: "Punto 2 — Descripción", fallback: "Asumo la supervisión editorial y técnica de redacciones, piezas y campañas para que no tengas que resolver cada detalle diario, manteniendo siempre instancias claras de validación directiva.", maxChars: 400, resizable: true },
      { field: "sub_3_title", type: "text", label: "Punto 3 — Título", fallback: "Acompañamiento a equipos y proveedores", maxChars: 80, resizable: true },
      { field: "sub_3_desc", type: "longtext", plain: true, label: "Punto 3 — Descripción", fallback: "Brindo asesoría continua y criterio unificado a tus referentes de redes sociales, diseño, marketing, programación o producción audiovisual.", maxChars: 500, resizable: true },
      { field: "sub_4_title", type: "text", label: "Punto 4 — Título", fallback: "Coherencia en todos los canales", maxChars: 80, resizable: true },
      { field: "sub_4_desc", type: "longtext", plain: true, label: "Punto 4 — Descripción", fallback: "Aseguramos que la identidad y los mensajes clave se traduzcan con claridad y consistencia en cada punto de contacto.", maxChars: 400, resizable: true },
    ],
  },

  /* ───────────── BLOQUE 02 — Prensa ───────────── */
  {
    section: "servicio_02",
    title: "Servicio 02 — Prensa",
    legend: "Dos modalidades (orgánica/pautada) como mini-cards + lista común. Cada lista: un ítem por línea.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (opcional)", fallback: "", maxChars: 40, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Prensa y vínculo con medios", maxChars: 90, resizable: true },
      {
        field: "intro",
        type: "longtext",
        plain: true,
        label: "Descripción introductoria",
        fallback: "Buscamos que la empresa, su vocero o institución tengan presencia relevante en medios de comunicación afines a su rubro y audiencia. Trabajamos en dos modalidades complementarias:",
        maxChars: 400,
        resizable: true,
      },
      { field: "organica_label", type: "text", label: "Modalidad A — Nombre", fallback: "Prensa orgánica (gestión editorial)", maxChars: 40, resizable: true },
      { field: "organica_items", type: "longtext", plain: true, label: "Modalidad A — Ítems (uno por línea)", fallback: "Construimos ángulos noticiosos genuinos a partir de hitos, historias o aportes de interés público.\nArticulamos de manera profesional con periodistas, productores y editores de medios locales, regionales y nacionales.\nGenera alta credibilidad y legitimidad al aparecer como contenido periodístico y no como publicidad.\nRequiere criterio editorial, relevancia temática y buen timing.", maxChars: 900, resizable: true },
      { field: "pautada_label", type: "text", label: "Modalidad B — Nombre", fallback: "Prensa pautada (espacios institucionales o comerciales)", maxChars: 70, resizable: true },
      { field: "pautada_items", type: "longtext", plain: true, label: "Modalidad B — Ítems (uno por línea)", fallback: "Publicación acordada en medios seleccionados mediante inversión publicitaria.\nPermite asegurar presencia, fechas, formatos y alcance predecible.\nIdeal para lanzamientos, convocatorias, campañas o hitos clave del negocio.", maxChars: 700, resizable: true },
      { field: "includes_label", type: "text", label: "Label de la lista común", fallback: "En ambos casos, el servicio incluye", maxChars: 60, resizable: true },
      { field: "includes_items", type: "longtext", plain: true, label: "Lista común (uno por línea)", fallback: "Redacción de la gacetilla de prensa.\nDefinición del ángulo noticioso o novedad a comunicar.\nSelección de medios y gestión de la publicación.\nSeguimiento del impacto y reporte de apariciones (clipping).\nAgenda de vocería en medios.\nInforme final y próximos pasos.", maxChars: 700, resizable: true },
    ],
  },

  /* ───────────── BLOQUE 03 — Relaciones Públicas y Eventos ───────────── */
  {
    section: "servicio_03",
    title: "Servicio 03 — Relaciones públicas y eventos",
    legend: "Lista + párrafo de cierre + sub-servicio destacado. La descripción del sub-servicio admite varios párrafos.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (opcional)", fallback: "", maxChars: 40, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Relaciones públicas y eventos", maxChars: 90, resizable: true },
      {
        field: "intro",
        type: "longtext",
        plain: true,
        label: "Descripción introductoria",
        fallback: "Las relaciones públicas construyen y cuidan el vínculo estratégico entre una empresa, sus líderes o institución y sus públicos clave: clientes, aliados, medios, comunidad y decisores. Dentro de este servicio integramos la planificación y producción de eventos como herramientas de comunicación tangible y experiencial.",
        maxChars: 500,
        resizable: true,
      },
      { field: "includes_label", type: "text", label: "Label de la lista", fallback: "El trabajo incluye", maxChars: 40, resizable: true },
      { field: "includes_items", type: "longtext", plain: true, label: "Lista (uno por línea)", fallback: "Definición del objetivo del evento en función de la estrategia comercial (lanzamiento, networking, fidelización, posicionamiento, entre otros).\nArmado de la lista de invitados según el público objetivo y el propósito del encuentro.\nDiseño del concepto del evento y la experiencia que se quiere generar.\nCoordinación logística y comunicacional antes, durante y después del evento.\nGeneración de contenido y cobertura del evento para amplificar su impacto en medios y redes (en caso de que sea compatible).", maxChars: 900, resizable: true },
      { field: "closing", type: "longtext", plain: true, label: "Párrafo de cierre", fallback: "El foco está en que cada encuentro responda a un objetivo estratégico real y deje vínculos activos, más allá del día del evento.", maxChars: 300, resizable: true },
      { field: "sub_label", type: "text", label: "Sub-servicio — Label", fallback: "Sub-servicio", maxChars: 40, resizable: true },
      { field: "sub_title", type: "text", label: "Sub-servicio — Título", fallback: "Monitoreo de agenda y espacios clave", maxChars: 90, resizable: true },
      { field: "sub_desc", type: "longtext", plain: true, label: "Sub-servicio — Descripción (admite párrafos)", fallback: "Realizamos un seguimiento permanente de foros, congresos, rondas y encuentros clave de la región vinculados al sector. Identificamos dónde tiene que estar la empresa o institución y gestionamos invitaciones estratégicas para que sus referentes participen y consoliden su red de contactos.", maxChars: 700, resizable: true },
    ],
  },

  /* ───────────── BLOQUE 04 — Oratoria y Asesoría de Imagen ───────────── */
  {
    section: "servicio_04",
    title: "Servicio 04 — Oratoria y asesoría de imagen",
    legend: "Dos sub-bloques (entrenamiento e imagen). Cada uno con un ítem por línea.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (opcional)", fallback: "", maxChars: 40, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Entrenamiento en oratoria y asesoría de imagen", maxChars: 90, resizable: true },
      {
        field: "intro",
        type: "longtext",
        plain: true,
        label: "Descripción introductoria",
        fallback: "Una estrategia de comunicación es tan sólida como la persona que la transmite. Acompañamos a CEOs, directivos, voceros institucionales y referentes personales para que comuniquen con seguridad, claridad y coherencia en cualquier instancia pública.",
        maxChars: 500,
        resizable: true,
      },
      { field: "oratoria_label", type: "text", label: "Sub-bloque A — Label", fallback: "El entrenamiento abarca", maxChars: 50, resizable: true },
      { field: "oratoria_items", type: "longtext", plain: true, label: "Sub-bloque A — Ítems (uno por línea)", fallback: "Técnicas de oratoria y manejo del lenguaje verbal y no verbal.\nPreparación específica para entrevistas en medios (radio, TV, prensa escrita, podcast, etc.).\nComunicación efectiva en redes sociales, videos institucionales y presentaciones en vivo.\nGestión de situaciones de crisis comunicacional o Q&A de crisis para estar preparado ante preguntas incómodas.", maxChars: 700, resizable: true },
      { field: "imagen_label", type: "text", label: "Sub-bloque B — Label", fallback: "La asesoría de imagen contempla", maxChars: 50, resizable: true },
      { field: "imagen_items", type: "longtext", plain: true, label: "Sub-bloque B — Ítems (uno por línea)", fallback: "Presentación personal del vocero acorde al mensaje, la audiencia y la plataforma.\nCoherencia entre la imagen de la persona y la identidad de la empresa.\nRecomendaciones de indumentaria, estética y comunicación visual para cada contexto.", maxChars: 500, resizable: true },
    ],
  },

  /* ───────────── CTA FINAL ───────────── */
  {
    section: "cta",
    title: "CTA Final",
    legend: "Cierre de la página, centrado. El botón lleva a /contacto.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (opcional)", fallback: "", maxChars: 40, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Conversemos sobre tu proyecto", maxChars: 90, resizable: true },
      {
        field: "description",
        type: "longtext",
        label: "Bajada",
        fallback: "Contame en qué etapa está tu empresa, institución o marca personal y definamos juntos qué estrategia necesita hoy.",
        maxChars: 300,
        resizable: true,
      },
      { field: "button_text", type: "text", label: "Texto del botón", fallback: "Agendá una conversación", maxChars: 40, resizable: true },
    ],
  },
]

export function fallbacksFor(section: string): Record<string, string> {
  return fallbacksForIn(SERVICIOS_SECTIONS, section)
}
export function fallbackOf(section: string, field: string): string {
  return fallbackOfIn(SERVICIOS_SECTIONS, section, field)
}
