/**
 * Esquema de contenido editable de /sala-de-prensa (textos de la página; las campañas
 * en sí se cargan desde el CRUD de /admin/campanas).
 * Fuente única de verdad: sitio público (fallback) y editor admin.
 */
import type { SectionDef } from "@/lib/content-schema"

export const CAMPANAS_PAGE = "campanas"

export const CAMPANAS_SECTIONS: SectionDef[] = [
  {
    section: "hero",
    title: "Encabezado",
    legend: "La segunda línea del título (destacada) se muestra en cursiva bordó automáticamente.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (línea superior)", fallback: "", maxChars: 30, help: "Opcional: si la dejás vacía no se muestra.", resizable: true },
      {
        field: "h1_pre",
        type: "text",
        label: "Título — primera línea",
        fallback: "Sala de prensa,",
        maxChars: 50,
        help: "El tamaño y la fuente que elijas acá se aplican a las dos líneas del título.",
        resizable: true,
      },
      { field: "h1_accent", type: "text", label: "Título — segunda línea (destacada, cursiva)", fallback: "estrategias en acción.", maxChars: 50 },
      {
        field: "description",
        type: "longtext",
        label: "Bajada",
        fallback: "Comunicados, lanzamientos y convocatorias de las marcas e instituciones que acompaño. Si sos periodista, acá encontrás material y voceros.",
        maxChars: 400,
        resizable: true,
      },
    ],
  },
  {
    section: "stats",
    title: "Cifras (franja bordó)",
    legend:
      "Cuatro datos que se escriben a mano: no se calculan solos a partir de las campañas cargadas. Cada uno tiene una parte grande y un texto chico debajo.",
    fields: [
      { field: "stat_1_number", type: "text", label: "Dato 1 — Parte grande", fallback: "+30", maxChars: 14 },
      { field: "stat_1_label", type: "text", label: "Dato 1 — Texto debajo", fallback: "acciones y comunicados", maxChars: 40 },
      { field: "stat_2_number", type: "text", label: "Dato 2 — Parte grande", fallback: "10", maxChars: 14 },
      { field: "stat_2_label", type: "text", label: "Dato 2 — Texto debajo", fallback: "empresas e instituciones", maxChars: 40 },
      { field: "stat_3_number", type: "text", label: "Dato 3 — Parte grande", fallback: "+15", maxChars: 14 },
      { field: "stat_3_label", type: "text", label: "Dato 3 — Texto debajo", fallback: "medios articulados", maxChars: 40 },
      { field: "stat_4_number", type: "text", label: "Dato 4 — Parte grande", fallback: "Actualización", maxChars: 14 },
      { field: "stat_4_label", type: "text", label: "Dato 4 — Texto debajo", fallback: "mensual", maxChars: 40 },
    ],
  },
  {
    section: "cierre",
    title: "Cierre (dos llamados)",
    legend:
      "El primer botón lleva al formulario de suscripción que está más abajo en la misma página; el segundo, a la sección de contacto.",
    fields: [
      {
        field: "title",
        type: "text",
        label: "Título",
        fallback: "¿Sos periodista o querés difundir una novedad de tu empresa o institución?",
        maxChars: 100,
        resizable: true,
      },
      { field: "medios_title", type: "text", label: "Medios — Título", fallback: "Para medios y productores:", maxChars: 50, resizable: true },
      {
        field: "medios_desc",
        type: "longtext",
        label: "Medios — Texto",
        fallback: "Sumate a nuestra lista de difusión para recibir gacetillas, invitaciones a cobertura y agenda de voceros.",
        maxChars: 220,
        resizable: true,
      },
      { field: "medios_button", type: "text", label: "Medios — Botón", fallback: "Sumarme a la lista", maxChars: 30 },
      { field: "empresas_title", type: "text", label: "Empresas — Título", fallback: "Para empresas, líderes e instituciones:", maxChars: 50, resizable: true },
      {
        field: "empresas_desc",
        type: "longtext",
        label: "Empresas — Texto",
        fallback: "Si tenés un lanzamiento o novedad para comunicar con criterio periodístico, conversemos.",
        maxChars: 220,
        resizable: true,
      },
      { field: "empresas_button", type: "text", label: "Empresas — Botón", fallback: "Conversemos", maxChars: 30 },
    ],
  },
]
