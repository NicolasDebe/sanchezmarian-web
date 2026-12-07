"use client"

import { useEffect, useRef, useState } from "react"
import { fallbacksFor } from "@/lib/home-schema"
import { fsStyle, type FieldScale, type FieldScaleMap } from "@/lib/text-size"

/** Pinta los "+" en dorado, estén donde estén: "+10 años", "1 + 4". */
function withGoldPlus(raw: string) {
  return raw.split("+").flatMap((part, i) =>
    i === 0 ? [part] : [<span key={i} className="text-dorado">+</span>, part],
  )
}

function StatItem({
  value,
  label,
  delay,
  numberScale,
  numberFkey,
  labelScale,
  labelFkey,
}: {
  value: string
  label: string
  delay: number
  /** Tamaño/fuente del número y del label, ajustables por separado desde /admin. */
  numberScale?: FieldScale
  numberFkey: string
  labelScale?: FieldScale
  labelFkey: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setVisible(true); io.disconnect() }
      },
      { rootMargin: "-60px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="flex flex-col items-center text-center px-3 py-4 sm:px-6"
      style={{
        opacity: visible ? 1 : 0.35,
        transform: visible ? "translateY(0)" : "translateY(14px)",
        transition: `opacity 0.6s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.6s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
      }}
    >
      {/* El destacado ahora puede ser una frase ("Acompañamiento a medida"):
          tamaño contenido para que entre en cuatro columnas sin desbordar. */}
      <p
        className="font-playfair font-bold text-negro-bordo leading-[1.15] tabular-nums text-balance"
        {...fsStyle(numberScale, { fontSize: "calc(clamp(1.6rem, 2.4vw, 2rem) * var(--text-scale))" }, numberFkey)}
      >
        {withGoldPlus(value)}
      </p>
      <p
        className="mt-3 max-w-[230px] font-sans leading-relaxed text-gris-bordo text-balance"
        {...fsStyle(labelScale, { fontSize: "var(--fs-caption)" }, labelFkey)}
      >
        {label}
      </p>
    </div>
  )
}

export function Stats({
  content,
  scales,
}: {
  content?: Record<string, string>
  scales?: FieldScaleMap
}) {
  const c = { ...fallbacksFor("stats"), ...content }
  const stats = [1, 2, 3, 4].map((n) => ({
    n,
    value: c[`stat_${n}_number`] ?? "",
    label: c[`stat_${n}_label`] ?? "",
  }))

  return (
    <section className="bg-hueso py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <div key={i} className="relative">
              {i < stats.length - 1 && (
                <span className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-14 bg-dorado/30" />
              )}
              <StatItem
                value={stat.value}
                label={stat.label}
                delay={i * 0.1}
                numberScale={scales?.[`stats.stat_${stat.n}_number`]}
                numberFkey={`stats.stat_${stat.n}_number`}
                labelScale={scales?.[`stats.stat_${stat.n}_label`]}
                labelFkey={`stats.stat_${stat.n}_label`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
