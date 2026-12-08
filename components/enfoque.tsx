"use client"

import { motion } from "motion/react"
import { fadeUp, fadeUpStagger, viewportOnce } from "@/lib/animations"
import { fallbacksFor } from "@/lib/home-schema"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

/**
 * Bloque de enfoque estratégico del home, entre los indicadores y el método.
 * Dos columnas en desktop (titular + remate | párrafos). El orden del DOM es
 * titular → párrafos → remate, que es el de lectura en celular; en desktop la
 * grilla lleva el remate a la columna izquierda.
 */
export function Enfoque({ content, scales }: { content?: Record<string, string>; scales?: FieldScaleMap }) {
  const c = { ...fallbacksFor("enfoque"), ...content }

  return (
    <section className="bg-hueso pb-14 md:pb-20 lg:pb-28">
      <motion.div
        variants={fadeUpStagger}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="mx-auto grid max-w-7xl grid-cols-1 gap-x-20 gap-y-6 border-t border-dorado/30 px-6 pt-12 md:gap-y-8 md:pt-16 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_1fr] lg:px-12 lg:pt-24"
      >
        <motion.h2
          variants={fadeUp}
          className="font-playfair font-bold text-negro-bordo lg:col-start-1 lg:row-start-1"
          {...fsStyle(scales?.["enfoque.title"], { fontSize: "var(--fs-h2)", lineHeight: "var(--lh-snug)", letterSpacing: "-0.01em" }, "enfoque.title")}
        >
          {c.title}
        </motion.h2>

        {/* fontSize en el RichText: los <p> del HTML sanitizado no lo traen y
            heredarían un valor ya resuelto (ver nota en bio.tsx). */}
        <motion.div
          variants={fadeUp}
          className="font-sans leading-[1.8] text-gris-bordo lg:col-start-2 lg:row-span-2 lg:row-start-1"
          style={{ fontSize: "var(--fs-body-lg)" }}
        >
          <RichText html={c.body} className="rich-inline" style={{ fontSize: "var(--fs-body-lg)" }} scale={scales?.["enfoque.body"]} fkey="enfoque.body" />
        </motion.div>

        {c.closing?.trim() ? (
          <motion.p
            variants={fadeUp}
            className="font-playfair italic text-bordo lg:col-start-1 lg:row-start-2"
            {...fsStyle(scales?.["enfoque.closing"], { fontSize: "var(--fs-h3)", lineHeight: "var(--lh-snug)" }, "enfoque.closing")}
          >
            {c.closing}
          </motion.p>
        ) : null}
      </motion.div>
    </section>
  )
}
