/**
 * Textos editables de /blog (las notas se cargan desde /admin/blog).
 *
 * El nombre del blog es un solo campo (hero/title): si Marian le pone un nombre
 * editorial propio, se cambia ahí sin tocar la dirección ni el código.
 */
import type { SectionDef } from "@/lib/content-schema"

export const BLOG_PAGE = "blog"

export const BLOG_SECTIONS: SectionDef[] = [
  {
    section: "hero",
    title: "Encabezado",
    fields: [
      {
        field: "title",
        type: "text",
        label: "Nombre del blog",
        fallback: "Blog",
        maxChars: 40,
        help: "Es el título grande de la página. El texto del menú se cambia aparte, en «Menú y footer».",
        resizable: true,
      },
      {
        field: "description",
        type: "longtext",
        label: "Bajada",
        fallback: "Artículos y análisis sobre comunicación estratégica, prensa, vocería ejecutiva y reputación para empresas, líderes e instituciones.",
        maxChars: 300,
        resizable: true,
      },
    ],
  },
  {
    section: "empty",
    title: "Mientras no haya artículos",
    legend: "Solo se ve mientras no haya ningún artículo publicado.",
    fields: [
      { field: "title", type: "text", label: "Título", fallback: "Próximamente", maxChars: 60 },
      {
        field: "body",
        type: "longtext",
        plain: true,
        label: "Texto",
        fallback: "Estamos preparando los primeros artículos. Sumate más abajo y te avisamos cuando salgan.",
        maxChars: 220,
      },
    ],
  },
]
