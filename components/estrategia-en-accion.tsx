"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { fadeUp, fadeUpStagger, viewportOnce } from "@/lib/animations"
import { fallbacksFor } from "@/lib/casos-schema"
import { findClientLogo } from "@/lib/client-logos"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { SnapRail } from "@/components/ui/snap-rail"

const PARTES = [
  { key: "desafio", label: "Desafío" },
  { key: "estrategia", label: "Estrategia" },
  { key: "impacto", label: "Impacto" },
] as const

/**
 * «Estrategia en acción»: tres fichas Desafío / Estrategia / Impacto.
 * Todo el copy sale de casos_de_exito/estrategia; el logo se deduce del nombre
 * del cliente (sin el paréntesis aclaratorio).
 */
export function EstrategiaEnAccion({
  content,
  scales,
}: {
  content?: Record<string, string>
  scales?: FieldScaleMap
}) {
  const c = { ...fallbacksFor("estrategia"), ...content }

  return (
    <section className="bg-bordo py-14 md:py-[100px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <motion.div variants={fadeUpStagger} initial="hidden" whileInView="visible" viewport={viewportOnce}>
          <motion.p
            variants={fadeUp}
            className="font-mono uppercase text-dorado"
            {...fsStyle(scales?.["estrategia.eyebrow"], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em" }, "estrategia.eyebrow")}
          >
            {c.eyebrow}
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="mt-4 font-playfair font-bold text-hueso"
            {...fsStyle(scales?.["estrategia.title"], { fontSize: "var(--fs-h2)", lineHeight: "var(--lh-tight)" }, "estrategia.title")}
          >
            {c.title}
          </motion.h2>
        </motion.div>

        {/* Celular: las 3 fichas pasan de costado (carril deslizable); antes
            apiladas sumaban casi tres pantallas. Desde md, como siempre. */}
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-8 md:mt-12"
        >
          <SnapRail label="Casos representativos" tone="light" gridClassName="md:grid md:grid-cols-1 md:gap-6 lg:grid-cols-3">
          {[1, 2, 3].map((n) => {
            const name = c[`caso_${n}_name`] ?? ""
            const logo = findClientLogo(name.replace(/\(.*?\)/g, ""))
            return (
              <motion.article key={n} variants={fadeUp} className="flex h-full flex-col rounded-2xl bg-hueso p-6 md:p-8">
                <div className="flex min-h-[56px] items-center justify-between gap-4">
                  <span className="font-mono uppercase text-bordo/70" style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em" }}>
                    {`Caso 0${n}`}
                  </span>
                  {logo ? (
                    <Image
                      src={logo}
                      alt=""
                      width={120}
                      height={56}
                      // multiply: el fondo blanco del archivo se funde con el
                      // hueso de la tarjeta (si no, queda un recuadro blanco).
                      className="mix-blend-multiply"
                      style={{ width: "auto", height: "auto", maxWidth: 120, maxHeight: 56, objectFit: "contain" }}
                    />
                  ) : null}
                </div>
                <h3
                  className="mt-5 font-playfair font-bold text-negro-bordo"
                  {...fsStyle(scales?.[`estrategia.caso_${n}_name`], { fontSize: "var(--fs-lead)", lineHeight: 1.2 }, `estrategia.caso_${n}_name`)}
                >
                  {name}
                </h3>
                <dl className="mt-6 flex flex-col gap-5">
                  {PARTES.map((parte) => (
                    <div key={parte.key} className="border-t border-dorado/40 pt-4">
                      <dt className="font-mono uppercase text-bordo" style={{ fontSize: "var(--fs-micro)", letterSpacing: "0.18em" }}>
                        {parte.label}
                      </dt>
                      <dd className="mt-2">
                        <RichText
                          html={c[`caso_${n}_${parte.key}`]}
                          className="rich-inline font-sans text-gris-bordo"
                          style={{ fontSize: "var(--fs-caption)", lineHeight: 1.7 }}
                          scale={scales?.[`estrategia.caso_${n}_${parte.key}`]}
                          fkey={`estrategia.caso_${n}_${parte.key}`}
                        />
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.article>
            )
          })}
          </SnapRail>
        </motion.div>
      </div>
    </section>
  )
}
