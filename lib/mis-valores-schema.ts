/**
 * Esquema de contenido editable de /detras-de-la-estrategia.
 * Fuente única de verdad: sitio público (fallback), seed y editor admin.
 */
import type { SectionDef } from "@/lib/content-schema"
import { fallbacksForIn, fallbackOfIn } from "@/lib/content-schema"

export const MIS_VALORES_SECTIONS: SectionDef[] = [
  {
    section: "hero",
    title: "Hero",
    legend:
      "El título tiene dos líneas: la segunda (destacada) se muestra grande y en cursiva automáticamente.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (línea superior)", fallback: "", maxChars: 30, help: "Opcional: si la dejás vacía no se muestra.", resizable: true },
      {
        field: "h1_pre",
        type: "text",
        label: "Título — primera línea",
        fallback: "Detrás de la estrategia,",
        maxChars: 80,
        help: "El tamaño y la fuente que elijas acá se aplican a las dos líneas del título.",
        resizable: true,
      },
      { field: "h1_accent", type: "text", label: "Título — segunda línea (destacada, cursiva)", fallback: "mi historia.", maxChars: 60 },
      {
        field: "description",
        type: "longtext",
        label: "Bajada",
        fallback: "Casi siempre estoy detrás de escena. Acá te cuento quién soy y cómo trabajo.",
        maxChars: 160,
        help: "Una o dos frases cortas: va sobre la foto, debajo del título.",
        resizable: true,
      },
    ],
  },
  {
    section: "bio",
    title: "Bio (historia)",
    legend:
      "En el primer párrafo, la frase final destacada se muestra en cursiva bordó automáticamente.",
    fields: [
      {
        field: "paragraph_1_pre",
        type: "longtext",
        // Parte del patrón pre/accent: fluye inline con el acento, no puede ser HTML.
        plain: true,
        label: "Párrafo 1 — parte normal",
        fallback: "Mi camino en la comunicación comenzó hace más de una década, impulsado por una certeza que guía todo mi trabajo:",
        maxChars: 400,
        resizable: true,
      },
      {
        field: "paragraph_1_accent",
        type: "text",
        label: "Párrafo 1 — frase destacada (cursiva bordó)",
        fallback: "comunicar es conectar.",
        maxChars: 80,
      },
      {
        field: "paragraph_2",
        type: "longtext",
        label: "Párrafo 2",
        fallback: "Me formé en la universidad, pero mi verdadero oficio se moldeó en las redacciones y en los medios de comunicación. Esas “horas de calle” me dieron las herramientas esenciales para entender el ritmo de las noticias y aprender qué busca realmente un periodista. También dediqué gran parte de mi recorrido a la comunicación corporativa e institucional, donde descubrí la complejidad de construir y cuidar la reputación de empresas, marcas y organismos públicos y privados.",
        maxChars: 800,
        resizable: true,
      },
      {
        field: "paragraph_3",
        type: "longtext",
        label: "Párrafo 3",
        fallback: "Con el tiempo entendí que para ofrecer un servicio de excelencia no podía trabajar aislada. Por eso, hoy lidero mi consultora tejiendo alianzas estratégicas con colegas de confianza, lo que me permite brindar soluciones integrales y multiplataforma para que cada mensaje encuentre el soporte adecuado.",
        maxChars: 800,
        resizable: true,
      },
      { field: "signature", type: "text", label: "Firma", fallback: "— Marian Sánchez", maxChars: 50, resizable: true },
    ],
  },
  {
    section: "pilares",
    title: "Pilares",
    legend:
      "En el título, la parte destacada se muestra en cursiva bordó automáticamente.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Mis valores", maxChars: 30, resizable: true },
      {
        field: "title_pre",
        type: "text",
        label: "Título — parte normal",
        fallback: "Los pilares que",
        maxChars: 60,
        help: "El tamaño y la fuente que elijas acá se aplican al título completo.",
        resizable: true,
      },
      { field: "title_accent", type: "text", label: "Título — texto destacado (cursiva bordó)", fallback: "guían mi trabajo.", maxChars: 60 },
      { field: "intro", type: "longtext", label: "Texto introductorio", fallback: "Esta trayectoria es la que hoy me permite dar vida a mis valores en cada consultoría:", maxChars: 300, resizable: true },
      { field: "pilar_1_title", type: "text", label: "Pilar 1 — Título", fallback: "Inteligencia y oficio", maxChars: 60, resizable: true },
      { field: "pilar_1_desc", type: "longtext", label: "Pilar 1 — Descripción", fallback: "Combino la formación académica con la experiencia real en el terreno y la actualización constante para tomar decisiones estratégicas con criterio editorial.", maxChars: 400, resizable: true },
      { field: "pilar_2_title", type: "text", label: "Pilar 2 — Título", fallback: "Integridad", maxChars: 60, resizable: true },
      { field: "pilar_2_desc", type: "longtext", label: "Pilar 2 — Descripción", fallback: "Construyo puentes honestos y transparentes. Prefiero cuidar la confianza a largo plazo con un periodista antes que forzar una noticia sin valor real.", maxChars: 400, resizable: true },
      { field: "pilar_3_title", type: "text", label: "Pilar 3 — Título", fallback: "Libertad", maxChars: 60, resizable: true },
      { field: "pilar_3_desc", type: "longtext", label: "Pilar 3 — Descripción", fallback: "Mi trabajo se organiza por objetivos, no por horarios rígidos. Esa independencia me da libertad de criterio para asesorarte con franqueza y decirte siempre lo que tu empresa o marca necesita escuchar.", maxChars: 400, resizable: true },
      { field: "pilar_4_title", type: "text", label: "Pilar 4 — Título", fallback: "Responsabilidad y compromiso", maxChars: 60, resizable: true },
      { field: "pilar_4_desc", type: "longtext", label: "Pilar 4 — Descripción", fallback: "No trabajo como una proveedora externa más; me involucro en cada proyecto como una aliada estratégica para cuidar los detalles y acompañar las decisiones.", maxChars: 400, resizable: true },
      { field: "pilar_5_title", type: "text", label: "Pilar 5 — Título", fallback: "Pasión", maxChars: 60, resizable: true },
      { field: "pilar_5_desc", type: "longtext", label: "Pilar 5 — Descripción", fallback: "Disfruto profundamente el oficio de comunicar y me motiva ayudar a que el propósito de empresas, líderes e instituciones llegue con claridad a quienes tienen que escucharlo.", maxChars: 400, resizable: true },
    ],
  },
  {
    section: "cierre",
    title: "Cierre",
    fields: [
      {
        field: "paragraph",
        type: "longtext",
        label: "Párrafo de cierre",
        fallback: "<p>Creo en abrir caminos para que las empresas, instituciones y líderes con algo valioso para aportar encuentren su lugar en la conversación pública. Cada organización y cada referente tiene una voz propia y el derecho a ser escuchado desde su identidad real.</p><p>Mi trabajo no consiste en moldear a nadie bajo fórmulas rígidas, sino en reconocer su valor auténtico, aportar herramientas estratégicas y tender los puentes necesarios para que su mensaje resuene con fuerza, criterio y claridad.</p>",
        maxChars: 800,
        resizable: true,
      },
      { field: "button_text", type: "text", label: "Texto del botón", fallback: "¿Trabajamos juntos? Conversemos", maxChars: 40, resizable: true },
    ],
  },
]

export function fallbacksFor(section: string): Record<string, string> {
  return fallbacksForIn(MIS_VALORES_SECTIONS, section)
}
export function fallbackOf(section: string, field: string): string {
  return fallbackOfIn(MIS_VALORES_SECTIONS, section, field)
}
