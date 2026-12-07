"use client"

import { motion } from "motion/react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Instagram, Linkedin } from "@/components/ui/social-icons"
import { TextureCardStyled } from "@/components/ui/texture-card"
import { fadeRight, fadeUp, fadeUpStagger, viewportOnce } from "@/lib/animations"
import { fallbacksFor } from "@/lib/home-schema"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { SOCIAL_LINKS } from "@/lib/constants"

export function Bio({
  content,
  social,
  scales,
}: {
  content?: Record<string, string>
  social?: { instagram: string; linkedin: string }
  scales?: FieldScaleMap
}) {
  const c = { ...fallbacksFor("bio"), ...content }
  // Cada tag conserva su número para armar el fkey (bio.tag_N): así Marian
  // ajusta el tamaño de uno sin tocar los otros.
  const TAGS = [1, 2, 3, 4]
    .map((n) => ({ n, text: c[`tag_${n}`] }))
    .filter((t) => Boolean(t.text))
  const instagramUrl = social?.instagram || SOCIAL_LINKS.instagram
  const linkedinUrl = social?.linkedin || SOCIAL_LINKS.linkedin

  return (
    <section id="bio" className="bg-hueso-oscuro py-[120px] lg:py-[160px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-28 items-center">

        {/* ── IZQUIERDA — foto ── */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: true, margin: "-80px" }}
          className="relative flex justify-center lg:justify-start"
        >
          <div className="relative w-full max-w-[460px]">
            {/* Decorative glow behind photo */}
            <div
              className="absolute -bottom-6 -right-6 w-[70%] h-[70%] rounded-full pointer-events-none"
              style={{
                background: "radial-gradient(circle, rgba(201,168,130,0.18) 0%, transparent 70%)",
                zIndex: 0,
              }}
            />
            <TextureCardStyled className="p-2 relative" style={{ zIndex: 1 }}>
              <div className="relative w-full rounded-[20px] overflow-hidden" style={{ aspectRatio: "3/4" }}>
                <Image
                  src="/images/NAC_4133.jpg"
                  alt="Marian Sánchez — comunicación con propósito"
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  style={{
                    objectFit: "cover",
                    objectPosition: "center top",
                    borderRadius: "12px",
                  }}
                />

                {/* Badge sobre la foto */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute bottom-4 left-4 px-4 py-2 rounded-xl shadow-lg"
                  style={{ backgroundColor: "#66001F" }}
                >
                  <p
                    className="font-mono uppercase tracking-widest leading-none"
                    {...fsStyle(scales?.["bio.badge"], { color: "#FEFCEF", fontSize: "var(--fs-eyebrow)" }, "bio.badge")}
                  >
                    {c.badge}
                  </p>
                </motion.div>
              </div>
            </TextureCardStyled>
          </div>
        </motion.div>

        {/* ── DERECHA — texto ── */}
        <motion.div
          variants={fadeRight}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col gap-6"
        >
          <motion.div
            variants={fadeUpStagger}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="flex flex-col gap-6"
          >
            <motion.p variants={fadeUp} className="font-mono uppercase tracking-[0.25em] text-bordo" {...fsStyle(scales?.["bio.eyebrow"], { fontSize: "var(--fs-eyebrow)" }, "bio.eyebrow")}>
              {c.eyebrow}
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="w-10 h-px bg-dorado"
            />

            <motion.h2
              variants={fadeUp}
              className="font-playfair font-bold text-negro-bordo text-[calc(2rem*var(--text-scale))] sm:text-[calc(2.5rem*var(--text-scale))] lg:text-[calc(2.75rem*var(--text-scale))] leading-[1.15]"
              {...fsStyle(scales?.["bio.title_pre"], undefined, "bio.title_pre")}
            >
              <span className="block">{c.title_pre}</span>{" "}
              <em className="block italic text-bordo">{c.title_accent}</em>
            </motion.h2>

            {/* El fontSize va en CADA párrafo, no solo en el contenedor: los <p>
                salen de HTML sanitizado y no llevan estilo propio, así que
                heredarían un tamaño ya resuelto y el ajuste por campo no los
                movería. Con el token en el wrapper de cada RichText, su
                --text-scale local sí manda. Visualmente idéntico. */}
            <motion.div variants={fadeUp} className="flex flex-col gap-4 font-sans text-gris-bordo leading-[1.8] max-w-[480px]" style={{ fontSize: "var(--fs-body-lg)" }}>
              <RichText html={c.paragraph_1} className="rich-inline" style={{ fontSize: "var(--fs-body-lg)" }} scale={scales?.["bio.paragraph_1"]} fkey="bio.paragraph_1" />
              <RichText html={c.paragraph_2} className="rich-inline" style={{ fontSize: "var(--fs-body-lg)" }} scale={scales?.["bio.paragraph_2"]} fkey="bio.paragraph_2" />
              <RichText html={c.paragraph_3} className="rich-inline" style={{ fontSize: "var(--fs-body-lg)" }} scale={scales?.["bio.paragraph_3"]} fkey="bio.paragraph_3" />
            </motion.div>

            <motion.ul variants={fadeUp} className="flex flex-wrap gap-2">
              {TAGS.map((tag) => (
                <li
                  key={tag.n}
                  className="font-sans px-3 py-1.5 rounded-full border border-bordo/40 text-bordo cursor-default transition-colors duration-200 hover:bg-bordo hover:text-hueso hover:border-bordo"
                  {...fsStyle(scales?.[`bio.tag_${tag.n}`], { fontSize: "var(--fs-eyebrow)" }, `bio.tag_${tag.n}`)}
                >
                  {tag.text}
                </li>
              ))}
            </motion.ul>

            {/* Seguime también — bloque social más prominente del sitio. Jerarquía
                deliberadamente menor que el título y el link "Leer más". */}
            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3">
              <p className="font-mono uppercase tracking-wider text-bordo/70" style={{ fontSize: "var(--fs-eyebrow)" }}>
                Encontrame en
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Marian Sánchez"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-bordo/30 px-5 py-3 font-sans text-negro-bordo transition-all duration-[250ms] ease-out hover:bg-bordo hover:text-hueso"
                  style={{ fontSize: "var(--fs-caption)" }}
                >
                  <Instagram size={16} strokeWidth={1.75} className="shrink-0" />
                  @mariansanchezs
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn de Marian Sánchez"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-bordo/30 px-5 py-3 font-sans text-negro-bordo transition-all duration-[250ms] ease-out hover:bg-bordo hover:text-hueso"
                  style={{ fontSize: "var(--fs-caption)" }}
                >
                  <Linkedin size={16} strokeWidth={1.75} className="shrink-0" />
                  Marian Sánchez
                </a>
              </div>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Link
                href="/mis-valores"
                className="group inline-flex items-center gap-2.5 font-sans font-semibold text-bordo border border-bordo/40 px-5 py-2.5 rounded-full w-fit hover:bg-bordo hover:text-hueso hover:border-bordo transition-all duration-300"
                {...fsStyle(scales?.["bio.link_text"], { fontSize: "var(--fs-caption)" }, "bio.link_text")}
              >
                {c.link_text}
                <ArrowRight
                  size={14}
                  strokeWidth={2}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

      </div>
    </section>
  )
}
