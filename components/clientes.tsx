"use client"

import { useRef } from "react"
import Image from "next/image"
import { motion, useInView } from "motion/react"
import { fallbacksFor } from "@/lib/home-schema"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

const EASE = [0.22, 1, 0.36, 1] as const

const LOGOS = [
  { src: "/images/logos/logo-capilla-acutis.png",    alt: "Capilla Carlo Acutis" },
  { src: "/images/logos/logo-colegio-notarial.png",  alt: "Colegio Notarial de Mendoza" },
  { src: "/images/logos/logo-bolsa-comercio.png",    alt: "Bolsa de Comercio de Mendoza" },
  { src: "/images/logos/logo-presidente.png",        alt: "Grupo Presidente" },
  { src: "/images/logos/logo-quienvino.png",         alt: "QuienVino App" },
  { src: "/images/logos/logo-agrocosecha.png",       alt: "Agrocosecha" },
  { src: "/images/logos/logo-chakaymanta.png",       alt: "Esc. Vendimia Chakaymanta" },
  { src: "/images/logos/logo-mendoza-regenera.png",  alt: "Cluster Mendoza Regenera" },
  { src: "/images/logos/logo-fuerza-silenciosa.jpg", alt: "Fuerza Silenciosa" },
  { src: "/images/logos/logo-meneo.png",             alt: "Dra. María Elina Meneo" },
  { src: "/images/logos/logo-mfmc.png",              alt: "María Florencia Mouradian" },
  { src: "/images/logos/logo-noche-chefs.webp",      alt: "La Noche de los Chefs" },
]

export function Clientes({
  content,
  scales,
}: {
  content?: Record<string, string>
  scales?: FieldScaleMap
}) {
  const c = { ...fallbacksFor("clientes"), ...content }
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <section
      ref={ref}
      className="overflow-hidden px-6 lg:px-12"
      style={{
        background: "#FFFFFF",
        paddingTop: "clamp(60px, 6vw, 80px)",
        paddingBottom: "clamp(60px, 6vw, 80px)",
        borderTop: "1px solid rgba(201, 168, 130, 0.3)",
        borderBottom: "1px solid rgba(201, 168, 130, 0.3)",
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.65, ease: EASE }}
        className="text-center mb-10 lg:mb-12"
      >
        <p
          className="font-mono uppercase mb-3"
          {...fsStyle(scales?.["clientes.eyebrow"], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.15em", color: "var(--color-bordo, #66001F)" }, "clientes.eyebrow")}
        >
          {c.eyebrow}
        </p>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={isInView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.55, ease: EASE, delay: 0.2 }}
          className="mx-auto mb-5"
          style={{
            width: 40,
            height: 1,
            background: "var(--color-dorado, #C9A882)",
            transformOrigin: "center",
          }}
        />
        <h2
          className="font-playfair font-bold leading-[1.15] mb-3"
          {...fsStyle(scales?.["clientes.title_pre"], { fontSize: "var(--fs-h2)", color: "var(--color-negro-bordo)" }, "clientes.title_pre")}
        >
          {c.title_pre}{" "}
          <em style={{ fontStyle: "italic", color: "var(--color-bordo, #66001F)" }}>
            {c.title_accent}
          </em>
        </h2>
        <p
          className="mx-auto max-w-[560px] font-sans leading-relaxed"
          {...fsStyle(scales?.["clientes.description"], { fontSize: "var(--fs-caption)", color: "var(--color-gris-bordo)" }, "clientes.description")}
        >
          {c.description}
        </p>
      </motion.div>

      {/* Muro de logos: los 12 a la vista (antes rotaban de a 3 y había que
          esperar para ver quiénes eran). Grilla con filetes finos, celdas
          blancas del mismo alto y logos contenidos en una caja común. */}
      <motion.ul
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04, delayChildren: 0.25 } } }}
        className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-dorado/30 bg-dorado/25 sm:grid-cols-3 lg:grid-cols-4"
        aria-label="Marcas acompañadas"
      >
        {LOGOS.map((logo) => (
          <motion.li
            key={logo.src}
            variants={{
              hidden: { opacity: 0, y: 10 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
            }}
            className="group flex h-[108px] items-center justify-center bg-white px-6 sm:h-[128px] lg:h-[150px] lg:px-10"
          >
            <Image
              src={logo.src}
              alt={logo.alt}
              width={200}
              height={110}
              sizes="(min-width: 1024px) 200px, 140px"
              className="h-auto max-h-[64px] w-auto max-w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.04] sm:max-h-[76px] lg:max-h-[92px]"
            />
          </motion.li>
        ))}
      </motion.ul>
    </section>
  )
}
