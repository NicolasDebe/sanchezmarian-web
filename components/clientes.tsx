"use client"

import { useRef } from "react"
import Image, { type StaticImageData } from "next/image"
import logoCapilla from "@/public/images/logos/logo-capilla-acutis.png"
import logoColegio from "@/public/images/logos/logo-colegio-notarial.png"
import logoBolsa from "@/public/images/logos/logo-bolsa-comercio.png"
import logoPresidente from "@/public/images/logos/logo-presidente.png"
import logoQuienvino from "@/public/images/logos/logo-quienvino.png"
import logoAgrocosecha from "@/public/images/logos/logo-agrocosecha.png"
import logoChakaymanta from "@/public/images/logos/logo-chakaymanta.png"
import logoRegenera from "@/public/images/logos/logo-mendoza-regenera.png"
import logoFuerza from "@/public/images/logos/logo-fuerza-silenciosa.jpg"
import logoMeneo from "@/public/images/logos/logo-meneo.png"
import logoMfmc from "@/public/images/logos/logo-mfmc.png"
import logoChefs from "@/public/images/logos/logo-noche-chefs.webp"
import { motion, useInView } from "motion/react"
import { fallbacksFor } from "@/lib/home-schema"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Imports estáticos (no rutas en texto): la URL final lleva un hash del
 * contenido, así un logo actualizado nunca sale de una copia vieja en caché
 * (con la ruta fija, el optimizador de imágenes seguía sirviendo la versión
 * anterior y el muro se medía con proporciones que ya no existían). Ancho y
 * alto salen del archivo, recortado al logo y sin márgenes blancos.
 *
 * k: ajuste óptico. Un logo macizo (círculo negro, letras gruesas) pesa más que
 * uno de trazo fino al mismo tamaño; k lo compensa para que el muro se lea
 * parejo. 1 = sin ajuste.
 */
const LOGOS: { img: StaticImageData; alt: string; k: number }[] = [
  { img: logoCapilla,     alt: "Capilla Carlo Acutis",         k: 1 },
  { img: logoColegio,     alt: "Colegio Notarial de Mendoza",  k: 1.1 },
  { img: logoBolsa,       alt: "Bolsa de Comercio de Mendoza", k: 0.92 },
  { img: logoPresidente,  alt: "Grupo Presidente",             k: 1 },
  { img: logoQuienvino,   alt: "QuienVino App",                k: 0.9 },
  { img: logoAgrocosecha, alt: "Agrocosecha",                  k: 0.9 },
  { img: logoChakaymanta, alt: "Esc. Vendimia Chakaymanta",    k: 1.05 },
  { img: logoRegenera,    alt: "Cluster Mendoza Regenera",     k: 0.95 },
  { img: logoFuerza,      alt: "Fuerza Silenciosa",            k: 1 },
  { img: logoMeneo,       alt: "Dra. María Elina Meneo",       k: 1.15 },
  { img: logoMfmc,        alt: "María Florencia Mouradian",    k: 0.85 },
  { img: logoChefs,       alt: "La Noche de los Chefs",        k: 0.85 },
]

/** Superficie común (px², en escritorio) y topes del logo dentro de la celda. */
const LOGO_AREA = 9000
const LOGO_MAX_W = 200
const LOGO_MAX_H = 100

/**
 * Ancho del logo en escritorio. Todos ocupan la MISMA superficie (no el mismo
 * alto): con alto fijo, los apaisados ("PRESIDENTE") quedaban como una raya y
 * los cuadrados (escudos, círculos) se veían enormes.
 */
function logoWidth({ img, k }: { img: StaticImageData; k: number }): number {
  const ratio = img.width / img.height
  let width = Math.sqrt(LOGO_AREA * ratio) * k
  if (width > LOGO_MAX_W) width = LOGO_MAX_W
  if (width / ratio > LOGO_MAX_H) width = LOGO_MAX_H * ratio
  return Math.round(width)
}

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
        // --logo-s escala los logos con la celda (2 columnas en el teléfono,
        // 3 en tablet, 4 en escritorio).
        className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-dorado/30 bg-dorado/25 [--logo-s:0.62] sm:grid-cols-3 sm:[--logo-s:0.8] lg:grid-cols-4 lg:[--logo-s:1]"
        aria-label="Marcas acompañadas"
      >
        {LOGOS.map((logo) => (
          <motion.li
            key={logo.alt}
            variants={{
              hidden: { opacity: 0, y: 10 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
            }}
            className="group flex h-[108px] items-center justify-center bg-white px-6 sm:h-[128px] lg:h-[150px] lg:px-10"
          >
            <Image
              src={logo.img}
              alt={logo.alt}
              sizes="(min-width: 1024px) 200px, 130px"
              className="h-auto max-w-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              style={{ width: `calc(${logoWidth(logo)}px * var(--logo-s))` }}
            />
          </motion.li>
        ))}
      </motion.ul>
    </section>
  )
}
