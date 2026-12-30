"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, Pencil, Plus, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { categoryLabel, formatPostDate, type BlogPost } from "@/lib/types/blog"
import { deletePost } from "./actions"

const ACTION =
  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-sans text-xs transition-colors hover:bg-[rgba(102,0,31,0.08)]"

export function BlogList({
  posts,
  problem,
}: {
  posts: BlogPost[]
  problem: null | "missing" | "error"
}) {
  const router = useRouter()
  const [confirm, setConfirm] = useState<BlogPost | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  async function handleDelete() {
    if (!confirm) return
    setDeleting(true)
    const result = await deletePost(confirm.id)
    setDeleting(false)
    setConfirm(null)
    setNotice(result.success ? "Artículo eliminado." : result.error)
    if (result.success) router.refresh()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p
            className="font-mono uppercase"
            style={{ fontSize: 11, letterSpacing: "0.18em", color: "var(--color-bordo)" }}
          >
            Panel
          </p>
          <h1
            className="mt-2 font-playfair font-bold"
            style={{ fontSize: "2.25rem", color: "var(--color-negro-bordo)" }}
          >
            Negocios que conectan
          </h1>
        </div>
        {!problem && (
          <Link
            href="/admin/blog/nueva"
            className="flex shrink-0 items-center gap-2 rounded-lg px-5 py-2.5 font-sans text-sm font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--color-bordo)", color: "var(--color-hueso)" }}
          >
            <Plus size={16} strokeWidth={2.5} />
            Nuevo artículo
          </Link>
        )}
      </div>

      {notice && (
        <p role="status" className="mt-5 font-sans text-sm" style={{ color: "var(--color-bordo)" }}>
          {notice}
        </p>
      )}

      {problem ? (
        <div
          className="mt-6 rounded-2xl border border-dashed p-6 font-sans text-sm leading-relaxed"
          style={{ borderColor: "rgba(201,168,130,0.5)", color: "var(--color-gris-bordo)" }}
        >
          {problem === "missing"
            ? "El blog todavía no está creado en la base de datos. Pedile a Nico que corra supabase/migrations/20261207_blog_posts.sql en el SQL Editor de Supabase."
            : "No se pudieron cargar los artículos. Recargá la página en un momento."}
        </div>
      ) : posts.length === 0 ? (
        <div
          className="mt-10 rounded-2xl border border-dashed px-8 py-14 text-center"
          style={{ borderColor: "rgba(201,168,130,0.5)" }}
        >
          <p className="font-playfair" style={{ fontSize: 22, fontWeight: 600, color: "var(--color-negro-bordo)" }}>
            Todavía no hay artículos
          </p>
          <p className="mt-2 font-sans text-sm" style={{ color: "var(--color-gris-bordo)" }}>
            Mientras no publiques ninguno, el sitio muestra «Próximamente».
          </p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {posts.map((p) => {
            const published = p.status === "published"
            return (
              <li
                key={p.id}
                className="rounded-2xl border p-5"
                style={{ backgroundColor: "var(--color-hueso-oscuro)", borderColor: "rgba(201,168,130,0.3)" }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full font-mono uppercase"
                    style={{
                      fontSize: 9,
                      letterSpacing: "0.1em",
                      padding: "4px 10px",
                      background: published ? "var(--color-bordo)" : "var(--color-arena)",
                      color: published ? "var(--color-hueso)" : "var(--color-gris-bordo)",
                    }}
                  >
                    {published ? "Publicado" : "Borrador"}
                  </span>
                  <span className="font-mono" style={{ fontSize: 11, color: "rgba(74,48,64,0.6)" }}>
                    {categoryLabel(p.category)} · {formatPostDate(p.published_at)}
                  </span>
                </div>
                <h2
                  className="mt-2 font-playfair font-semibold"
                  style={{ fontSize: 18, color: "var(--color-negro-bordo)", lineHeight: 1.3 }}
                >
                  {p.title}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-1">
                  <a
                    href={published ? `/negocios-que-conectan/${p.slug}` : `/negocios-que-conectan/${p.slug}?preview=true`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={ACTION}
                    style={{ color: "var(--color-gris-bordo)" }}
                  >
                    <Eye size={13} />
                    {published ? "Ver" : "Ver borrador"}
                  </a>
                  <Link href={`/admin/blog/${p.slug}/editar`} className={ACTION} style={{ color: "var(--color-gris-bordo)" }}>
                    <Pencil size={13} />
                    Editar
                  </Link>
                  <button type="button" onClick={() => setConfirm(p)} className={ACTION} style={{ color: "var(--color-bordo)" }}>
                    <Trash2 size={13} />
                    Eliminar
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!confirm}
        title={`¿Eliminar «${confirm?.title ?? ""}»? No se puede deshacer.`}
        body="Se borra el artículo y su imagen de portada."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirm(null)}
      />
    </div>
  )
}
