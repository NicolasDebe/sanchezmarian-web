"use client"

import Link from "next/link"
import Image from "next/image"
import { motion } from "motion/react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { fadeUp, fadeUpStagger, viewportOnce, springSnappy, tapScale } from "@/lib/animations"
import { MotionLink } from "@/components/ui/motion-link"
import { CampaignSlideshow } from "@/components/campaign-slideshow"
import { RichText } from "@/components/ui/RichText"
import { STATUS_LABELS, type Campaign } from "@/lib/types/campaign"
import { findClientLogo } from "@/lib/client-logos"
import { htmlToPlainText } from "@/lib/rich-text"

function StatusBadge({ status }: { status: Campaign["status"] }) {
  const styles: Record<Campaign["status"], React.CSSProperties> = {
    draft: { background: "var(--color-arena)", color: "var(--color-gris-bordo)" },
    active: { background: "var(--color-bordo)", color: "var(--color-hueso)" },
    finished: { background: "var(--color-bordo-oscuro)", color: "var(--color-hueso)" },
  }
  return (
    <span
      className="font-mono uppercase"
      style={{
        fontSize: "var(--fs-micro)",
        letterSpacing: "0.1em",
        borderRadius: 100,
        padding: "3px 12px",
        ...styles[status],
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}

/**
 * Casi todas las gacetillas arrancan con un <h2> que repite el título (en su
 * versión completa). Ese <h2> pasa a ser el H1 de la página y sale del cuerpo:
 * antes el título se leía dos veces seguidas. Si no hay <h2> inicial, el H1 es
 * el título cargado en /admin.
 */
function splitHeadline(html: string, fallback: string): { headline: string; body: string } {
  const m = (html ?? "").match(/^\s*(?:<p>\s*(?:<br\s*\/?>)?\s*<\/p>\s*)*<h2[^>]*>([\s\S]*?)<\/h2>/i)
  const text = m ? htmlToPlainText(m[1]) : ""
  if (!m || !text) return { headline: fallback, body: stripLeadingEmpty(html) }
  return { headline: text, body: stripLeadingEmpty(html.slice(m[0].length)) }
}

/**
 * Prepara el cuerpo para leer: saca los párrafos vacíos que dejan las
 * gacetillas pegadas (abrían huecos dobles) y, si el primer párrafo es todo
 * cursiva o todo negrita (la bajada), lo marca para destacarlo.
 */
function stripLeadingEmpty(html: string): string {
  const clean = (html ?? "").replace(/<p>\s*(?:<br\s*\/?>|&nbsp;)?\s*<\/p>/gi, "").trim()
  const first = clean.match(/^<p>([\s\S]*?)<\/p>/i)
  if (!first) return clean
  // La bajada: un único <em> o <strong> que ocupa todo el párrafo.
  const wrapped = /^<(em|strong)>([\s\S]*)<\/\1>$/i.exec(first[1].trim())
  if (!wrapped || new RegExp(`</${wrapped[1]}>`, "i").test(wrapped[2])) return clean
  return `<p class="article-lead">${first[1]}</p>${clean.slice(first[0].length)}`
}

/** Página detalle de una campaña: header editorial + portada + texto + galería. */
export function CampanaDetail({
  campaign,
  newsletter,
}: {
  campaign: Campaign
  /** Slot server-side (NewsletterSection) que se inserta antes del CTA final. */
  newsletter?: React.ReactNode
}) {
  const images = (campaign.images ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((img) => ({ src: img.url, alt: img.alt || campaign.title }))
  const cover = images[0]
  const { headline, body } = splitHeadline(campaign.content, campaign.title)

  const initial = campaign.brand.trim()[0]?.toUpperCase() ?? "?"
  // Logo del cliente al que pertenece la campaña (derivado de la marca). Si se
  // reconoce, se usa como "foto de perfil"; si no, cae a la inicial en círculo.
  const clientLogo = findClientLogo(campaign.brand)

  return (
    <section className="bg-hueso" style={{ paddingTop: "clamp(104px, 13vh, 140px)" }}>
      {/* Columna de lectura centrada (antes el texto iba pegado a la izquierda
          con media pantalla vacía a la derecha). */}
      <motion.div
        variants={fadeUpStagger}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-3xl px-6"
      >
        <motion.div variants={fadeUp}>
          <Link
            href="/campanas"
            className="group inline-flex min-h-10 items-center gap-2 font-sans text-gris-bordo transition-colors hover:text-bordo"
            style={{ fontSize: "var(--fs-caption)" }}
          >
            <ArrowLeft size={13} strokeWidth={2} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            Todas las campañas
          </Link>
        </motion.div>

        {/* Marca + fecha */}
        <motion.div variants={fadeUp} className="mt-8 flex items-center gap-4">
          {clientLogo ? (
            <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-bordo/10 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={clientLogo}
                alt={`Logo de ${campaign.brand}`}
                style={{ maxWidth: 36, maxHeight: 36, width: "auto", height: "auto", objectFit: "contain" }}
              />
            </div>
          ) : (
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-bordo font-playfair font-bold text-hueso"
              style={{ fontSize: "calc(22px * var(--text-scale))" }}
            >
              {initial}
            </div>
          )}
          <div className="min-w-0">
            <p
              className="font-mono uppercase text-bordo"
              style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.12em" }}
            >
              {campaign.brand}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <span className="font-mono text-gris-bordo/70" style={{ fontSize: "var(--fs-eyebrow)" }}>
                {campaign.date}
              </span>
              {/* Todas las publicadas están activas: el sello solo suma si es otro estado. */}
              {campaign.status !== "active" && <StatusBadge status={campaign.status} />}
            </div>
          </div>
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="mt-8 font-playfair font-bold text-balance text-negro-bordo"
          style={{ fontSize: "calc(clamp(28px, 3.4vw, 42px) * var(--text-scale))", lineHeight: 1.18, letterSpacing: "-0.01em" }}
        >
          {headline}
        </motion.h1>
      </motion.div>

      {/* Portada: la primera foto de la galería, a lo ancho. */}
      {cover && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-10 max-w-5xl px-6 lg:mt-14"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-arena sm:aspect-[16/9]">
            <Image
              src={cover.src}
              alt={cover.alt}
              fill
              preload
              sizes="(max-width: 1072px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        </motion.div>
      )}

      <div className="mx-auto max-w-3xl px-6 pt-10 lg:pt-14" style={{ paddingBottom: images.length > 1 ? 0 : "clamp(64px, 10vh, 112px)" }}>
        <div className="mb-10 h-px w-14 bg-dorado" />
        <RichText html={body} className="rich-content rich-article" />
      </div>

      {/* Galería: con una sola foto ya alcanza la portada. */}
      {images.length > 1 && (
        <div className="mx-auto max-w-5xl px-6" style={{ paddingBottom: "clamp(64px, 10vh, 112px)" }}>
          <CampaignSlideshow campaignName={campaign.brand} images={images} />
        </div>
      )}

      {/* CTA newsletter (MANTENETE AL DÍA) — se inserta antes del CTA final */}
      {newsletter}

      {/* CTA final */}
      <div
        className="relative"
        style={{
          background:
            "radial-gradient(ellipse at 25% 40%, rgba(140,26,53,0.35) 0%, transparent 65%), var(--color-bordo)",
          padding: "80px 0",
        }}
      >
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-7xl mx-auto text-center"
          style={{ padding: "0 clamp(20px, 5vw, 64px)" }}
        >
          <motion.h2
            variants={fadeUp}
            className="font-playfair"
            style={{
              fontSize: "var(--fs-h3)",
              color: "var(--color-hueso)",
              fontStyle: "italic",
              lineHeight: "var(--lh-snug)",
              margin: 0,
            }}
          >
            ¿Tenés una historia para contar?
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="font-sans"
            style={{ fontSize: "var(--fs-body)", color: "var(--color-hueso)", opacity: 0.6, marginTop: 12 }}
          >
            Hablemos de cómo llevarla a los medios.
          </motion.p>
          <motion.div variants={fadeUp}>
            <MotionLink
              href="/#contacto"
              whileHover={{ y: -2 }}
              whileTap={{ scale: tapScale }}
              transition={springSnappy}
              className="font-sans inline-flex items-center gap-2"
              style={{
                marginTop: 32,
                background: "var(--color-hueso)",
                color: "var(--color-bordo)",
                borderRadius: 100,
                padding: "14px 36px",
                fontSize: "var(--fs-caption)",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Conversemos
              <ArrowRight size={14} strokeWidth={2.5} />
            </MotionLink>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
