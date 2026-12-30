/**
 * Índice del buscador global (lupa del nav).
 *
 * Arma UN array plano de documentos con todo el contenido público del sitio:
 * campañas, artículos del blog, gacetillas, reseñas y las páginas. El filtrado NO
 * pasa por acá: se hace en el browser con lib/search-match.ts, así escribir en
 * el buscador es instantáneo y no hay una request por tecla.
 *
 * REGLA CRÍTICA (igual que lib/content.ts y lib/campaigns.ts): NUNCA tira
 * excepción. Cada fuente va en su propio try/catch y cae a [] por separado, así
 * que si Supabase falla el buscador queda incompleto pero jamás rompe la página
 * ni el build de Vercel.
 *
 * QUÉ NO SE INDEXA, a propósito:
 *  - `leads` (privada), `author_email` de las reseñas y todo lo que la RLS de
 *    20260908_testimonials.sql no expone con la anon key.
 *  - las páginas `seo` y `global` de content_blocks (metadata, nav, footer):
 *    no son contenido navegable, solo ensucian los resultados.
 *  - `content_versions`, `text_sizes`, `field_fonts`, `design_settings`.
 */

import { getPublicCampaigns } from "@/lib/campaigns"
import { getPublishedPosts } from "@/lib/blog"
import { categoryLabel, formatPostDate } from "@/lib/types/blog"
import { getClientsWithClippings, clippingYear } from "@/lib/clippings"
import { getPublishedTestimonials } from "@/lib/testimonials"
import { findClient } from "@/lib/client-logos"
import { htmlToPlainText } from "@/lib/rich-text"
import { PAGE_PATHS } from "@/lib/admin-paths"
import { getPageContent } from "@/lib/content"
import type { SectionDef } from "@/lib/content-schema"
import { HOME_SECTIONS } from "@/lib/home-schema"
import { SERVICIOS_SECTIONS } from "@/lib/servicios-schema"
import { MIS_VALORES_SECTIONS } from "@/lib/mis-valores-schema"
import { CASOS_SECTIONS } from "@/lib/casos-schema"
import { CAMPANAS_SECTIONS } from "@/lib/campanas-schema"
import { BLOG_SECTIONS } from "@/lib/blog-schema"
import { CONTACTO_SECTIONS } from "@/lib/contacto-schema"
import { RESENAS_SECTIONS } from "@/lib/resenas-schema"

// ─── Tipos ────────────────────────────────────────────────────────────────────

export type SearchKind = "campana" | "articulo" | "gacetilla" | "resena" | "pagina"

export interface SearchDoc {
  id: string
  kind: SearchKind
  /** Lo que se lee grande en el resultado. */
  title: string
  /** Cliente / medio / autor / bajada de la página. */
  subtitle: string
  /** Texto extra indexado pero no destacado en la fila. */
  body: string
  href: string
  /** Año, fecha o alcance: va a la derecha de la fila, en mono. */
  meta?: string
  /** true = abre en pestaña nueva (gacetillas que apuntan a un medio). */
  external?: boolean
}

/**
 * Tope de texto indexado por documento. Alcanza para que el matcher encuentre
 * cualquier término del cuerpo sin inflar el JSON que baja el browser.
 */
const BODY_MAX = 600

function clamp(text: string, max = BODY_MAX): string {
  const t = text.replace(/\s+/g, " ").trim()
  return t.length <= max ? t : `${t.slice(0, max)}…`
}

// ─── Páginas institucionales ──────────────────────────────────────────────────

/**
 * Las páginas que se indexan, con el nombre con el que se muestran. Las claves
 * son los `page` de content_blocks; `seo` y `global` quedan deliberadamente
 * afuera. El href sale de PAGE_PATHS (lib/admin-paths.ts), que ya es la fuente
 * de verdad de página → ruta.
 */
const INDEXED_PAGES: Record<string, { title: string; subtitle: string; schema: SectionDef[] }> = {
  home: {
    title: "Inicio",
    subtitle: "Comunicación estratégica en Mendoza",
    schema: HOME_SECTIONS,
  },
  servicios: {
    title: "Servicios",
    subtitle: "Qué hago y cómo trabajo",
    schema: SERVICIOS_SECTIONS,
  },
  mis_valores: {
    title: "Detrás de la estrategia",
    subtitle: "Quién soy y cómo trabajo",
    schema: MIS_VALORES_SECTIONS,
  },
  casos_de_exito: {
    title: "En los medios",
    subtitle: "Lo último que se publicó y todas las coberturas",
    schema: CASOS_SECTIONS,
  },
  campanas: {
    title: "Sala de prensa",
    subtitle: "Comunicados, lanzamientos y convocatorias",
    schema: CAMPANAS_SECTIONS,
  },
  blog: {
    title: "Negocios que conectan",
    subtitle: "Mi mirada sobre comunicación",
    schema: BLOG_SECTIONS,
  },
  contacto: {
    title: "Contacto",
    subtitle: "Cómo escribirme",
    schema: CONTACTO_SECTIONS,
  },
  resenas: {
    title: "Reseñas",
    subtitle: "Lo que dicen marcas y periodistas",
    schema: RESENAS_SECTIONS,
  },
}

