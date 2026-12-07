/**
 * Tipos, límites y helpers puros del Blog (tabla `blog_posts`).
 *
 * Sin imports de servidor: lo usan el sitio público, el formulario del admin y
 * las server actions. La validación es UNA sola (validatePost), así el cliente
 * y el servidor no pueden desalinearse.
 */
import { htmlToPlainText } from "@/lib/rich-text"

/**
 * Categorías del Paso 27. En la base se guarda la clave; el rótulo se puede
 * cambiar acá sin tocar la tabla. Sumar o quitar una SÍ exige actualizar el
 * CHECK de supabase/migrations/20261207_blog_posts.sql.
 */
export const BLOG_CATEGORIES = [
  { key: "empresas-lideres", label: "Empresas y Líderes" },
  { key: "prensa", label: "Prensa" },
  { key: "instituciones", label: "Instituciones" },
  { key: "relaciones-publicas", label: "Relaciones Públicas" },
] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]["key"]
export type BlogStatus = "draft" | "published"

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  category: BlogCategory
  cover_url: string | null
  cover_alt: string | null
  status: BlogStatus
  /** Fecha que se muestra en la nota, "AAAA-MM-DD". */
  published_at: string
  created_at: string
  updated_at: string
}

/** Lo que necesita una tarjeta del listado: sin el cuerpo de la nota. */
export interface BlogCardData {
  slug: string
  title: string
  excerpt: string
  category: BlogCategory
  published_at: string
  minutes: number
  cover_url: string | null
  cover_alt: string | null
}

export interface BlogPostInput {
  title: string
  slug: string
  excerpt: string
  content: string
  category: string
  cover_url: string | null
  cover_alt: string | null
  status: BlogStatus
  published_at: string
}

export const BLOG_LIMITS = {
  titleMin: 5,
  titleMax: 100,
  slugMax: 80,
  excerptMin: 40,
  excerptMax: 220,
  /** Texto visible mínimo para poder publicar. */
  contentMin: 200,
  coverAltMax: 160,
} as const

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isBlogCategory(key: string): key is BlogCategory {
  return BLOG_CATEGORIES.some((c) => c.key === key)
}

export function categoryLabel(key: string): string {
  return BLOG_CATEGORIES.find((c) => c.key === key)?.label ?? key
}

const WORDS_PER_MINUTE = 200

/** Tiempo de lectura estimado, en minutos (mínimo 1). */
export function readingMinutes(html: string): number {
  const words = htmlToPlainText(html).split(" ").filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]

/**
 * "2026-12-07" → "7 de diciembre de 2026". Lee el string en vez de construir un
 * Date: así no depende del huso horario ni difiere entre servidor y navegador.
 */
export function formatPostDate(iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "")
  if (!m) return ""
  const mes = MESES[Number(m[2]) - 1]
  return mes ? `${Number(m[3])} de ${mes} de ${m[1]}` : ""
}

/**
 * Errores por campo. Un borrador solo exige lo mínimo para poder guardarlo; al
 * publicar se exigen además la bajada y el cuerpo.
 */
export function validatePost(input: BlogPostInput): Record<string, string> {
  const errors: Record<string, string> = {}
  const title = input.title.trim()
  const excerpt = input.excerpt.trim()

  if (title.length < BLOG_LIMITS.titleMin || title.length > BLOG_LIMITS.titleMax)
    errors.title = `El título tiene que tener entre ${BLOG_LIMITS.titleMin} y ${BLOG_LIMITS.titleMax} caracteres.`
  if (!SLUG_RE.test(input.slug) || input.slug.length > BLOG_LIMITS.slugMax)
    errors.slug = `La dirección solo puede tener minúsculas, números y guiones (hasta ${BLOG_LIMITS.slugMax}).`
  if (!isBlogCategory(input.category)) errors.category = "Elegí una categoría."
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.published_at)) errors.published_at = "Elegí la fecha."
  if (excerpt.length > BLOG_LIMITS.excerptMax)
    errors.excerpt = `La bajada no puede superar los ${BLOG_LIMITS.excerptMax} caracteres.`
  if ((input.cover_alt ?? "").trim().length > BLOG_LIMITS.coverAltMax)
    errors.cover_alt = `La descripción de la imagen no puede superar los ${BLOG_LIMITS.coverAltMax} caracteres.`
  if (input.status !== "draft" && input.status !== "published")
    errors.status = "El estado no es válido."

  if (input.status === "published") {
    if (excerpt.length < BLOG_LIMITS.excerptMin)
      errors.excerpt = `Para publicar, la bajada necesita al menos ${BLOG_LIMITS.excerptMin} caracteres.`
    if (htmlToPlainText(input.content).length < BLOG_LIMITS.contentMin)
      errors.content = `Para publicar, el artículo necesita al menos ${BLOG_LIMITS.contentMin} caracteres de texto.`
  }

  return errors
}
