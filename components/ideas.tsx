"use client"

import { motion } from "motion/react"
import { fadeUp, fadeUpStagger, viewportOnce } from "@/lib/animations"
import { fallbacksFor } from "@/lib/home-schema"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

export function Ideas({ content, scales }: { content?: Record<string, string>; scales?: FieldScaleMap }) {
  const c = { ...fallbacksFor("metodo"), ...content }
  const PASOS = [1, 2, 3, 4, 5].map((n) => ({
    n,
    num: String(n).padStart(2, "0"),
    title: c[`step_${n}_title`] ?? "",
    body: c[`step_${n}_desc`] ?? "",
  }))

  return (
    <section className="bg-hueso-oscuro pt-14 pb-10 md:pt-20 md:pb-14 lg:pt-28 lg:pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">

        {/* ── Header centrado ── */}
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col items-center text-center mb-10 md:mb-14 lg:mb-20"
        >
          <motion.p
            variants={fadeUp}
            className="font-mono uppercase tracking-[0.28em] text-bordo-claro/70 mb-5"
            {...fsStyle(scales?.["metodo.eyebrow"], { fontSize: "var(--fs-eyebrow)" }, "metodo.eyebrow")}
          >
            {c.eyebrow}
          </motion.p>

          <motion.h2
            variants={fadeUp}
            className="font-playfair font-bold text-negro-bordo text-[calc(2.1rem*var(--text-scale))] sm:text-[calc(3rem*var(--text-scale))] lg:text-[calc(3.25rem*var(--text-scale))] leading-[1.1] max-w-[640px]"
            {...fsStyle(scales?.["metodo.title_pre"], undefined, "metodo.title_pre")}
          >
            {c.title_pre}{" "}
            <em className="italic text-bordo-claro">{c.title_accent}</em>
          </motion.h2>
        </motion.div>

        {/* ── Pasos ──
            Mobile/tablet: stepper vertical (número + línea conectora).
            Desktop: línea de tiempo horizontal de 5 columnas sobre un filete
            dorado continuo, así el método se lee de un vistazo. */}
        <motion.ol
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="relative mx-auto max-w-2xl lg:grid lg:max-w-none lg:grid-cols-5 lg:gap-8"
        >
          {/* Filete horizontal de la línea de tiempo (solo desktop). */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 right-0 top-[1.15rem] hidden h-px bg-dorado/40 lg:block"
          />
          {PASOS.map((paso, i) => {
            const isLast = i === PASOS.length - 1
            return (
              <motion.li
                key={paso.num}
                variants={fadeUp}
                className="flex gap-6 sm:gap-8 lg:flex-col lg:gap-0"
              >
                {/* Número + conector */}
                <div className="flex w-12 shrink-0 flex-col items-center lg:w-auto lg:flex-row lg:items-center">
                  <span className="relative font-playfair italic font-bold text-bordo text-[calc(2rem*var(--text-scale))] leading-none lg:bg-hueso-oscuro lg:pr-4">
                    {paso.num}
                  </span>
                  {!isLast && (
                    <div className="my-3 w-px min-h-[2.5rem] flex-1 bg-dorado/50 lg:hidden" />
                  )}
                </div>

                <div className={`flex flex-col gap-1 pt-1 lg:mt-6 lg:gap-2 lg:pt-0 ${isLast ? "" : "pb-8 sm:pb-10 lg:pb-0"}`}>
                  {/* En escritorio cada título reserva dos renglones: así las
                      bajadas de los 5 pasos arrancan a la misma altura aunque
                      un título ocupe una línea y otro dos. */}
                  <h3
                    className="font-sans font-semibold text-negro-bordo text-balance lg:min-h-[2.4em]"
                    {...fsStyle(scales?.[`metodo.step_${paso.n}_title`], { fontSize: "var(--fs-body-lg)", lineHeight: "var(--lh-snug)" }, `metodo.step_${paso.n}_title`)}
                  >
                    {paso.title}
                  </h3>
                  <p
                    className="font-sans text-gris-bordo leading-relaxed"
                    {...fsStyle(scales?.[`metodo.step_${paso.n}_desc`], { fontSize: "var(--fs-caption)" }, `metodo.step_${paso.n}_desc`)}
                  >
                    {paso.body}
                  </p>
                </div>
              </motion.li>
            )
          })}
        </motion.ol>

      </div>
    </section>
  )
}
