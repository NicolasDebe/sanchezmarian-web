"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { MapPin, ArrowRight } from "lucide-react"
import { fallbacksFor } from "@/lib/home-schema"
import { springSnappy } from "@/lib/animations"
import { RichText } from "@/components/ui/RichText"
import { hasHtmlTags, plainToHtml } from "@/lib/rich-text"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { HeroWords, heroSatelliteDelay, useHeroSatellite } from "@/components/ui/hero-reveal"
import heroMarian from "@/public/images/hero-marian.jpg"

/* Coreografía compartida de heros (components/ui/hero-reveal.tsx): el H1
   entra palabra por palabra (blur + subida escalonada) y los satélites
   (pill, eyebrow, subtitle, CTAs) aparecen cuando el título terminó. */

export function Hero({ content, scales }: { content?: Record<string, string>; scales?: FieldScaleMap }) {
  const c = { ...fallbacksFor("hero"), ...content }

  return (
    <>
      <HeroMobile c={c} scales={scales} />
      <HeroDesktop c={c} scales={scales} />
    </>
  )
}

/**
 * Separa el primer bloque del subtítulo (HTML del CMS o texto plano) del
 * resto, para intercalar los botones en el celular. `short` decide si el
 * primer párrafo es lo bastante breve para ir destacado como bajada.
 */
function splitLead(raw?: string): { first: string; rest: string; short: boolean } {
  const html = (raw ?? "").trim()
  if (!html) return { first: "", rest: "", short: false }
  const normalized = hasHtmlTags(html) ? html : plainToHtml(html)
  const end = normalized.search(/<\/(p|ul|ol|blockquote|h[2-4])>/i)
  if (end === -1) return { first: normalized, rest: "", short: plainLength(normalized) <= 180 }
  const close = normalized.indexOf(">", end) + 1
  const first = normalized.slice(0, close)
  const rest = normalized.slice(close).trim()
  return { first, rest, short: plainLength(first) <= 180 }
}

function plainLength(html: string): number {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().length
}

/* ════════════════════════════════════════════════════════════════════════
   MOBILE (md:hidden) — layout dedicado: imagen COMPLETA (aspect 3:2, sin
   crop) con el H1 superpuesto sobre la zona blanca de las cortinas; debajo,
   en flujo normal sobre fondo hueso, la pill + eyebrow + subtitle + CTAs.
   ════════════════════════════════════════════════════════════════════════ */
