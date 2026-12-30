/**
 * Textos editables de /negocios-que-conectan (las notas se cargan desde /admin/blog).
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
        fallback: "Negocios que conectan",
        maxChars: 40,
        help: "Es el título grande de la página. El texto del menú se cambia aparte, en «Menú y footer».",
        resizable: true,
      },
      {
        field: "description",
        type: "longtext",
        label: "Bajada",
        fallback: "Mi mirada sobre comunicación, con ideas prácticas para que tu negocio se haga conocer, gane confianza y crezca.",
        maxChars: 300,
        resizable: true,
      },
      {
        field: "intro",
        type: "longtext",
        label: "Presentación",
        fallback: "<p>Un buen negocio puede pasar desapercibido si nadie entiende qué hace ni por qué importa. En este espacio comparto lo que aprendí en más de diez años de trabajo con medios, empresas e instituciones: qué comunicar, cuándo hacerlo y qué camino elegir en cada caso. A veces es una nota de prensa. Otras, un evento, un cambio en las redes o una buena conversación.</p>",
        maxChars: 700,
        help: "El párrafo que presenta el espacio, debajo de la bajada. Opcional: si lo dejás vacío no se muestra.",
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
