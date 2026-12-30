/**
 * Esquema de contenido editable de /en-los-medios.
 *
 * Textos del hero, las cifras y los títulos de «Lo más reciente» y del archivo.
 * Los clientes y sus coberturas viven en las tablas `clients` + `clippings`
 * (admin/clippings); qué clientes entran en «Lo más reciente», en lib/recientes.ts.
 */
import type { SectionDef } from "@/lib/content-schema"
import { fallbacksForIn, fallbackOfIn } from "@/lib/content-schema"

export const CASOS_SECTIONS: SectionDef[] = [
  {
    section: "hero",
    title: "Hero",
    legend:
      "La segunda línea del título (destacada) se muestra en cursiva bordó automáticamente.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow (línea superior)", fallback: "", maxChars: 30, help: "Opcional: si la dejás vacía no se muestra.", resizable: true },
      {
        field: "h1_pre",
        type: "text",
        label: "Título — primera línea",
        fallback: "En los medios,",
        maxChars: 80,
        // El control de apariencia de este campo gobierna el H1 COMPLETO
        // (primera línea + destacada): las dos son un solo título en pantalla.
        help: "El tamaño y la fuente que elijas acá se aplican a las dos líneas del título.",
        resizable: true,
      },
      { field: "h1_accent", type: "text", label: "Título — segunda línea (destacada, cursiva)", fallback: "presencia real.", maxChars: 80 },
      {
        field: "description",
        type: "longtext",
        label: "Descripción",
        fallback: "Lo último que se publicó sobre las marcas e instituciones que acompaño.",
        maxChars: 400,
        resizable: true,
      },
    ],
  },
  {
    section: "stats",
    title: "Cifras",
    legend: "Tres datos que se escriben a mano. Cada uno tiene una parte grande (un número o una palabra) y un texto chico debajo.",
    fields: [
      { field: "stat_1_number", type: "text", label: "Dato 1 — Parte grande", fallback: "+600", maxChars: 16, help: "Un número (+600) o una sola palabra.", resizable: true },
      { field: "stat_1_label", type: "text", label: "Dato 1 — Texto debajo", fallback: "coberturas", maxChars: 36, help: "Opcional.", resizable: true },
      { field: "stat_2_number", type: "text", label: "Dato 2 — Parte grande", fallback: "+110", maxChars: 16, help: "Un número (+110) o una sola palabra.", resizable: true },
      { field: "stat_2_label", type: "text", label: "Dato 2 — Texto debajo", fallback: "medios", maxChars: 36, help: "Opcional.", resizable: true },
      { field: "stat_3_number", type: "text", label: "Dato 3 — Parte grande", fallback: "Multiplataforma", maxChars: 16, help: "Un número o una sola palabra.", resizable: true },
      { field: "stat_3_label", type: "text", label: "Dato 3 — Texto debajo", fallback: "", maxChars: 36, help: "Opcional.", resizable: true },
    ],
  },
  {
    section: "recientes",
    title: "Lo más reciente",
    legend:
      "El bloque se arma solo con las últimas notas cargadas en «Clippings». Ahí mismo se activa o desactiva cada cliente.",
    fields: [
      { field: "title", type: "text", label: "Título", fallback: "Lo más reciente", maxChars: 60, resizable: true },
    ],
  },
  {
    section: "archivo",
    title: "Archivo de coberturas (encabezado)",
    legend: "Encabezado del listado por cliente. Todos los clientes arrancan cerrados.",
    fields: [
      { field: "title", type: "text", label: "Título", fallback: "Todas las coberturas, por marca", maxChars: 60, resizable: true },
      { field: "description", type: "text", label: "Bajada", fallback: "Explorá por empresa, institución o referente el registro completo de apariciones en medios gráficos, digitales, radiales y televisivos.", maxChars: 200, resizable: true },
    ],
  },
]

export function fallbacksFor(section: string): Record<string, string> {
  return fallbacksForIn(CASOS_SECTIONS, section)
}
export function fallbackOf(section: string, field: string): string {
  return fallbackOfIn(CASOS_SECTIONS, section, field)
}
