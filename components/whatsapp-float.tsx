"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { IconWhatsApp } from "@/components/ui/icon-whatsapp"
import { WHATSAPP_HREF } from "@/lib/constants"
import { OVERLAY_EVENT } from "@/lib/use-scroll-lock"

/**
 * Botón flotante de WhatsApp, global a todo el sitio público (se monta en
 * app/(site)/layout.tsx, que ya excluye /admin y /gracias).
 *
 * - Aparece 1.5s después de cargar (fade + slide-up desde y=20).
 * - Pulso muy sutil (scale 1→1.04→1 cada 4s) que se pausa al hacer hover.
 * - Anillo hueso fino: sin él, el botón bordó desaparecía sobre las secciones
 *   bordó (cierre «Conversemos», footer, hero de casos).
 * - Tooltip "Hablar por WhatsApp" solo en desktop.
 * - En mobile se eleva cuando la <MobileCtaBar> (barra inferior de /servicios y
 *   /sala-de-prensa, visible tras el 50% de scroll) está activa, para no superponerse.
 * - Se esconde mientras haya en pantalla una zona marcada con
 *   `data-wa-float-hide` (cierre «Conversemos», formulario de /contacto,
 *   footer): ahí el WhatsApp ya está ofrecido y el botón tapaba el formulario,
 *   el botón de enviar o los links del pie, sobre todo en el teléfono.
 */
/** Anillo hueso: separa el botón de cualquier fondo, claro u oscuro. */
const RING = "0 0 0 2px rgba(254,252,239,0.9)"

export function WhatsAppFloat() {
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [liftForBar, setLiftForBar] = useState(false)
  const [inContactZone, setInContactZone] = useState(false)
  // Menú o buscador abiertos (a pantalla completa): el botón se esconde.
  const [overlayOpen, setOverlayOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const open = new Set<string>()
    const onOverlay = (e: Event) => {
      const { id, open: isOpen } = (e as CustomEvent<{ id: string; open: boolean }>).detail
      if (isOpen) open.add(id)
      else open.delete(id)
      setOverlayOpen(open.size > 0)
    }
    window.addEventListener(OVERLAY_EVENT, onOverlay)
    return () => window.removeEventListener(OVERLAY_EVENT, onOverlay)
  }, [])

  // Entrada diferida 1.5s tras la carga.
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 1500)
    return () => clearTimeout(t)
  }, [])

  // Réplica de la condición de <MobileCtaBar> para elevar el botón en mobile y
  // que no quede encima de esa barra (solo afecta cuando hay barra: <768px).
  useEffect(() => {
    const onScroll = () => {
      const isMobile = window.matchMedia("(max-width: 767px)").matches
      if (!isMobile) {
        setLiftForBar(false)
        return
      }
      const max = document.documentElement.scrollHeight - window.innerHeight
      const past50 = max > 200 && window.scrollY / max > 0.5
      const nearBottom = max - window.scrollY < 160
      setLiftForBar(past50 && !nearBottom)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Zonas de contacto en pantalla → botón oculto. Se vuelve a buscar en cada
  // cambio de página (el layout, y con él este botón, no se desmonta).
  useEffect(() => {
    let io: IntersectionObserver | undefined
    const raf = requestAnimationFrame(() => {
      const zones = document.querySelectorAll<HTMLElement>("[data-wa-float-hide]")
      if (zones.length === 0) {
        setInContactZone(false)
        return
      }
      const visibles = new Set<Element>()
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) visibles.add(e.target)
            else visibles.delete(e.target)
          }
          setInContactZone(visibles.size > 0)
          // Al desmontarse no llega el hoverEnd: sin esto el pulso quedaba
          // apagado para siempre si el mouse estaba encima al esconderse.
          if (visibles.size > 0) setHovered(false)
        },
        // La zona cuenta recién cuando sube por encima del último 20% de la
        // pantalla (donde vive el botón), no apenas asoma por abajo.
        { rootMargin: "0px 0px -20% 0px" },
      )
      zones.forEach((z) => io!.observe(z))
    })
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [pathname])

  // El pulso se pausa en hover y se desactiva con prefers-reduced-motion.
  const pulsing = mounted && !hovered && !reduced

  return (
    <AnimatePresence>
      {mounted && !inContactZone && !overlayOpen && (
        <motion.a
          href={WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: pulsing ? [1, 1.04, 1] : 1,
          }}
          exit={{ opacity: 0, y: reduced ? 0 : 20 }}
          transition={{
            opacity: { duration: 0.4, ease: "easeOut" },
            y: { duration: 0.4, ease: "easeOut" },
            scale: pulsing
              ? { duration: 4, ease: "easeInOut", repeat: Infinity, repeatDelay: 2 }
              : { duration: 0.2, ease: "easeOut" },
          }}
          whileHover={
            reduced
              ? undefined
              : { scale: 1.05, boxShadow: `${RING}, 0 10px 28px rgba(26,0,8,0.38)` }
          }
          className="fixed z-50 right-5 bottom-5 md:right-6 md:bottom-6 flex h-[52px] w-[52px] items-center justify-center rounded-full text-hueso md:h-14 md:w-14 transition-[bottom] duration-300"
          style={{
            // Sobrescribe el bottom de Tailwind solo al elevarse por la barra mobile.
            bottom: liftForBar ? "calc(20px + 72px)" : undefined,
            background: "var(--color-bordo)",
            boxShadow: `${RING}, 0 6px 20px rgba(26,0,8,0.28)`,
          }}
        >
          <IconWhatsApp size={24} />

          {/* Tooltip — solo desktop, al hacer hover, a la izquierda del botón. */}
          <AnimatePresence>
            {hovered && (
              <motion.span
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 6 }}
                transition={{ duration: 0.15 }}
                className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-hueso px-3 py-1.5 text-bordo shadow-md md:block"
                style={{
                  fontFamily: "var(--font-dm-mono), monospace",
                  fontSize: "var(--fs-eyebrow)",
                }}
              >
                Hablar por WhatsApp
              </motion.span>
            )}
          </AnimatePresence>
        </motion.a>
      )}
    </AnimatePresence>
  )
}
