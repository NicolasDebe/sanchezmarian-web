/**
 * Esquema de contenido editable de /casos-de-exito.
 *
 * Textos del hero, las métricas, las fichas de «Estrategia en acción» y el
 * encabezado del archivo. Los clientes y sus coberturas viven en las tablas
 * `clients` + `clippings` (admin/clippings).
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
      { field: "eyebrow", type: "text", label: "Eyebrow (línea superior)", fallback: "Casos de éxito", maxChars: 30, resizable: true },
      {
        field: "h1_pre",
        type: "text",
        label: "Título — primera línea",
        fallback: "El impacto de una buena estrategia",
        maxChars: 80,
        // El control de apariencia de este campo gobierna el H1 COMPLETO
        // (primera línea + destacada): las dos son un solo título en pantalla.
        help: "El tamaño y la fuente que elijas acá se aplican a las dos líneas del título.",
        resizable: true,
      },
      { field: "h1_accent", type: "text", label: "Título — segunda línea (destacada, cursiva)", fallback: "se mide en presencia real.", maxChars: 80 },
      {
        field: "description",
        type: "longtext",
        label: "Descripción",
        fallback: "Cómo acompañamos a empresas, instituciones y referentes a ordenar su mensaje, instalar agenda y construir reputación verificable en medios locales, nacionales e internacionales.",
        maxChars: 400,
        resizable: true,
      },
    ],
  },
  {
    section: "stats",
    title: "Stats (estadísticas)",
    fields: [
      { field: "stat_1_number", type: "text", label: "Estadística 1 — Número", fallback: "666", maxChars: 8, resizable: true },
      { field: "stat_1_label", type: "text", label: "Estadística 1 — Label", fallback: "coberturas verificadas", maxChars: 36, resizable: true },
      { field: "stat_2_number", type: "text", label: "Estadística 2 — Número", fallback: "118", maxChars: 8, resizable: true },
      { field: "stat_2_label", type: "text", label: "Estadística 2 — Label", fallback: "medios distintos", maxChars: 36, resizable: true },
      { field: "stat_3_number", type: "text", label: "Estadística 3 — Número", fallback: "5", maxChars: 8, resizable: true },
      { field: "stat_3_label", type: "text", label: "Estadística 3 — Label", fallback: "formatos cubiertos", maxChars: 36, resizable: true },
      { field: "stat_4_number", type: "text", label: "Estadística 4 — Número", fallback: "+12", maxChars: 8, resizable: true },
      { field: "stat_4_label", type: "text", label: "Estadística 4 — Label", fallback: "empresas, instituciones y referentes acompañados", maxChars: 60, resizable: true },
    ],
  },
  {
    section: "estrategia",
    title: "Estrategia en acción (3 casos)",
    legend: "Tres fichas Desafío / Estrategia / Impacto, arriba del archivo de coberturas.",
    fields: [
      { field: "eyebrow", type: "text", label: "Eyebrow", fallback: "Estrategia en acción", maxChars: 40, resizable: true },
      { field: "title", type: "text", label: "Título", fallback: "Experiencias representativas", maxChars: 60, resizable: true },
      { field: "caso_1_name", type: "text", label: "Caso 01 — Nombre", fallback: "Grupo Presidente (y unidades de negocio)", maxChars: 60, resizable: true, help: "Si coincide con un cliente conocido, se muestra su logo." },
      { field: "caso_1_desafio", type: "longtext", label: "Caso 01 — Desafío", fallback: "Comunicar de forma articulada hitos corporativos, desarrollos urbanísticos (Oasis, Palmares Valley), encuentros de networking y nuevas unidades como Avanim.", maxChars: 300, resizable: true },
      { field: "caso_1_estrategia", type: "longtext", label: "Caso 01 — Estrategia", fallback: "Dirección integral de prensa, gestión de voceros ejecutivos y cobertura estratégica de lanzamientos y eventos empresariales.", maxChars: 300, resizable: true },
      { field: "caso_1_impacto", type: "longtext", label: "Caso 01 — Impacto", fallback: "Presencia continua en medios de negocios y masivos de Mendoza y la región, consolidando su posicionamiento corporativo.", maxChars: 300, resizable: true },
      { field: "caso_2_name", type: "text", label: "Caso 02 — Nombre", fallback: "Bolsa de Comercio de Mendoza", maxChars: 60, resizable: true, help: "Si coincide con un cliente conocido, se muestra su logo." },
      { field: "caso_2_desafio", type: "longtext", label: "Caso 02 — Desafío", fallback: "Posicionar a la institución como un actor clave en la agenda financiera, minera y exportadora de la región.", maxChars: 300, resizable: true },
      { field: "caso_2_estrategia", type: "longtext", label: "Caso 02 — Estrategia", fallback: "Articulación continua con medios económicos, mineros y generalistas, instalación de voceros y cobertura de foros internacionales.", maxChars: 300, resizable: true },
      { field: "caso_2_impacto", type: "longtext", label: "Caso 02 — Impacto", fallback: "<p>Presencia sostenida en medios provinciales, regionales y nacionales (<em>El Cronista, Ámbito, Los Andes, Diario Río Negro</em>).</p>", maxChars: 300, resizable: true },
      { field: "caso_3_name", type: "text", label: "Caso 03 — Nombre", fallback: "Colegio Notarial de Mendoza", maxChars: 60, resizable: true, help: "Si coincide con un cliente conocido, se muestra su logo." },
      { field: "caso_3_desafio", type: "longtext", label: "Caso 03 — Desafío", fallback: "Comunicar novedades normativas y jornadas comunitarias con claridad y cercanía para la ciudadanía.", maxChars: 300, resizable: true },
      { field: "caso_3_estrategia", type: "longtext", label: "Caso 03 — Estrategia", fallback: "Traducción del lenguaje técnico-jurídico a mensajes de utilidad pública y vocería institucional.", maxChars: 300, resizable: true },
      { field: "caso_3_impacto", type: "longtext", label: "Caso 03 — Impacto", fallback: "Amplia cobertura en medios líderes de Mendoza.", maxChars: 300, resizable: true },
    ],
  },
  {
    section: "archivo",
    title: "Archivo de coberturas (encabezado)",
    legend: "Encabezado del listado por cliente. Todos los clientes arrancan cerrados.",
    fields: [
      { field: "title", type: "text", label: "Título", fallback: "Archivo verificable de coberturas", maxChars: 60, resizable: true },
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
