"use server"

import { revalidatePath } from "next/cache"
import slugify from "slugify"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase"
import { validatePost, SLUG_RE, BLOG_LIMITS, type BlogPostInput } from "@/lib/types/blog"

// OJO: en un archivo "use server" no se pueden re-exportar tipos importados
// (rompe todas las actions en producción). Solo funciones async y tipos propios.

const BUCKET = "blog-images"
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"]
const ALLOWED_EXT = ["jpg", "jpeg", "png", "webp"]

const MIGRATION_HINT =
  "El blog todavía no está creado en la base. Pedile a Nico que corra " +
  "supabase/migrations/20261207_blog_posts.sql en el SQL Editor de Supabase."

const SESSION_ERROR = "Tu sesión expiró. Volvé a iniciar sesión."

export type BlogActionResult<T = object> =
  | ({ success: true } & T)
  | { success: false; error: string }

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function requireUser(): Promise<boolean> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    return !!user
  } catch {
    return false
  }
}

function makeSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, locale: "es", trim: true })
    .slice(0, BLOG_LIMITS.slugMax)
    .replace(/-+$/, "")
}

/** ¿El error es "la tabla no existe"? (Postgres 42P01 / PostgREST PGRST205) */
function isMissingTable(error: { code?: string } | null): boolean {
  return error?.code === "42P01" || error?.code === "PGRST205"
}

function storagePathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const marker = `/storage/v1/object/public/${BUCKET}/`
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(url.slice(idx + marker.length))
}

/** La portada solo puede apuntar a nuestro bucket: es lo que sube el form. */
function coverError(url: string | null): string | null {
  if (!url) return null
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
  return url.startsWith(`${base}/storage/v1/object/public/${BUCKET}/`)
    ? null
    : "La portada no es válida. Subí la imagen de nuevo."
}

function revalidateBlog(...slugs: string[]) {
  revalidatePath("/negocios-que-conectan")
  for (const slug of new Set(slugs)) revalidatePath(`/negocios-que-conectan/${slug}`)
}

function toRow(data: BlogPostInput, slug: string) {
  return {
    slug,
    title: data.title.trim(),
    excerpt: data.excerpt.trim(),
    content: data.content,
    category: data.category,
    cover_url: data.cover_url,
    cover_alt: data.cover_alt?.trim() || null,
    status: data.status,
    published_at: data.published_at,
  }
}

// ─── Crear ────────────────────────────────────────────────────────────────────

