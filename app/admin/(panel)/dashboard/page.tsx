import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase"
import { normalizeStatus } from "@/lib/types/campaign"
import { getAllTestimonials } from "@/lib/testimonials"

export const dynamic = "force-dynamic"

function greeting(email: string): string {
  if (email === "nicodebe05@gmail.com") return "Hola, Nico"
  if (email === "contacto@sanchezmarian.com") return "Hola, Marian"
  return "Hola"
}

export default async function DashboardPage() {
  let email = ""
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    email = user?.email ?? ""
  } catch {
    email = ""
  }

  // Contadores de campañas para la tarjeta (si Supabase falla, texto genérico).
  let campaignsDesc = "Crear, editar y publicar campañas de prensa con fotos."
  try {
    const admin = createAdminClient()
    const { data } = await admin.from("campaigns").select("status")
    if (data) {
      const statuses = data.map((r) => normalizeStatus(r.status as string))
      const active = statuses.filter((s) => s === "active").length
      const drafts = statuses.filter((s) => s === "draft").length
      campaignsDesc = `${active} campaña${active === 1 ? "" : "s"} activa${active === 1 ? "" : "s"} · ${drafts} borrador${drafts === 1 ? "" : "es"}.`
    }
  } catch {
    // se queda el texto genérico
  }

  // Reseñas: lo primero que Marian tiene que ver es si hay algo esperándola.
  let resenasDesc = "Revisar las reseñas que llegan y decidir cuáles se publican."
  const { rows: resenas, ok: resenasOk } = await getAllTestimonials()
  if (resenasOk) {
    const pendientes = resenas.filter((r) => r.status === "pending_review").length
    const publicadas = resenas.filter((r) => r.status === "published").length
    resenasDesc =
      pendientes > 0
        ? `${pendientes} para moderar · ${publicadas} publicada${publicadas === 1 ? "" : "s"}.`
        : `Ninguna esperando · ${publicadas} publicada${publicadas === 1 ? "" : "s"}.`
  }

  const cards = EDITABLES.map((card) => {
    if (card.href === "/admin/campanas") return { ...card, desc: campaignsDesc }
    if (card.href === "/admin/resenas") return { ...card, desc: resenasDesc }
    return card
  })

  return (
    <div className="mx-auto max-w-3xl">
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
        {greeting(email)}
      </h1>

      <p className="mt-3 font-sans text-sm leading-relaxed" style={{ color: "var(--color-gris-bordo)" }}>
        Elegí qué página editar. Podés cambiar los textos sin tocar código; los
        cambios se publican en el sitio en aproximadamente un minuto.
      </p>

      {/* Tarjetas por página editable */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-2xl border p-6 transition-colors hover:border-[var(--color-bordo)]"
            style={{
              backgroundColor: "var(--color-hueso-oscuro)",
              borderColor: "rgba(201,168,130,0.3)",
            }}
          >
            <div className="flex items-center justify-between">
              <h2
                className="font-playfair text-lg font-bold"
                style={{ color: "var(--color-negro-bordo)" }}
              >
                {card.title}
              </h2>
              <span
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
                style={{ color: "var(--color-bordo)" }}
              >
                →
              </span>
            </div>
            <p className="mt-2 font-sans text-xs leading-relaxed" style={{ color: "var(--color-gris-bordo)" }}>
              {card.desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  )
}

const EDITABLES = [
  { title: "Home", href: "/admin/edit/home", desc: "Hero, métricas, enfoque, método, clientes, bio y cierre." },
  { title: "Servicios", href: "/admin/edit/servicios", desc: "Encabezado y los tres servicios con sus sub-servicios." },
  { title: "Detrás de la estrategia", href: "/admin/edit/mis-valores", desc: "Hero, historia, pilares y cierre." },
  { title: "En los medios", href: "/admin/edit/casos-de-exito", desc: "Encabezado, cifras y títulos de «Lo más reciente» y del archivo." },
  { title: "En los medios / Clippings", href: "/admin/clippings", desc: "Apariciones por cliente: cargar, editar y eliminar. También qué clientes entran en «Lo más reciente»." },
  { title: "Sala de prensa", href: "/admin/campanas", desc: "Crear, editar y publicar campañas de prensa con fotos." },
  { title: "Sala de prensa / Textos", href: "/admin/edit/campanas", desc: "Encabezado, cifras y cierre de la página." },
  { title: "Negocios que conectan", href: "/admin/blog", desc: "Escribir, editar y publicar artículos." },
  { title: "Negocios que conectan / Textos", href: "/admin/edit/blog", desc: "Nombre, bajada y presentación de la página." },
  { title: "Contacto", href: "/admin/edit/contacto", desc: "Hero, datos de contacto y preguntas frecuentes." },
  { title: "Reseñas recibidas", href: "/admin/resenas", desc: "Revisar las reseñas que llegan y decidir cuáles se publican." },
  { title: "Reseñas / Textos", href: "/admin/edit/resenas", desc: "Textos de la página de reseñas y del bloque del home." },
  { title: "Menú y footer", href: "/admin/edit/global", desc: "Textos que aparecen en todas las páginas." },
  { title: "SEO", href: "/admin/edit/seo", desc: "Títulos y descripciones para Google de cada página." },
]
