"use client"

import { motion } from "motion/react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import {
  fadeUp, fadeLeft,
  fadeUpStagger, viewportOnce,
} from "@/lib/animations"
import { fallbacksFor } from "@/lib/mis-valores-schema"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { HeroWords, heroNextLineDelay, heroSatelliteDelay, useHeroSatellite } from "@/components/ui/hero-reveal"
import heroValores from "@/public/images/NAC_4208.jpg"

/* ═══════════════════════════════════════════════════════════════
   HERO EDITORIAL — título palabra por palabra + satélites
   (coreografía compartida en components/ui/hero-reveal.tsx)
═══════════════════════════════════════════════════════════════ */
function HeroEditorial({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  const satellite = useHeroSatellite(heroSatelliteDelay(c.h1_pre, c.h1_accent))

  return (
    <section style={{ position: "relative", width: "100%", overflow: "hidden" }}>

      <Image
        src={heroValores}
        alt="Marian Sánchez en su espacio de trabajo"
        preload
        placeholder="blur"
        sizes="100vw"
        // Celular: encuadre vertical 4:5 centrado en Marian (está a la derecha
        // de la foto); apaisada quedaba una franja de 250px con ella diminuta.
        // Desde sm, la foto entera como siempre.
        className="max-h-[70vh] object-cover object-[80%_center] max-sm:aspect-[4/5] sm:max-h-[90vh] sm:object-top"
        style={{
          width: "100%",
          height: "auto",
          display: "block",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          // Doble velo: de abajo hacia arriba y desde la izquierda. La foto es
          // muy clara abajo a la izquierda (ventanal, piso) y el título blanco
          // quedaba casi sin contraste sobre ella.
          background:
            "linear-gradient(180deg, transparent 38%, rgba(0,0,0,0.5) 72%, rgba(0,0,0,0.78) 100%), linear-gradient(90deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.12) 45%, transparent 65%)",
        }}
      />

      <div
        className="pt-5 sm:pt-0 px-5 sm:px-[clamp(20px,5vw,64px)] pb-8 sm:pb-[clamp(32px,6vh,64px)]"
        style={{ position: "absolute", bottom: 0, left: 0, right: 0 }}
      >
        <div>

          {c.eyebrow?.trim() ? (
            <motion.p
              {...satellite(0)}
              {...fsStyle(scales?.["hero.eyebrow"], {
                fontFamily: "var(--font-dm-mono), monospace",
                fontSize: "var(--fs-eyebrow)",
                letterSpacing: ".15em",
                textTransform: "uppercase",
                color: "rgba(254,252,239,0.8)",
                marginBottom: "14px",
              }, "hero.eyebrow")}
            >
              {c.eyebrow}
            </motion.p>
          ) : null}

          <h1
            aria-label={`${c.h1_pre} ${c.h1_accent}`}
            {...fsStyle(scales?.["hero.h1_pre"], {
              fontFamily: "var(--font-playfair-display), serif",
              color: "#FEFCEF",
              fontWeight: 700,
              margin: 0,
              textShadow: "0 1px 28px rgba(0,0,0,0.3)",
            }, "hero.h1_pre")}
          >
            <HeroWords
              text={c.h1_pre}
              as="span"
              ariaHidden
              style={{ display: "block", fontSize: "calc(clamp(1.3rem, 3vw, 2.2rem) * var(--text-scale))", fontWeight: 600, opacity: 0.92 }}
            />{" "}
            <HeroWords
              text={c.h1_accent}
              as="em"
              ariaHidden
              delay={heroNextLineDelay(c.h1_pre)}
              style={{ display: "block", fontSize: "calc(clamp(2rem, 5vw, 4rem) * var(--text-scale))", fontStyle: "italic", lineHeight: "var(--lh-tight)" }}
            />
          </h1>

          <motion.div {...satellite(0.1)}>
            <RichText
              html={c.description}
              className="rich-inline font-sans"
              scale={scales?.["hero.description"]}
              fkey="hero.description"
              style={{
                fontSize: "var(--fs-body-lg)",
                lineHeight: "var(--lh-base)",
                color: "rgba(254,252,239,0.92)",
                maxWidth: 440,
                marginTop: 14,
                textShadow: "0 1px 18px rgba(0,0,0,0.35)",
              }}
            />
          </motion.div>

        </div>
      </div>

    </section>
  )
}

/* ═══════════════════════════════════════════════════════════════
   BIO — 3 párrafos
═══════════════════════════════════════════════════════════════ */
function BioSection({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  return (
    <section className="bg-hueso py-16 md:py-[120px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="max-w-[760px] flex flex-col gap-8">
          <motion.p
            className="font-playfair font-bold text-negro-bordo text-[calc(28px*var(--text-scale))] sm:text-[calc(32px*var(--text-scale))] lg:text-[calc(36px*var(--text-scale))] leading-[1.3]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            {...fsStyle(scales?.["bio.paragraph_1_pre"], undefined, "bio.paragraph_1_pre")}
          >
            {c.paragraph_1_pre}{" "}
            <em className="italic text-bordo">{c.paragraph_1_accent}</em>
          </motion.p>

          <motion.div
            className="font-sans text-gris-bordo leading-[1.7]"
            {...fsStyle(scales?.["bio.paragraph_2"], { fontSize: "var(--fs-body-lg)" }, "bio.paragraph_2")}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <RichText html={c.paragraph_2} className="rich-inline" />
          </motion.div>

          <motion.div
            className="font-sans text-gris-bordo leading-[1.7]"
            {...fsStyle(scales?.["bio.paragraph_3"], { fontSize: "var(--fs-body-lg)" }, "bio.paragraph_3")}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <RichText html={c.paragraph_3} className="rich-inline" />
          </motion.div>

          <motion.p
            className="font-mono text-gris-bordo/60 mt-2 text-right"
            {...fsStyle(scales?.["bio.signature"], { fontSize: "var(--fs-eyebrow)" }, "bio.signature")}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {c.signature}
          </motion.p>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════════
   PILARES
═══════════════════════════════════════════════════════════════ */
function PilaresSection({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  const pilares = [1, 2, 3, 4, 5].map((n) => ({
    n,
    num: String(n).padStart(2, "0"),
    titulo: c[`pilar_${n}_title`] ?? "",
    descripcion: c[`pilar_${n}_desc`] ?? "",
  }))

  return (
    <section className="bg-hueso-oscuro py-16 md:py-[120px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">

        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-16"
        >
          <motion.p variants={fadeUp} className="font-mono uppercase tracking-[0.25em] text-bordo mb-4" {...fsStyle(scales?.["pilares.eyebrow"], { fontSize: "var(--fs-micro)" }, "pilares.eyebrow")}>
            {c.eyebrow}
          </motion.p>
          <motion.div variants={fadeUp} className="w-10 h-px bg-dorado mb-6" />
          <motion.h2 variants={fadeUp} className="font-playfair font-bold text-negro-bordo text-[calc(clamp(28px,7vw,40px)*var(--text-scale))] leading-[1.1] mb-4" {...fsStyle(scales?.["pilares.title_pre"], undefined, "pilares.title_pre")}>
            {c.title_pre}{" "}
            <em className="italic text-bordo">{c.title_accent}</em>
          </motion.h2>
          <motion.div variants={fadeUp} className="font-sans text-gris-bordo max-w-[480px] leading-relaxed" {...fsStyle(scales?.["pilares.intro"], { fontSize: "var(--fs-caption)" }, "pilares.intro")}>
            <RichText html={c.intro} className="rich-inline" />
          </motion.div>
        </motion.div>

        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {pilares.map((pilar) => (
            <motion.div
              key={pilar.num}
              variants={fadeUp}
              className="group pt-8 cursor-default"
            >
              <div className="w-full h-px bg-dorado/20 mb-8" />
              <span className="block font-mono text-bordo opacity-75 group-hover:opacity-100 transition-opacity duration-300 mb-3" style={{ fontSize: "var(--fs-micro)" }}>
                {pilar.num}
              </span>
              <p className="font-playfair font-bold text-negro-bordo leading-[1.15] mb-3 transition-transform duration-300 ease-out group-hover:-translate-y-1" {...fsStyle(scales?.[`pilares.pilar_${pilar.n}_title`], { fontSize: "var(--fs-lead)" }, `pilares.pilar_${pilar.n}_title`)}>
                {pilar.titulo}
              </p>
              <RichText
                html={pilar.descripcion}
                className="rich-inline font-sans text-gris-bordo leading-[1.7]"
                style={{ fontSize: "var(--fs-body)" }}
                scale={scales?.[`pilares.pilar_${pilar.n}_desc`]}
                fkey={`pilares.pilar_${pilar.n}_desc`}
              />
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════════
   CIERRE
═══════════════════════════════════════════════════════════════ */
function CierreSection({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  return (
    <section className="bg-hueso py-16 md:py-[120px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div
          variants={fadeLeft}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-[760px]"
        >
          <RichText
            html={c.paragraph}
            className="rich-inline font-playfair text-negro-bordo text-[calc(22px*var(--text-scale))] sm:text-[calc(26px*var(--text-scale))] leading-[1.5] mb-10"
            scale={scales?.["cierre.paragraph"]}
            fkey="cierre.paragraph"
          />
          <Link
            href="/#contacto"
            className="group inline-flex items-center gap-2 bg-bordo text-hueso font-sans font-semibold px-4.5 sm:px-8 py-4 rounded-full hover:bg-bordo-claro active:scale-[0.98] transition-all"
            {...fsStyle(scales?.["cierre.button_text"], { fontSize: "var(--fs-body)" }, "cierre.button_text")}
          >
            {/* La flecha escrita a mano en el texto («Conversemos →») se
                reemplaza por el mismo ícono que usan el resto de los botones. */}
            {c.button_text.replace(/\s*(→|->)\s*$/, "")}
            <ArrowRight size={16} strokeWidth={2} aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════════════════════════
   EXPORT
═══════════════════════════════════════════════════════════════ */
export function MisValoresSections({
  content,
  scales,
}: {
  content?: {
    hero?: Record<string, string>
    bio?: Record<string, string>
    pilares?: Record<string, string>
    cierre?: Record<string, string>
  }
  scales?: FieldScaleMap
}) {
  return (
    <>
      <HeroEditorial c={{ ...fallbacksFor("hero"), ...content?.hero }} scales={scales} />
      <BioSection c={{ ...fallbacksFor("bio"), ...content?.bio }} scales={scales} />
      <PilaresSection c={{ ...fallbacksFor("pilares"), ...content?.pilares }} scales={scales} />
      <CierreSection c={{ ...fallbacksFor("cierre"), ...content?.cierre }} scales={scales} />
    </>
  )
}