function HeroMobile({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  const satellite = useHeroSatellite(heroSatelliteDelay(c.h1))
  const lead = splitLead(c.subtitle)

  return (
    <section className="md:hidden bg-hueso">

      {/* BLOQUE 1 — IMAGEN CON H1 SUPERPUESTO */}
      <div className="relative w-full">
        <div className="relative w-full" style={{ aspectRatio: "3 / 2" }}>
          <Image
            src={heroMarian}
            alt="Marian Sánchez — Comunicación estratégica en Mendoza"
            fill
            preload
            quality={90}
            placeholder="blur"
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center center" }}
          />
          {/* Realce sutil hueso→transparent sobre el 60% izquierdo: refuerza el
              contraste del H1 sin oscurecer la foto (la zona ya es clara). */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(254,252,239,0.35) 0%, rgba(254,252,239,0.12) 35%, transparent 60%)",
            }}
          />
        </div>

        {/* H1 ABSOLUTO sobre la zona blanca de las cortinas (izquierda) */}
        <HeroWords
          text={c.h1}
          as="h1"
          className="absolute font-playfair font-bold text-negro-bordo"
          {...fsStyle(scales?.["hero.h1"], {
            top: "50%",
            left: "24px",
            transform: "translateY(-50%)",
            maxWidth: "46%",
            fontSize: "calc(clamp(1.25rem, 5.9vw, 2.4rem) * var(--text-scale))",
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            textShadow: "0 1px 2px rgba(254, 252, 239, 0.6)",
          }, "hero.h1")}
        />
      </div>

      {/* BLOQUE 2 — TEXTO DEBAJO DE LA IMAGEN (satélites del H1).
          Orden pensado para el teléfono: ubicación + eyebrow, el primer
          párrafo del subtítulo como bajada, LOS BOTONES, y recién después el
          resto del subtítulo. Antes los botones quedaban debajo de los cuatro
          párrafos, casi dos pantallas más abajo. Todo el texto sigue a la
          vista: solo cambia el orden. */}
      <div className="flex flex-col px-6 pb-12 pt-7">
        {/* Pill ubicación + eyebrow (opcional) */}
        <motion.div {...satellite(0)} className="flex flex-col items-start gap-4">
          <span
            className="inline-flex items-center gap-2 rounded-full border border-bordo/20 bg-bordo/5 font-mono uppercase text-bordo"
            {...fsStyle(scales?.["hero.location_tag"], {
              fontSize: "var(--fs-eyebrow)",
              letterSpacing: "0.14em",
              padding: "7px 13px",
            }, "hero.location_tag")}
          >
            <MapPin size={12} className="shrink-0" aria-hidden />
            {c.location_tag}
          </span>

          {c.eyebrow?.trim() ? (
            <p
              className="font-mono uppercase text-gris-bordo"
              {...fsStyle(scales?.["hero.eyebrow"], {
                fontSize: "var(--fs-eyebrow)",
                letterSpacing: "0.16em",
                lineHeight: 1.6,
                margin: 0,
              }, "hero.eyebrow")}
            >
              {c.eyebrow}
            </p>
          ) : null}
        </motion.div>

        {/* Bajada: primer párrafo del subtítulo. Si es corto va en Playfair,
            como saludo; si Marian lo alarga, vuelve al cuerpo normal. */}
        <motion.div
          {...satellite(0.1)}
          className={`rich-inline mt-6 ${lead.short ? "font-playfair text-negro-bordo" : "font-sans text-gris-bordo"}`}
          {...fsStyle(scales?.["hero.subtitle"], lead.short
            ? { fontSize: "calc(1.2rem * var(--text-scale))", lineHeight: 1.45 }
            : { fontSize: "var(--fs-body)", lineHeight: 1.7 }, "hero.subtitle")}
        >
          <RichText html={lead.first} className="rich-inline" />
        </motion.div>

        {/* CTAs — lado a lado: primario pill bordó + secundario outline. */}
        <motion.div {...satellite(0.2)} className="mt-6 grid grid-cols-2 gap-3">
          <motion.a
            href={c.cta_primary_link}
            whileTap={{ scale: 0.97 }}
            className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-full bg-bordo px-4 text-center font-sans font-semibold leading-tight text-hueso shadow-[0_10px_24px_-14px_rgba(102,0,31,0.8)]"
            {...fsStyle(scales?.["hero.cta_primary_label"], {
              fontSize: "var(--fs-body)",
              letterSpacing: "0.01em",
            }, "hero.cta_primary_label")}
          >
            {c.cta_primary_label}
            <ArrowRight size={16} aria-hidden className="shrink-0" />
          </motion.a>

          <motion.a
            href={c.cta_secondary_link}
            whileTap={{ scale: 0.97 }}
            className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-bordo/50 bg-transparent px-4 text-center font-sans font-semibold leading-tight text-bordo"
            {...fsStyle(scales?.["hero.cta_secondary_label"], {
              fontSize: "var(--fs-body)",
              letterSpacing: "0.01em",
            }, "hero.cta_secondary_label")}
          >
            {c.cta_secondary_label}
          </motion.a>
        </motion.div>

        {/* Resto del subtítulo, con un filete dorado que lo ata a la bajada. */}
        {lead.rest ? (
          <motion.div
            {...satellite(0.3)}
            className="mt-9 border-l border-dorado/60 pl-5"
            {...fsStyle(scales?.["hero.subtitle"], {
              fontFamily: "var(--font-dm-sans), sans-serif",
              fontSize: "var(--fs-body)",
              lineHeight: 1.75,
              color: "var(--color-gris-bordo)",
            }, "hero.subtitle")}
          >
            <RichText html={lead.rest} className="rich-inline" />
          </motion.div>
        ) : null}
      </div>
    </section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   DESKTOP (hidden md:flex) — foto full-bleed a pantalla completa con overlay
   y texto a la izquierda centrado vertical. La sección mide la pantalla (menos
   el nav) para que los botones entren en el primer pantallazo.
   ════════════════════════════════════════════════════════════════════════ */
function HeroDesktop({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  const satellite = useHeroSatellite(heroSatelliteDelay(c.h1))

  return (
    <section
      className="relative hidden w-full items-center overflow-hidden md:flex"
      // Alto: la pantalla menos el nav (72px), con el piso de siempre. Antes el
      // alto lo daba la foto (1200×800 a lo ancho: 900–1280px) y el texto,
      // centrado en ese alto, dejaba los botones por debajo del primer
      // pantallazo en casi cualquier monitor. El texto va en flujo: si es más
      // largo que la pantalla, la sección crece con él y nunca lo recorta.
      style={{ minHeight: "max(clamp(640px, 80vh, 720px), calc(100vh - 72px))" }}
    >

      {/* CAPA 1: IMAGEN — cubre toda la sección (object-cover anclado arriba:
          la cara de Marian queda siempre a la vista). next/Image con import
          estático: srcset responsivo y blur placeholder, sin CLS (la caja la
          define la sección, no la imagen). */}
      <Image
        src={heroMarian}
        alt="Marian Sánchez — Comunicación estratégica en Mendoza"
        fill
        preload
        quality={90}
        placeholder="blur"
        sizes="100vw"
        className="object-cover object-top"
      />

      {/* CAPA 2: OVERLAY DESKTOP — horizontal */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0.2) 55%, transparent 75%)",
        }}
      />

      {/* CAPA 3: TEXTO — en flujo, centrado vertical, alineado a la izquierda. */}
      <div className="relative w-full py-10 lg:py-12">
        <div className="w-full max-w-7xl mx-auto px-6 lg:px-12">

          <div className="max-w-xl">

            {/* PILL GEOLOCALIZACIÓN — solo en el hero del home */}
            <motion.div
              {...satellite(0)}
              className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 mb-5"
              style={{
                background: "rgba(254,252,239,0.10)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
                border: "1px solid rgba(254,252,239,0.20)",
              }}
            >
              <MapPin size={14} strokeWidth={1.5} className="shrink-0" style={{ color: "#FEFCEF" }} />
              <span
                {...fsStyle(scales?.["hero.location_tag"], {
                  fontFamily: "var(--font-dm-mono), monospace",
                  fontSize: "var(--fs-eyebrow)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#FEFCEF",
                }, "hero.location_tag")}
              >
                {c.location_tag}
              </span>
            </motion.div>

            {/* EYEBROW (opcional) */}
            {c.eyebrow?.trim() ? (
              <motion.p
                {...satellite(0.08)}
                {...fsStyle(scales?.["hero.eyebrow"], {
                  fontFamily: "var(--font-dm-mono), monospace",
                  fontSize: "var(--fs-eyebrow)",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "rgba(254,252,239,0.72)",
                  marginBottom: "18px",
                  maxWidth: "36rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }, "hero.eyebrow")}
              >
                {c.eyebrow}
              </motion.p>
            ) : null}

            {/* H1 */}
            <HeroWords
              text={c.h1}
              as="h1"
              {...fsStyle(scales?.["hero.h1"], {
                fontFamily: "var(--font-playfair-display), serif",
                lineHeight: 1.05,
                color: "#FEFCEF",
                fontWeight: 700,
                margin: "0 0 20px",
                fontSize: "calc(clamp(2rem, 3.8vw, 3.25rem) * var(--text-scale))",
                letterSpacing: "-0.02em",
              }, "hero.h1")}
            />

            {/* DESCRIPCIÓN */}
            <motion.div
              {...satellite(0.15)}
              {...fsStyle(scales?.["hero.subtitle"], {
                fontFamily: "var(--font-dm-sans), sans-serif",
                fontSize: "calc(clamp(0.85rem, 1.35vw, 0.98rem) * var(--text-scale))",
                color: "rgba(254,252,239,0.82)",
                lineHeight: 1.65,
                maxWidth: "520px",
                marginBottom: "26px",
              }, "hero.subtitle")}
              className="hero-copy"
            >
              <RichText html={c.subtitle} className="rich-inline" />
            </motion.div>

            {/* BOTONES — primario (fill --hueso) + secundario (outline).
                Misma altura y curva; la diferencia es solo fill vs outline. */}
            <motion.div
              {...satellite(0.3)}
              className="flex flex-col sm:flex-row gap-3"
            >
              <motion.a
                href={c.cta_primary_link}
                className="group justify-center text-center"
                whileHover={{ scale: 1.02, backgroundColor: "#F0E8D8" }}
                whileTap={{ scale: 0.98 }}
                transition={springSnappy}
                {...fsStyle(scales?.["hero.cta_primary_label"], {
                  backgroundColor: "#FEFCEF",
                  color: "#66001F",
                  padding: "16px 28px",
                  borderRadius: "999px",
                  fontFamily: "var(--font-dm-sans), sans-serif",
                  fontSize: "calc(14px * var(--text-scale))",
                  fontWeight: 600,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  letterSpacing: "0.01em",
                  lineHeight: 1.35,
                }, "hero.cta_primary_label")}
              >
                {c.cta_primary_label}
                <ArrowRight
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </motion.a>

              <motion.a
                href={c.cta_secondary_link}
                className="justify-center text-center"
                whileHover={{
                  backgroundColor: "rgba(254,252,239,0.08)",
                  borderColor: "rgba(254,252,239,1)",
                }}
                whileTap={{ scale: 0.98 }}
                transition={springSnappy}
                {...fsStyle(scales?.["hero.cta_secondary_label"], {
                  backgroundColor: "transparent",
                  color: "#FEFCEF",
                  padding: "16px 28px",
                  borderRadius: "999px",
                  border: "1px solid rgba(254,252,239,0.4)",
                  fontFamily: "var(--font-dm-sans), sans-serif",
                  fontSize: "calc(14px * var(--text-scale))",
                  fontWeight: 500,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  letterSpacing: "0.01em",
                  whiteSpace: "nowrap",
                }, "hero.cta_secondary_label")}
              >
                {c.cta_secondary_label}
              </motion.a>
            </motion.div>

          </div>
        </div>
      </div>

    </section>
  )
}
