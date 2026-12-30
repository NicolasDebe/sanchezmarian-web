"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { ArrowUpRight } from "lucide-react"
import { fadeUp, fadeUpStagger, viewportOnce } from "@/lib/animations"
import { findClient } from "@/lib/client-logos"
import type { RecentNote } from "@/lib/recientes"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { formatPostDate } from "@/lib/types/blog"
import { SnapRail } from "@/components/ui/snap-rail"

/**
 * «Lo más reciente»: las últimas notas publicadas sobre los clientes activos.
 * La selección (cuántas, de quién y en qué orden) llega hecha: lib/recientes.ts.
 */
export function LoMasReciente({
  title,
  notes,
  scales,
}: {
  title: string
  notes: RecentNote[]
  scales?: FieldScaleMap
}) {
  if (notes.length === 0) return null

  return (
    <section className="bg-bordo py-14 md:py-[100px]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="font-playfair font-bold text-hueso"
          {...fsStyle(scales?.["recientes.title"], { fontSize: "var(--fs-h2)", lineHeight: "var(--lh-tight)" }, "recientes.title")}
        >
          {title}
        </motion.h2>

        {/* Celular: pasan de costado (carril deslizable). Desde md, grilla. */}
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-8 md:mt-12"
        >
          <SnapRail label="Notas más recientes" tone="light" gridClassName="md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {notes.map(({ client, clipping }) => {
              const known = findClient(client.name)
              const name = known?.name ?? client.name
              const logo = known?.logo ?? client.logo_url
              return (
                <motion.a
                  key={clipping.id}
                  variants={fadeUp}
                  href={clipping.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col rounded-2xl bg-hueso p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hueso md:p-8"
                >
                  <span className="flex min-h-[56px] items-center">
                    {logo ? (
                      <Image
                        src={logo}
                        alt={name}
                        width={140}
                        height={56}
                        // multiply: el fondo blanco del archivo se funde con el
                        // hueso de la tarjeta (si no, queda un recuadro blanco).
                        className="mix-blend-multiply"
                        style={{ width: "auto", height: "auto", maxWidth: 140, maxHeight: 56, objectFit: "contain" }}
                      />
                    ) : (
                      <span className="font-playfair text-bordo" style={{ fontSize: "var(--fs-lead)" }}>{name}</span>
                    )}
                  </span>
                  <h3 className="mt-5 font-playfair font-bold text-negro-bordo" style={{ fontSize: "var(--fs-lead)", lineHeight: 1.3 }}>
                    {clipping.title}
                  </h3>
                  <span className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-6">
                    <span className="font-mono uppercase text-bordo" style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.1em" }}>
                      {clipping.medium}
                    </span>
                    <time dateTime={clipping.published_at} className="font-sans text-gris-bordo" style={{ fontSize: "var(--fs-caption)" }}>
                      {formatPostDate(clipping.published_at)}
                    </time>
                  </span>
                  <span
                    className="mt-5 inline-flex items-center gap-1.5 border-t border-dorado/40 pt-4 font-sans font-semibold text-bordo"
                    style={{ fontSize: "var(--fs-caption)" }}
                  >
                    Leer la nota
                    <ArrowUpRight size={15} strokeWidth={2} aria-hidden className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    <span className="sr-only">(se abre en otra pestaña)</span>
                  </span>
                </motion.a>
              )
            })}
          </SnapRail>
        </motion.div>
      </div>
    </section>
  )
}
