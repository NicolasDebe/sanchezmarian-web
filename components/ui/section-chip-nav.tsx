"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

export type ChipNavItem = { id: string; label: string }

/**
 * Índice de secciones fijo bajo el header, para páginas largas en el celular
 * y la tablet (en escritorio, lg+, no se muestra). Una fila de píldoras
 * deslizable: marca en qué sección estás y lleva a cualquiera de un toque.
 *
 * Es `sticky`: hay que montarlo como primer hijo del bloque que recorre
 * (queda pegado mientras ese bloque esté en pantalla y se va con él).
 */
/** Dónde termina el índice cuando está pegado arriba (header + índice). Se
 *  calcula con su `top` de sticky, no con su posición actual: antes de
 *  pegarse está más abajo y los saltos quedaban cortos. */
function stuckBottom(nav: HTMLElement | null): number {
  if (!nav) return 120
  return (parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight
}

export function SectionChipNav({ items, label }: { items: ChipNavItem[]; label: string }) {
  const reduced = useReducedMotion()
  const navRef = useRef<HTMLElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(items[0]?.id ?? "")
  const ids = items.map((i) => i.id).join("|")

  // Sección activa = la última cuyo comienzo ya pasó por debajo del índice.
  useEffect(() => {
    const list = ids.split("|").filter(Boolean)
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const line = stuckBottom(navRef.current) + 24
        let current = list[0] ?? ""
        for (const id of list) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= line) current = id
        }
        setActive(current)
      })
    }
    measure()
    window.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
    }
  }, [ids])

  // La píldora activa se centra en la fila (solo se mueve la fila, no la página).
  useEffect(() => {
    const rail = railRef.current
    const chip = rail?.querySelector<HTMLElement>(`[data-chip="${active}"]`)
    if (!rail || !chip) return
    const left = chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2
    rail.scrollTo({ left: Math.max(0, left), behavior: reduced ? "auto" : "smooth" })
  }, [active, reduced])

  const go = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const offset = stuckBottom(navRef.current) + 12
    const top = el.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" })
    history.replaceState(null, "", `#${id}`)
  }

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className="sticky top-16 z-30 border-b border-dorado/25 bg-hueso/90 backdrop-blur-md md:top-[72px] lg:hidden"
    >
      <div ref={railRef} className="no-scrollbar relative flex gap-2 overflow-x-auto px-5 py-2.5 sm:px-6">
        {items.map((it) => {
          const on = it.id === active
          return (
            <a
              key={it.id}
              href={`#${it.id}`}
              data-chip={it.id}
              onClick={(e) => {
                e.preventDefault()
                go(it.id)
              }}
              aria-current={on ? "location" : undefined}
              className={cn(
                "inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-4 font-sans text-[length:var(--fs-caption)] font-medium transition-colors duration-200",
                on ? "bg-bordo text-hueso" : "border border-bordo/20 bg-hueso text-bordo active:bg-arena",
              )}
            >
              {it.label}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
