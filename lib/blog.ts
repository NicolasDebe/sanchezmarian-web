/**
 * Lecturas del Blog (tabla `blog_posts`). SOLO SERVIDOR.
 *
 * Igual que lib/content.ts y lib/campaigns.ts: NUNCA tiran excepción. Si la
 * tabla todavía no existe o Supabase falla, devuelven vacío y /negocios-que-conectan muestra el
 * estado "Próximamente".
 */
import { supabase, createAdminClient } from "@/lib/supabase"
import { readingMinutes, type BlogCardData, type BlogPost } from "@/lib/types/blog"

/** Notas publicadas, la más nueva primero. */
export async function getPublishedPosts(): Promise<BlogPost[]> {
  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false })

    if (error || !data) return []
    return data as BlogPost[]
  } catch {
    return []
  }
}

/** Una nota publicada por slug. */
export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle()

    if (error) return null
    return (data as BlogPost | null) ?? null
  } catch {
    return null
  }
}

/**
 * Una nota por slug en cualquier estado, con service role. SOLO para la vista
 * previa de borradores: quien la llama tiene que verificar antes la sesión.
 */
export async function getPostForPreview(slug: string): Promise<BlogPost | null> {
  try {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()

    if (error) return null
    return (data as BlogPost | null) ?? null
  } catch {
    return null
  }
}

/** Nota → datos de tarjeta (calcula el tiempo de lectura y deja afuera el cuerpo). */
export function toCard(post: BlogPost): BlogCardData {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    published_at: post.published_at,
    minutes: readingMinutes(post.content),
    cover_url: post.cover_url,
    cover_alt: post.cover_alt,
  }
}
