"use client"

import { Children, useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * Carril deslizable para el celular: en vez de apilar tarjetas largas una
 * debajo de otra (pantallas y pantallas de scroll), pasan de costado con la
 * siguiente asomando, que es la señal de "hay más". Puntos de posición abajo.
 *
 * Desde `md` deja de ser carril y es una grilla común: pasar las columnas en
 * `gridClassName` (p. ej. "md:grid md:grid-cols-2 md:gap-6"). Así el
 * escritorio queda exactamente como estaba.
 *
 * `tone` = color de los puntos según el fondo de la sección.
 */
export function SnapRail({
  children,
  gridClassName,
  itemClassName,
  label,
  tone = "dark",
}: {
  children: ReactNode
  gridClassName?: string
  itemClassName?: string
  /** Nombre del carril para lectores de pantalla ("Servicios", "Casos"…). */
  label: string
  tone?: "dark" | "light"
}) {
  const railRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const count = Children.count(children)

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const first = rail.firstElementChild as HTMLElement | null
        if (!first) return
        const gap = parseFloat(getComputedStyle(rail).columnGap || "0") || 0
        const step = first.getBoundingClientRect().width + gap
        if (step <= 0) return
        // Al final del carril la última tarjeta no llega al borde izquierdo:
        // se la da por activa cuando ya no se puede scrollear más.
        const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4
        const i = atEnd ? count - 1 : Math.round(rail.scrollLeft / step)
        setActive(Math.max(0, Math.min(count - 1, i)))
      })
    }
    rail.addEventListener("scroll", measure, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      rail.removeEventListener("scroll", measure)
    }
  }, [count])

  const goTo = (i: number) => {
    const rail = railRef.current
    const item = rail?.children[i] as HTMLElement | undefined
    if (!rail || !item) return
    const padding = parseFloat(getComputedStyle(rail).paddingLeft) || 0
    rail.scrollTo({ left: item.offsetLeft - padding, behavior: "smooth" })
  }

  return (
    <div>
      <div
        ref={railRef}
        role="region"
        aria-label={label}
        className={cn(
          "no-scrollbar relative -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-6 px-6 pb-1",
          "md:mx-0 md:snap-none md:overflow-visible md:px-0 md:pb-0",
          gridClassName,
        )}
      >
        {Children.map(children, (child) => (
          <div className={cn("w-[86%] max-w-[360px] shrink-0 snap-start md:w-auto md:max-w-none", itemClassName)}>
            {child}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-3 flex items-center justify-center md:hidden">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Ver ${i + 1} de ${count}`}
              aria-current={i === active ? "true" : undefined}
              className="flex h-9 w-7 items-center justify-center"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300",
                  i === active ? "w-5" : "w-1.5",
                  tone === "dark"
                    ? i === active ? "bg-bordo" : "bg-bordo/25"
                    : i === active ? "bg-hueso" : "bg-hueso/35",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
