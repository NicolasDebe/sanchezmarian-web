/**
 * Esquema de contenido editable del HOME.
 *
 * Fuente ÚNICA de verdad para:
 *  - los fallbacks que usa el sitio público (app/page.tsx + getContentBatch)
 *  - el seed inicial a Supabase (scripts/seed-content.ts)
 *  - el editor del admin (app/admin/edit/home)
 *
 * Los fallbacks son EXACTAMENTE los textos que vivían hardcodeados en los
 * componentes. No inventar: si Supabase no responde, el sitio se ve idéntico.
 *
 * Este módulo es data pura (sin imports de servidor) para poder usarse tanto
 * en Server Components como en Client Components.
 */

import type { FieldType, FieldDef, SectionDef } from "@/lib/content-schema"
import { fallbacksForIn, fallbackOfIn } from "@/lib/content-schema"
import { SITE_EMAIL, WHATSAPP_HREF } from "@/lib/constants"

export type { FieldType, FieldDef, SectionDef }

export const HOME_SECTIONS: SectionDef[] = [
  {
    section: "hero",
    title: "Hero",
    fields: [
      {
        field: "eyebrow",
        type: "text",
        label: "Eyebrow (línea superior)",
        fallback: "",
        maxChars: 120,
        help: "Línea descriptiva sobre el título. Opcional: si la dejás vacía no se muestra.",
        resizable: true,
      },
      {
        field: "h1",
        type: "text",
        label: "Título principal (H1)",
        fallback: "Estrategia de comunicación para empresas, sus líderes e instituciones.",
        maxChars: 90,
        help: "Título grande del hero. Una sola frase; en celular va sobre la foto.",
        resizable: true,
      },
      {
        field: "subtitle",
        type: "longtext",
        label: "Subtítulo / descripción",
        fallback:
          "<p>Soy <strong>Marian Sánchez</strong>, licenciada en Comunicación Social y consultora en comunicación estratégica. Ayudo a empresas, directivos, instituciones y marcas personales a ordenar su mensaje, ganar presencia en medios y construir vínculos sólidos con sus públicos.</p>",
        maxChars: 1500,
        help: "Texto editorial al lado de la foto. Podés escribir varios párrafos. Tu texto se ve bien hasta unas 6-8 líneas en escritorio.",
        resizable: true,
      },
      {
        field: "location_tag",
        type: "text",
        label: "Pill de ubicación (sobre el título)",
        fallback: "Mendoza, Argentina · Alcance regional, nacional e internacional",
        maxChars: 80,
        resizable: true,
      },
      {
        field: "cta_primary_label",
        type: "text",
        label: "Botón principal — texto",
        fallback: "Conversemos",
        maxChars: 30,
        resizable: true,
      },
      {
        field: "cta_primary_link",
        type: "text",
        label: "Botón principal — destino (link)",
        fallback: "/#contacto",
        maxChars: 200,
      },
      {
        field: "cta_secondary_label",
        type: "text",
        label: "Botón secundario — texto",
        fallback: "Mis valores",
        maxChars: 30,
        resizable: true,
      },
      {
        field: "cta_secondary_link",
        type: "text",
        label: "Botón secundario — destino (link)",
        fallback: "/mis-valores",
        maxChars: 200,
      },
    ],
  },
  {
    section: "servicios",
    title: "Servicios (vidriera del home)",
    legend:
      "Los cuatro servicios de la vidriera se editan desde la página «Servicios»: el home los espeja, así nunca quedan textos distintos en un lado y en el otro. Acá solo se edita el botón del pie, que lleva a esa página.",
    fields: [
      // Los campos featured_* y s2_*…s4_* vivían acá pero NO se renderizaban en
      // ningún lado: el home lee servicio_01…04 de page="servicios" (ver
      // app/(site)/page.tsx). Eran campos huérfanos — Marian los editaba y no
      // pasaba nada. Se eliminan; la fuente única es el esquema de servicios.
      {
        field: "cta_label",
        type: "text",
        label: "Botón del pie — texto",
        fallback: "Ver servicios en detalle",
        maxChars: 50,
        resizable: true,
      },
    ],
  },
  {
    section: "contact",
    title: "Contacto — canales",
    legend:
      "Las filas de canales del cierre «Conversemos» (WhatsApp, email y formulario). Solo el canal y el identificador, sin descripciones ni tiempos de respuesta. La fila «Formulario» se ve solo en celular, donde el formulario queda debajo.",
    fields: [
      { field: "whatsapp_label", type: "text", label: "WhatsApp — canal", fallback: "WhatsApp", maxChars: 60, resizable: true },
      { field: "whatsapp_value", type: "text", label: "WhatsApp — número", fallback: "+54 261 543 3882", maxChars: 60, resizable: true },
      { field: "whatsapp_link", type: "text", label: "WhatsApp — link", fallback: WHATSAPP_HREF, maxChars: 300 },
      { field: "whatsapp_cta", type: "text", label: "WhatsApp — texto del link", fallback: "Abrir conversación", maxChars: 60, resizable: true },
      { field: "email_label", type: "text", label: "Email — canal", fallback: "Email", maxChars: 60, resizable: true },
      { field: "email_value", type: "text", label: "Email — dirección", fallback: SITE_EMAIL, maxChars: 300, resizable: true },
      { field: "email_cta", type: "text", label: "Email — texto del link", fallback: "Enviar email", maxChars: 60, resizable: true },
      { field: "form_label", type: "text", label: "Formulario — canal", fallback: "Formulario", maxChars: 60, resizable: true },
      { field: "form_value", type: "text", label: "Formulario — identificador", fallback: "Más abajo", maxChars: 60, resizable: true },
      { field: "form_cta", type: "text", label: "Formulario — texto del link", fallback: "Ir al formulario", maxChars: 60, resizable: true },
    ],
  },
  {
    section: "stats",
    title: "Indicadores de trayectoria",
    fields: [
      { field: "stat_1_number", type: "text", label: "Indicador 1 — Destacado", fallback: "+10 años", maxChars: 30, help: "Parte grande. Ej: +10 años, 1 + 4.", resizable: true },
      { field: "stat_1_label", type: "text", label: "Indicador 1 — Detalle", fallback: "de trayectoria en medios y consultoría", maxChars: 60, help: "Texto bajo el destacado.", resizable: true },
      { field: "stat_2_number", type: "text", label: "Indicador 2 — Destacado", fallback: "+660 coberturas", maxChars: 30, help: "Parte grande. Ej: +10 años, 1 + 4.", resizable: true },
      { field: "stat_2_label", type: "text", label: "Indicador 2 — Detalle", fallback: "verificadas en 118 medios", maxChars: 60, help: "Texto bajo el destacado.", resizable: true },
      { field: "stat_3_number", type: "text", label: "Indicador 3 — Destacado", fallback: "1 + 4", maxChars: 30, help: "Parte grande. Ej: +10 años, 1 + 4.", resizable: true },
      { field: "stat_3_label", type: "text", label: "Indicador 3 — Detalle", fallback: "dirección integral y 4 líneas de trabajo", maxChars: 60, help: "Texto bajo el destacado.", resizable: true },
      { field: "stat_4_number", type: "text", label: "Indicador 4 — Destacado", fallback: "Acompañamiento a medida", maxChars: 30, help: "Parte grande. Ej: +10 años, 1 + 4.", resizable: true },
      { field: "stat_4_label", type: "text", label: "Indicador 4 — Detalle", fallback: "para empresas, líderes e instituciones", maxChars: 60, help: "Texto bajo el destacado.", resizable: true },
    ],
  },
  {
    section: "enfoque",
    title: "Enfoque estratégico",
    legend: "Bloque conceptual debajo de los indicadores: titular y remate a la izquierda, párrafos a la derecha.",
    fields: [
      {
        field: "title",
        type: "text",
        label: "Titular",
        fallback: "Una empresa u organización tiene mucho más para comunicar que sus productos o servicios.",
        maxChars: 140,
        help: "Una sola oración.",
        resizable: true,
      },
      {
        field: "body",
        type: "longtext",
        label: "Párrafos",
        fallback:
          "<p>Tiene historias, proyectos, conocimientos, líderes y oportunidades que merecen llegar a sus públicos.</p><p>Mi trabajo comienza por escuchar, comprender los objetivos de cada empresa o institución y detectar aquello que puede convertirse en un mensaje relevante. A partir de ahí, diseño estrategias a medida que articulan prensa, relaciones públicas, contenidos, eventos y posicionamiento de sus referentes bajo una misma dirección.</p><p>Porque no todas las organizaciones necesitan lo mismo, ni todas las oportunidades pasan por los medios. La clave está en elegir el mensaje, el canal y el momento oportunos dentro de una estrategia coherente.</p><p>Comunicar no es solamente hacerse visible: es construir vínculos, generar oportunidades y fortalecer la reputación.</p>",
        maxChars: 1500,
        resizable: true,
      },
      { field: "closing", type: "text", label: "Remate (en cursiva)", fallback: "Comunicar es conectar.", maxChars: 60, resizable: true },
    ],
  },
  {
    section: "metodo",
    title: "Método",
    legend:
      "Título del método — la parte destacada se muestra en cursiva bordó automáticamente.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Cómo trabajamos", maxChars: 40, resizable: true },
      {
        field: "title_pre",
        type: "text",
        label: "Título — parte normal",
        fallback: "Saber qué decir, a quién y cuándo,",
        maxChars: 60,
        help: "El tamaño y la fuente que elijas acá se aplican al título completo.",
        resizable: true,
      },
      { field: "title_accent", type: "text", label: "Título — texto destacado (cursiva bordó)", fallback: "con criterio y seguimiento.", maxChars: 60 },
      { field: "step_1_title", type: "text", label: "Paso 1 — Título", fallback: "Definición del mensaje", maxChars: 50, resizable: true },
      { field: "step_1_desc", type: "text", label: "Paso 1 — Descripción", fallback: "Precisamos qué queremos comunicar, por qué importa y a qué públicos dirigirnos.", maxChars: 160, resizable: true },
      { field: "step_2_title", type: "text", label: "Paso 2 — Título", fallback: "Diseño y mentoreo de la estrategia", maxChars: 50, resizable: true },
      { field: "step_2_desc", type: "text", label: "Paso 2 — Descripción", fallback: "Armamos un plan de comunicación personalizado y realista para tu empresa, institución o marca personal.", maxChars: 160, resizable: true },
      { field: "step_3_title", type: "text", label: "Paso 3 — Título", fallback: "Gestión y relacionamiento", maxChars: 50, resizable: true },
      { field: "step_3_desc", type: "text", label: "Paso 3 — Descripción", fallback: "Coordino y ejecuto las acciones de prensa, relaciones públicas y contenidos junto a mi red de trabajo.", maxChars: 160, resizable: true },
      { field: "step_4_title", type: "text", label: "Paso 4 — Título", fallback: "Monitoreo", maxChars: 50, resizable: true },
      { field: "step_4_desc", type: "text", label: "Paso 4 — Descripción", fallback: "Acompaño y superviso la circulación del mensaje y las interacciones de cada acción.", maxChars: 160, resizable: true },
      { field: "step_5_title", type: "text", label: "Paso 5 — Título", fallback: "Análisis de impacto", maxChars: 50, resizable: true },
      { field: "step_5_desc", type: "text", label: "Paso 5 — Descripción", fallback: "Evaluamos resultados y aprendizajes concretos para sostener y proyectar el crecimiento.", maxChars: 160, resizable: true },
    ],
  },
  {
    section: "clientes",
    title: "Marcas que confían (logos)",
    legend: "Encabezado de la franja de logos. La parte destacada del título va en cursiva bordó.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Marcas", maxChars: 30, resizable: true },
      { field: "title_pre", type: "text", label: "Título — parte normal", fallback: "Marcas que", maxChars: 40, resizable: true, help: "El tamaño y la fuente que elijas acá se aplican al título completo." },
      { field: "title_accent", type: "text", label: "Título — texto destacado (cursiva bordó)", fallback: "confían", maxChars: 40 },
      { field: "description", type: "text", label: "Bajada", fallback: "Empresas, instituciones y proyectos acompañados con más de 660 coberturas verificadas en medios provinciales, nacionales e internacionales.", maxChars: 200, resizable: true },
    ],
  },
  {
    section: "bio",
    title: "Bio",
    legend:
      "Título — la parte destacada (segunda línea) se muestra en cursiva bordó automáticamente.",
    fields: [
      { field: "badge", type: "text", label: "Badge sobre la foto", fallback: "Más de una década en comunicación", maxChars: 50, resizable: true },
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Sobre mí", maxChars: 30, resizable: true },
      {
        field: "title_pre",
        type: "text",
        label: "Título — parte normal",
        fallback: "Marian Sánchez",
        maxChars: 80,
        help: "El tamaño y la fuente que elijas acá se aplican al título completo.",
        resizable: true,
      },
      { field: "title_accent", type: "text", label: "Título — texto destacado (cursiva bordó)", fallback: "Comunicación estratégica", maxChars: 80 },
      {
        field: "paragraph_1",
        type: "longtext",
        label: "Párrafo 1",
        fallback:
          "<p>Soy <strong>Marian Sánchez</strong>, licenciada en Comunicación Social, y hace más de diez años trabajo en Mendoza acercando empresas, líderes, instituciones y medios de comunicación. Me importa construir vínculos reales, cuidar la palabra y acompañar cada proyecto con criterio y cercanía.</p>",
        maxChars: 1000,
        resizable: true,
      },
      {
        field: "paragraph_2",
        type: "longtext",
        label: "Párrafo 2 (opcional)",
        fallback: "",
        maxChars: 1000,
        resizable: true,
      },
      {
        field: "paragraph_3",
        type: "longtext",
        label: "Párrafo 3 (opcional)",
        fallback: "",
        maxChars: 1000,
        resizable: true,
      },
      { field: "tag_1", type: "text", label: "Tag 1", fallback: "Comunicación estratégica", maxChars: 40, resizable: true },
      { field: "tag_2", type: "text", label: "Tag 2", fallback: "Prensa y medios", maxChars: 40, resizable: true },
      { field: "tag_3", type: "text", label: "Tag 3", fallback: "Relaciones Públicas", maxChars: 40, resizable: true },
      { field: "tag_4", type: "text", label: "Tag 4", fallback: "Mendoza, Argentina", maxChars: 40, resizable: true },
      { field: "link_text", type: "text", label: "Texto del link", fallback: "Conocé mis valores", maxChars: 50, resizable: true },
    ],
  },
  {
    section: "cta_final",
    title: "Cierre «Conversemos»",
    legend: "Un solo llamado a contacto: título y texto a la izquierda, sobre los canales; el formulario va al lado.",
    fields: [
      { field: "heading", type: "text", label: "Título", fallback: "Conversemos", maxChars: 40, resizable: true },
      {
        field: "description",
        type: "longtext",
        label: "Descripción",
        fallback:
          "Si querés ordenar la comunicación de tu empresa, institución o marca personal, escribime y vemos qué necesitás hoy.",
        maxChars: 400,
        resizable: true,
      },
      // El email se muestra una sola vez, en la fila de canales (contact.email_value).
      { field: "location", type: "text", label: "Ubicación", fallback: "Mendoza, Argentina", maxChars: 60, resizable: true },
      { field: "form_button", type: "text", label: "Texto del botón del formulario", fallback: "Escribime", maxChars: 30, resizable: true },
    ],
  },
]

/** Devuelve el record { field: fallback } de una sección. */
export function fallbacksFor(section: string): Record<string, string> {
  return fallbacksForIn(HOME_SECTIONS, section)
}

/** Devuelve el fallback de un campo puntual. */
export function fallbackOf(section: string, field: string): string {
  return fallbackOfIn(HOME_SECTIONS, section, field)
}
