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

/**
 * Separa el número de su unidad: "+660 coberturas" → ["+660", "coberturas"].
 * La unidad va más chica e itálica al lado del número (jerarquía clásica de
 * cifra + unidad) y así el destacado entra en una línea. Si no hay unidad
 * ("1 + 4") o no empieza con cifra, devuelve el texto entero.
 */
function splitUnit(raw: string): [string, string] {
  const m = raw.trim().match(/^([+\-−]?\s*[\d.,]+(?:\s*[+x×]\s*[\d.,]+)*\s*%?)\s+(\p{L}.*)$/u)
  return m ? [m[1], m[2]] : [raw, ""]
}

// Tamaños base del destacado (sin la escala: la suma el propio <p>, que es el
// que se ajusta por campo desde /admin).
const NUMBER_SIZE = "clamp(2.25rem, 3.6vw, 3.25rem)"
const PHRASE_SIZE = "clamp(1.3rem, 1.9vw, 1.7rem)"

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

  // Un destacado sin dígitos ("Acompañamiento a medida") es una frase: va un
  // escalón más chico para que ocupe el mismo alto que los números.
  const isPhrase = !/\d/.test(value)
  const [figure, unit] = splitUnit(value)

  return (
    <div
      ref={ref}
      className="flex h-full flex-col items-center text-center px-2 py-6 sm:px-6 md:py-7 lg:py-2"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: `opacity 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}s, transform 0.7s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
      }}
    >
      {/* Caja de alto mínimo común (medida en el tamaño del número) con el
          destacado apoyado abajo: los detalles de las cuatro columnas quedan
          alineados aunque uno sea frase o el número parta en dos líneas. */}
      <div className="flex min-h-[2.2em] items-end justify-center lg:min-h-[1.3em]" style={{ fontSize: NUMBER_SIZE }}>
        <p
          className="font-playfair font-bold text-negro-bordo leading-[1.1] tabular-nums text-balance"
          {...fsStyle(numberScale, { fontSize: `calc(${isPhrase ? PHRASE_SIZE : NUMBER_SIZE} * var(--text-scale))`, letterSpacing: "-0.01em" }, numberFkey)}
        >
          {withGoldPlus(figure)}
          {/* Unidad: debajo de la cifra en celular/tablet (columnas angostas,
              todas iguales); al lado en escritorio. */}
          {unit ? (
            <span className="mt-1 block font-normal italic text-bordo lg:ml-[0.3em] lg:mt-0 lg:inline" style={{ fontSize: "0.5em", letterSpacing: 0 }}>
              {unit}
            </span>
          ) : null}
        </p>
      </div>
      <span aria-hidden className="my-3 h-px w-6 bg-dorado/60 md:my-4" />
      <p
        className="max-w-[220px] font-sans leading-relaxed text-gris-bordo text-balance"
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
    <section className="bg-hueso py-8 md:py-12 lg:py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Mobile: 2×2 con una cruz de filetes dorados entre celdas. Desktop: 4 columnas
            separadas por filetes verticales. */}
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={[
                "relative",
                i % 2 === 0 ? "border-r border-dorado/30 lg:border-r-0" : "",
                i < 2 ? "border-b border-dorado/30 lg:border-b-0" : "",
              ].join(" ")}
            >
              {i < stats.length - 1 && (
                <span className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-20 bg-dorado/30" />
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