export async function createPost(
  data: BlogPostInput,
): Promise<BlogActionResult<{ slug: string }>> {
  if (!(await requireUser())) return { success: false, error: SESSION_ERROR }

  const base = data.slug.trim() || makeSlug(data.title)
  const invalid = Object.values(validatePost({ ...data, slug: base }))[0]
    ?? coverError(data.cover_url)
  if (invalid) return { success: false, error: invalid }

  try {
    const admin = createAdminClient()

    // Slug único: si ya existe, prueba con -2, -3, …
    const { data: taken, error: readError } = await admin
      .from("blog_posts")
      .select("slug")
      .like("slug", `${base}%`)
    if (isMissingTable(readError)) return { success: false, error: MIGRATION_HINT }
    const used = new Set((taken ?? []).map((r) => r.slug as string))
    let slug = base
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`

    const { error } = await admin.from("blog_posts").insert(toRow(data, slug))
    if (isMissingTable(error)) return { success: false, error: MIGRATION_HINT }
    if (error) return { success: false, error: "No se pudo guardar el artículo. Intentá de nuevo." }

    revalidateBlog(slug)
    return { success: true, slug }
  } catch {
    return { success: false, error: "Ocurrió un error al guardar. Intentá de nuevo." }
  }
}

// ─── Editar ───────────────────────────────────────────────────────────────────

export async function updatePost(
  id: string,
  data: BlogPostInput,
): Promise<BlogActionResult<{ slug: string }>> {
  if (!(await requireUser())) return { success: false, error: SESSION_ERROR }

  const invalid = Object.values(validatePost(data))[0] ?? coverError(data.cover_url)
  if (invalid) return { success: false, error: invalid }

  try {
    const admin = createAdminClient()

    const { data: current, error: readError } = await admin
      .from("blog_posts")
      .select("slug, cover_url")
      .eq("id", id)
      .maybeSingle()
    if (isMissingTable(readError)) return { success: false, error: MIGRATION_HINT }
    if (!current) return { success: false, error: "El artículo ya no existe." }

    const slug = data.slug
    const { error } = await admin
      .from("blog_posts")
      .update({ ...toRow(data, slug), updated_at: new Date().toISOString() })
      .eq("id", id)
    if (error?.code === "23505")
      return { success: false, error: "Esa dirección ya la usa otro artículo." }
    if (error) return { success: false, error: "No se pudo guardar. Intentá de nuevo." }

    // Portada reemplazada o quitada: borramos el archivo viejo del Storage.
    const oldPath = storagePathFromUrl(current.cover_url as string | null)
    if (oldPath && current.cover_url !== data.cover_url) {
      await admin.storage.from(BUCKET).remove([oldPath])
    }

    revalidateBlog(current.slug as string, slug)
    return { success: true, slug }
  } catch {
    return { success: false, error: "Ocurrió un error al guardar. Intentá de nuevo." }
  }
}

// ─── Eliminar ─────────────────────────────────────────────────────────────────

export async function deletePost(id: string): Promise<BlogActionResult> {
  if (!(await requireUser())) return { success: false, error: SESSION_ERROR }

  try {
    const admin = createAdminClient()

    const { data: current } = await admin
      .from("blog_posts")
      .select("slug, cover_url")
      .eq("id", id)
      .maybeSingle()
    if (!current) return { success: false, error: "El artículo ya no existe." }

    const { error } = await admin.from("blog_posts").delete().eq("id", id)
    if (error) return { success: false, error: "No se pudo eliminar. Intentá de nuevo." }

    const path = storagePathFromUrl(current.cover_url as string | null)
    if (path) await admin.storage.from(BUCKET).remove([path])

    revalidateBlog(current.slug as string)
    return { success: true }
  } catch {
    return { success: false, error: "Ocurrió un error al eliminar. Intentá de nuevo." }
  }
}

// ─── Portada ──────────────────────────────────────────────────────────────────

export async function uploadBlogCover(
  formData: FormData,
): Promise<BlogActionResult<{ url: string }>> {
  if (!(await requireUser())) return { success: false, error: SESSION_ERROR }

  const file = formData.get("file") as File | null
  if (!file) return { success: false, error: "No se seleccionó archivo." }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
  if (!ALLOWED_MIME.includes(file.type) || !ALLOWED_EXT.includes(ext))
    return { success: false, error: "Formato no soportado. Usá JPG, PNG o WebP." }
  if (file.size > MAX_FILE_SIZE)
    return { success: false, error: "La imagen pesa más de 5MB. Achicala e intentá de nuevo." }

  const name = makeSlug(file.name.replace(/\.[^.]+$/, "")).slice(0, 40) || "portada"
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${name}.${ext}`

  try {
    const admin = createAdminClient()
    const { error } = await admin.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false })
    if (error) return { success: false, error: "No se pudo subir la imagen. Intentá de nuevo." }

    const { data } = admin.storage.from(BUCKET).getPublicUrl(path)
    return { success: true, url: data.publicUrl }
  } catch {
    return { success: false, error: "Ocurrió un error al subir la imagen." }
  }
}

// ─── Dirección (slug) ─────────────────────────────────────────────────────────

export async function checkPostSlug(
  slug: string,
  excludeId?: string,
): Promise<{ available: boolean; reason?: string }> {
  if (!(await requireUser())) return { available: false, reason: "Sesión expirada." }
  if (!SLUG_RE.test(slug)) return { available: false, reason: "Solo minúsculas, números y guiones." }

  try {
    const admin = createAdminClient()
    let query = admin.from("blog_posts").select("id").eq("slug", slug)
    if (excludeId) query = query.neq("id", excludeId)
    const { data, error } = await query.maybeSingle()
    if (error) return { available: false, reason: "No se pudo verificar." }
    return data
      ? { available: false, reason: "Ya la usa otro artículo." }
      : { available: true }
  } catch {
    return { available: false, reason: "No se pudo verificar." }
  }
}