// ─── Fuentes ──────────────────────────────────────────────────────────────────

async function campaignDocs(): Promise<SearchDoc[]> {
  try {
    const campaigns = await getPublicCampaigns()
    return campaigns.map((c) => ({
      id: `campana-${c.id}`,
      kind: "campana" as const,
      title: c.title,
      // El cliente canónico: colapsa el naming inconsistente de `brand`
      // ("QuienVino" / "QuienVino App") al nombre del catálogo.
      subtitle: findClient(c.brand)?.name ?? c.brand.trim(),
      body: clamp(`${htmlToPlainText(c.description)} ${htmlToPlainText(c.content)}`),
      href: `/sala-de-prensa/${c.slug}`,
      meta: c.date,
    }))
  } catch {
    return []
  }
}

async function blogDocs(): Promise<SearchDoc[]> {
  // getPublishedPosts nunca tira: sin tabla o sin Supabase devuelve [].
  const posts = await getPublishedPosts()
  return posts.map((p) => ({
    id: `articulo-${p.id}`,
    kind: "articulo" as const,
    title: p.title,
    subtitle: categoryLabel(p.category),
    body: clamp(`${p.excerpt} ${htmlToPlainText(p.content)}`),
    href: `/negocios-que-conectan/${p.slug}`,
    meta: formatPostDate(p.published_at),
  }))
}

async function clippingDocs(): Promise<SearchDoc[]> {
  try {
    const groups = await getClientsWithClippings()
    return groups.flatMap(({ client, clippings }) =>
      clippings.map((k) => ({
        id: `gacetilla-${k.id}`,
        kind: "gacetilla" as const,
        title: k.title,
        // Mismo nombre canónico que las campañas: la tabla `clients` guarda
        // "QuienVino App" y el catálogo "QuienVino", y en una lista de
        // resultados mezclada eso se lee como dos clientes distintos.
        subtitle: `${findClient(client.name)?.name ?? client.name} · ${k.medium}`,
        body: "",
        // Las gacetillas de radio sin web no tienen `url`: en ese caso el
        // resultado lleva al bloque del cliente en /en-los-medios, que es el
        // ancla que ya renderiza casos-client.tsx (id="cliente-{slug}").
        href: k.url ?? `/en-los-medios#cliente-${client.slug}`,
        meta: clippingYear(k.published_at),
        external: !!k.url,
      })),
    )
  } catch {
    return []
  }
}

async function testimonialDocs(): Promise<SearchDoc[]> {
  try {
    const resenas = await getPublishedTestimonials()
    return resenas.map((r) => ({
      id: `resena-${r.id}`,
      kind: "resena" as const,
      title: r.author_name,
      subtitle: [r.author_role, r.author_brand].filter(Boolean).join(" · "),
      body: clamp(r.body),
      href: "/resenas",
      meta: `${r.rating}★`,
    }))
  } catch {
    return []
  }
}

/**
 * Un documento POR PÁGINA, no por bloque: todo el copy de la página se
 * concatena en un solo `body`. Si no, buscar "prensa" devolvía cinco filas de
 * la misma página (una por cada bloque donde aparece la palabra).
 *
 * Lee con getPageContent, igual que las páginas: se indexa exactamente lo que se
 * ve, sin filas huérfanas ni textos que ya fueron reemplazados.
 */
async function pageDocs(): Promise<SearchDoc[]> {
  try {
    return await Promise.all(
      Object.entries(INDEXED_PAGES).map(async ([page, info]) => {
        const content = await getPageContent(page, info.schema)
        const text = Object.values(content)
          .flatMap((section) => Object.values(section))
          // Los campos que guardan un link no son texto que alguien busque.
          .filter((value) => value && !/^(\/|https?:)/.test(value))
          .map(htmlToPlainText)
          .join(" ")
        return {
          id: `pagina-${page}`,
          kind: "pagina" as const,
          title: info.title,
          subtitle: info.subtitle,
          // Las páginas se indexan con más cuerpo que el resto: son el único
          // documento de toda su página y es donde viven términos como
          // "vocería" o "gacetilla" que la gente va a buscar.
          body: clamp(text, 2000),
          href: PAGE_PATHS[page],
        }
      }),
    )
  } catch {
    return []
  }
}

// ─── Índice completo ──────────────────────────────────────────────────────────

/**
 * Todo el contenido público, listo para serializar. Las fuentes van en paralelo
 * y son independientes: si una falla, las demás siguen.
 */
export async function buildSearchIndex(): Promise<SearchDoc[]> {
  const [campanas, articulos, gacetillas, resenas, paginas] = await Promise.all([
    campaignDocs(),
    blogDocs(),
    clippingDocs(),
    testimonialDocs(),
    pageDocs(),
  ])
  return [...campanas, ...articulos, ...gacetillas, ...resenas, ...paginas]
}
