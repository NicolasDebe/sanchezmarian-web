"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import slugify from "slugify"
import { Check, Eye, ImagePlus, Trash2, X } from "lucide-react"
import { RichTextEditor } from "@/components/admin/RichTextEditor"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import {
  BLOG_CATEGORIES,
  BLOG_LIMITS,
  readingMinutes,
  validatePost,
  type BlogPost,
  type BlogPostInput,
  type BlogStatus,
} from "@/lib/types/blog"
import {
  checkPostSlug,
  createPost,
  deletePost,
  updatePost,
  uploadBlogCover,
} from "@/app/admin/(panel)/blog/actions"

function makeSlug(text: string): string {
  return slugify(text, { lower: true, strict: true, locale: "es", trim: true })
    .slice(0, BLOG_LIMITS.slugMax)
    .replace(/-+$/, "")
}

/** Hoy en formato AAAA-MM-DD según el reloj de la computadora (no UTC). */
function today(): string {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${mm}-${dd}`
}

/** Achica la imagen en el navegador antes de subirla (igual que en campañas). */
async function compress(file: File): Promise<File> {
  if (file.size < 500 * 1024) return file
  try {
    const imageCompression = (await import("browser-image-compression")).default
    const out = await imageCompression(file, {
      maxSizeMB: 2,
      maxWidthOrHeight: 2000,
      useWebWorker: true,
      fileType: "image/webp",
    })
    return new File([out], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" })
  } catch {
    return file
  }
}

function Field({
  label,
  error,
  counter,
  help,
  children,
}: {
  label: string
  error?: string
  counter?: string
  help?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span
          className="font-mono uppercase"
          style={{ fontSize: 10, letterSpacing: "0.14em", color: "var(--color-gris-bordo)" }}
        >
          {label}
        </span>
        {counter && (
          <span className="font-mono" style={{ fontSize: 10, color: "rgba(74,48,64,0.5)" }}>
            {counter}
          </span>
        )}
      </div>
      {help && (
        <p className="mt-1 font-sans text-xs" style={{ color: "rgba(74,48,64,0.6)" }}>
          {help}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p className="mt-1.5 font-sans text-xs" style={{ color: "#B3261E" }}>
          {error}
        </p>
      )}
    </div>
  )
}

export function BlogForm({ initial }: { initial?: BlogPost }) {
  const router = useRouter()
  const isEdit = !!initial
  const isPublished = initial?.status === "published"

  const [title, setTitle] = useState(initial?.title ?? "")
  const [slug, setSlug] = useState(initial?.slug ?? "")
  const [slugManual, setSlugManual] = useState(isEdit)
  const [slugCheck, setSlugCheck] = useState<null | { available: boolean; reason?: string }>(null)
  const [category, setCategory] = useState<string>(initial?.category ?? "")
  const [date, setDate] = useState(initial?.published_at?.slice(0, 10) ?? today())
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "")
  const [content, setContent] = useState(initial?.content ?? "")
  const [coverUrl, setCoverUrl] = useState<string | null>(initial?.cover_url ?? null)
  const [coverAlt, setCoverAlt] = useState(initial?.cover_alt ?? "")
  const [uploading, setUploading] = useState(false)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<null | BlogStatus>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Disponibilidad de la dirección, con una pausa para no consultar por tecla.
  useEffect(() => {
    if (!slug) return
    if (isEdit && slug === initial?.slug) return
    const t = setTimeout(async () => setSlugCheck(await checkPostSlug(slug, initial?.id)), 500)
    return () => clearTimeout(t)
  }, [slug, isEdit, initial?.slug, initial?.id])

  function clearError(key: string) {
    setErrors((prev) => ({ ...prev, [key]: "", _global: "" }))
  }

  function changeTitle(next: string) {
    setTitle(next)
    clearError("title")
    if (!slugManual) {
      setSlug(makeSlug(next))
      setSlugCheck(null)
    }
  }

  async function handleCover(file: File | undefined) {
    if (!file) return
    clearError("cover")
    setUploading(true)
    const form = new FormData()
    form.set("file", await compress(file))
    const result = await uploadBlogCover(form)
    setUploading(false)
    if (!result.success) {
      setErrors((e) => ({ ...e, cover: result.error }))
      return
    }
    setCoverUrl(result.url)
  }

  async function handleSave(status: BlogStatus) {
    const data: BlogPostInput = {
      title: title.trim(),
      slug,
      excerpt: excerpt.trim(),
      content,
      category,
      cover_url: coverUrl,
      cover_alt: coverAlt.trim() || null,
      status,
      published_at: date,
    }

    const next = validatePost(data)
    // En un artículo nuevo, si la dirección ya existe el servidor le agrega -2.
    if (isEdit && slugCheck && !slugCheck.available) next.slug = slugCheck.reason ?? "No disponible."
    setErrors(next)
    if (Object.keys(next).length > 0) {
      setErrors({ ...next, _global: "Revisá los campos marcados en rojo." })
      return
    }

    setSaving(status)
    const result = isEdit ? await updatePost(initial!.id, data) : await createPost(data)
    setSaving(null)

    if (!result.success) {
      setErrors({ _global: result.error })
      return
    }
    router.push("/admin/blog")
    router.refresh()
  }

  async function handleDelete() {
    if (!initial) return
    setDeleting(true)
    const result = await deletePost(initial.id)
    setDeleting(false)
    setConfirmDelete(false)
    if (!result.success) {
      setErrors({ _global: result.error })
      return
    }
    router.push("/admin/blog")
    router.refresh()
  }

  const busy = !!saving || uploading

  return (
    <div className="mx-auto max-w-3xl pb-28">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/blog"
            className="font-sans text-sm transition-opacity hover:opacity-70"
            style={{ color: "var(--color-gris-bordo)" }}
          >
            ← Volver a Negocios que conectan
          </Link>
          <h1
            className="mt-3 font-playfair font-bold"
            style={{ fontSize: "2rem", color: "var(--color-negro-bordo)" }}
          >
            {isEdit ? "Editar artículo" : "Nuevo artículo"}
          </h1>
        </div>
        {isEdit && (
          <a
            href={isPublished ? `/negocios-que-conectan/${initial!.slug}` : `/negocios-que-conectan/${initial!.slug}?preview=true`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border px-4 py-2 font-sans text-sm transition-colors hover:bg-[rgba(102,0,31,0.04)]"
            style={{ borderColor: "rgba(201,168,130,0.5)", color: "var(--color-gris-bordo)" }}
          >
            <Eye size={14} />
            {isPublished ? "Ver en el sitio" : "Ver borrador"}
          </a>
        )}
      </div>

      <div
        className="mt-8 flex flex-col gap-5 rounded-2xl border p-6 sm:p-7"
        style={{ backgroundColor: "var(--color-hueso-oscuro)", borderColor: "rgba(201,168,130,0.3)" }}
      >
        <Field label="Título" counter={`${title.length}/${BLOG_LIMITS.titleMax}`} error={errors.title}>
          <input
            className="admin-input"
            value={title}
            onChange={(e) => changeTitle(e.target.value)}
            maxLength={BLOG_LIMITS.titleMax}
            placeholder="Ej.: Cómo preparar a un vocero antes de una entrevista"
          />
        </Field>

        <Field label="Dirección del artículo" error={errors.slug}>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm" style={{ color: "rgba(74,48,64,0.5)" }}>
              /negocios-que-conectan/
            </span>
            <input
              className="admin-input font-mono"
              style={{ fontSize: 13 }}
              value={slug}
              maxLength={BLOG_LIMITS.slugMax}
              onChange={(e) => {
                const raw = e.target.value
                setSlugManual(true)
                setSlug(makeSlug(raw) + (raw.endsWith("-") ? "-" : ""))
                setSlugCheck(null)
                clearError("slug")
              }}
              onBlur={() => setSlug((s) => makeSlug(s))}
            />
          </div>
          {slug && slugCheck && (
            <p
              className="mt-1.5 flex items-center gap-1.5 font-sans text-xs"
              style={{ color: slugCheck.available ? "#2E7D32" : "#B3261E" }}
            >
              {slugCheck.available ? <Check size={12} /> : <X size={12} />}
              {slugCheck.available ? "Disponible" : slugCheck.reason}
            </p>
          )}
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Categoría" error={errors.category}>
            <select
              className="admin-input"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                clearError("category")
              }}
            >
              <option value="" disabled>
                Elegí una categoría…
              </option>
              {BLOG_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Fecha" error={errors.published_at}>
            <input
              type="date"
              className="admin-input"
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                clearError("published_at")
              }}
            />
          </Field>
        </div>

        <Field
          label="Bajada"
          counter={`${excerpt.length}/${BLOG_LIMITS.excerptMax}`}
          help="Una o dos frases. Se ven en la lista de artículos, en Google y al compartir."
          error={errors.excerpt}
        >
          <textarea
            className="admin-textarea"
            rows={3}
            value={excerpt}
            maxLength={BLOG_LIMITS.excerptMax}
            onChange={(e) => {
              setExcerpt(e.target.value)
              clearError("excerpt")
            }}
          />
        </Field>
      </div>

      <div
        className="mt-6 flex flex-col gap-5 rounded-2xl border p-6 sm:p-7"
        style={{ backgroundColor: "var(--color-hueso-oscuro)", borderColor: "rgba(201,168,130,0.3)" }}
      >
        <Field
          label="Imagen de portada (opcional)"
          help="Horizontal queda mejor. JPG, PNG o WebP; se optimiza sola al subirla."
          error={errors.cover}
        >
          {coverUrl ? (
            <div className="flex flex-col gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverUrl} alt="" className="max-h-60 w-full rounded-xl object-cover" />
              <button
                type="button"
                onClick={() => setCoverUrl(null)}
                className="flex w-fit items-center gap-1.5 rounded-lg px-3 py-1.5 font-sans text-xs transition-colors hover:bg-[rgba(102,0,31,0.08)]"
                style={{ color: "var(--color-bordo)" }}
              >
                <Trash2 size={13} />
                Quitar portada
              </button>
            </div>
          ) : (
            <label
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 font-sans text-sm"
              style={{ borderColor: "rgba(201,168,130,0.6)", color: "var(--color-gris-bordo)" }}
            >
              <ImagePlus size={18} />
              {uploading ? "Subiendo…" : "Elegir imagen"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => handleCover(e.target.files?.[0])}
              />
            </label>
          )}
        </Field>

        {coverUrl && (
          <Field
            label="Qué se ve en la imagen"
            counter={`${coverAlt.length}/${BLOG_LIMITS.coverAltMax}`}
            help="Texto alternativo para quien no puede ver la foto."
            error={errors.cover_alt}
          >
            <input
              className="admin-input"
              value={coverAlt}
              maxLength={BLOG_LIMITS.coverAltMax}
              onChange={(e) => {
                setCoverAlt(e.target.value)
                clearError("cover_alt")
              }}
            />
          </Field>
        )}
      </div>

      <div
        className="mt-6 rounded-2xl border p-6 sm:p-7"
        style={{ backgroundColor: "var(--color-hueso-oscuro)", borderColor: "rgba(201,168,130,0.3)" }}
      >
        <Field
          label="Artículo"
          counter={content ? `${readingMinutes(content)} min de lectura` : undefined}
          error={errors.content}
        >
          <RichTextEditor
            value={content}
            onChange={(html) => {
              setContent(html)
              clearError("content")
            }}
          />
        </Field>
      </div>

      {errors._global && (
        <div
          role="alert"
          className="mt-6 rounded-xl border p-4 font-sans text-sm"
          style={{ borderColor: "#B3261E", color: "#B3261E", background: "rgba(179,38,30,0.05)" }}
        >
          {errors._global}
        </div>
      )}

      <div
        className="fixed bottom-0 right-0 z-40 border-t"
        style={{
          left: 240, // ancho del sidebar
          background: "rgba(254,252,239,0.95)",
          backdropFilter: "blur(8px)",
          borderColor: "rgba(201,168,130,0.35)",
        }}
      >
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-8 py-4">
          <div>
            {isEdit && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-2 rounded-lg px-4 py-2.5 font-sans text-sm transition-colors hover:bg-[rgba(179,38,30,0.08)]"
                style={{ color: "#B3261E" }}
              >
                <Trash2 size={14} />
                Eliminar
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleSave("draft")}
              disabled={busy}
              className="rounded-lg border px-5 py-2.5 font-sans text-sm font-medium transition-colors hover:bg-[rgba(102,0,31,0.04)] disabled:opacity-50"
              style={{ borderColor: "var(--color-bordo)", color: "var(--color-bordo)" }}
            >
              {saving === "draft" ? "Guardando…" : isPublished ? "Pasar a borrador" : "Guardar borrador"}
            </button>
            <button
              type="button"
              onClick={() => handleSave("published")}
              disabled={busy}
              className="rounded-lg px-6 py-2.5 font-sans text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: "var(--color-bordo)", color: "var(--color-hueso)" }}
            >
              {saving === "published" ? "Guardando…" : isPublished ? "Guardar cambios" : "Publicar"}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`¿Eliminar «${initial?.title ?? ""}»? No se puede deshacer.`}
        body="Se borra el artículo y su imagen de portada."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
