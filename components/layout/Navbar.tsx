"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Menu, X, Mail, MapPin, Search } from "lucide-react"
import { Instagram, Linkedin } from "@/components/ui/social-icons"
import { cn } from "@/lib/utils"
import { NAV_ITEMS, WHATSAPP_HREF, SITE_EMAIL, SOCIAL_LINKS } from "@/lib/constants"
import { Logo } from "@/components/layout/Logo"
import { IconWhatsApp } from "@/components/ui/icon-whatsapp"
import { SearchPanel, prefetchSearchIndex } from "@/components/ui/search-panel"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

export function Navbar({
  content,
  social,
  scales,
}: {
  content?: Record<string, string>
  social?: { instagram: string; linkedin: string }
  scales?: FieldScaleMap
}) {
  // URLs sociales desde el CMS (global/footer); fallback a las constantes.
  const instagramUrl = social?.instagram || SOCIAL_LINKS.instagram
  const linkedinUrl = social?.linkedin || SOCIAL_LINKS.linkedin
  // El texto de cada link puede sobrescribirse desde el CMS (global/nav);
  // si no, usa el label canónico de NAV_ITEMS.
  const navLinks = NAV_ITEMS.map((item) => ({
    label: content?.[item.key] ?? item.label,
    href: item.href,
    // Mismo campo editable que en el footer (global/nav): un solo ajuste de
    // apariencia vale para el link acá arriba y el de abajo.
    fkey: `nav.${item.key}`,
  }))
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  // Para devolverle el foco a la lupa al cerrar el panel (requisito de
  // teclado: el foco no puede quedar perdido en el body).
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const reduced = useReducedMotion()
  // Activo también en las subpáginas: una campaña o una nota del blog marcan
  // su sección en el menú (antes solo la página índice quedaba resaltada).
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)

  // Cierra el menú al cambiar de ruta (navegación por link o atrás/adelante).
  // Se ajusta durante el render (patrón recomendado por React) en vez de con un
  // efecto, que dispara un render extra en cascada.
  const [menuPath, setMenuPath] = useState(pathname)
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setIsMenuOpen(false)
  }

  // Ctrl/Cmd + K abre el buscador desde cualquier página. El panel maneja su
  // propio Esc; acá solo se escucha la apertura.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setIsMenuOpen(false)
        setIsSearchOpen(true)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false)
    searchButtonRef.current?.focus()
  }, [])

  // Esc cierra el menú; bloquea el scroll del body mientras está abierto.
  useEffect(() => {
    if (!isMenuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false)
    }
    document.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [isMenuOpen])

  return (
    <header
      className="sticky top-0 z-50 h-[72px] flex items-center"
      style={{ background: "var(--color-bordo)" }}
    >
      <nav className="w-full max-w-7xl mx-auto px-6 xl:px-12 flex items-center justify-between">
        <Logo variant="negative" height={40} priority />

        <ul className="hidden xl:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative font-sans text-[length:var(--fs-caption)] font-medium transition-colors tracking-wide whitespace-nowrap",
                  "after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:bg-dorado after:transition-transform after:duration-300",
                  isActive(link.href)
                    ? "text-hueso after:scale-x-100"
                    : "text-hueso/65 hover:text-hueso after:scale-x-0 hover:after:scale-x-100"
                )}
                {...fsStyle(scales?.[link.fkey], undefined, link.fkey)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {/* CTA desktop. El header siempre tiene fondo --bordo, así que el botón
              va en variante --hueso/--bordo (consistente con el resto del nav). */}
          <div className="hidden xl:flex items-center gap-3">
            {/* Buscador. NO va con el tratamiento de los íconos sociales
                (--hueso/70 suelto): al lado de Instagram y LinkedIn se leía
                como un ícono más y pasaba desapercibido. Va como control
                propio —borde, fondo y la palabra "Buscar"— para que se
                entienda que es una acción. El atajo Ctrl/Cmd+K sigue
                andando, pero no se muestra como leyenda: quedaba cargado. */}
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => setIsSearchOpen(true)}
              onPointerEnter={prefetchSearchIndex}
              onFocus={prefetchSearchIndex}
              aria-label="Buscar en el sitio"
              title="Buscar (Ctrl + K)"
              className="group flex items-center gap-2 rounded-full border border-hueso/35 bg-hueso/10 px-3.5 text-hueso transition-colors duration-200 hover:border-dorado hover:bg-hueso/20"
              style={{ minHeight: 36 }}
            >
              <Search size={17} strokeWidth={2} className="shrink-0" />
              <span className="font-sans" style={{ fontSize: "var(--fs-caption)" }}>
                Buscar
              </span>
            </button>

            {/* Presencia social (--hueso/70 → opacidad plena + scale al hover):
                secundaria frente al buscador y al CTA, y
                lo primero que sobra cuando el nav se aprieta. Solo desde 2xl;
                abajo siguen en el menú desplegable y en el footer. */}
            <div className="hidden items-center gap-3 2xl:flex">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de Marian Sánchez"
                className="text-hueso/70 transition-all duration-200 hover:text-hueso hover:scale-110"
              >
                <Instagram size={18} strokeWidth={1.75} />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn de Marian Sánchez"
                className="text-hueso/70 transition-all duration-200 hover:text-hueso hover:scale-110"
              >
                <Linkedin size={18} strokeWidth={1.75} />
              </a>
            </div>
            <Link
              href="/#contacto"
              className="rounded-full bg-hueso px-5 py-2.5 font-sans text-[length:var(--fs-caption)] font-semibold text-bordo transition-colors hover:bg-arena"
            >
              Conversemos
            </Link>
          </div>

          {/* Entre md y xl el menú está colapsado: el CTA queda igual a la vista
              (en el teléfono no entra junto al logo; ahí está el WhatsApp). */}
          <Link
            href="/#contacto"
            className="hidden rounded-full bg-hueso px-4 py-2 font-sans text-[length:var(--fs-caption)] font-semibold text-bordo transition-colors hover:bg-arena md:inline-flex xl:hidden"
          >
            Conversemos
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false)
              setIsSearchOpen(true)
            }}
            onTouchStart={prefetchSearchIndex}
            onPointerEnter={prefetchSearchIndex}
            className="xl:hidden flex items-center justify-center min-h-11 min-w-11 text-hueso transition-colors"
            aria-label="Buscar en el sitio"
          >
            <Search size={23} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="xl:hidden flex items-center justify-center min-h-11 min-w-11 -mr-2 text-hueso/70 hover:text-hueso transition-colors"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop: un tap fuera del panel cierra el menú. */}
            <motion.button
              type="button"
              aria-label="Cerrar menú"
              tabIndex={-1}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.13 } }}
              transition={{ duration: reduced ? 0 : 0.22 }}
              onClick={() => setIsMenuOpen(false)}
              className="xl:hidden fixed inset-0 top-[72px] z-40 cursor-default bg-black/30"
            />
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: reduced ? 0 : -8 }}
              animate={{ opacity: 1, y: 0 }}
              // Salida ~60% de la entrada (criterio exit-faster-than-enter).
              exit={{ opacity: 0, y: reduced ? 0 : -8, transition: { duration: reduced ? 0 : 0.13 } }}
              transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.7 }}
              className="xl:hidden absolute top-full inset-x-0 z-50 border-t border-hueso/10 px-6 pb-6 pt-2 shadow-xl shadow-black/20"
              style={{ background: "var(--color-bordo)" }}
            >
              <ul className="flex flex-col">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={cn(
                        "flex min-h-12 items-center gap-3 font-sans text-[length:var(--fs-body-lg)] font-medium transition-colors",
                        isActive(link.href) ? "text-hueso" : "text-hueso/65"
                      )}
                      {...fsStyle(scales?.[link.fkey], undefined, link.fkey)}
                    >
                      {link.label}
                      {isActive(link.href) && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-dorado" />}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Accesos de contacto directo */}
              <div className="mt-5 flex flex-col gap-3 border-t border-hueso/10 pt-6">
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-hueso py-3.5 font-sans text-[length:var(--fs-body-lg)] font-semibold text-bordo transition-colors active:bg-arena"
                >
                  <IconWhatsApp size={20} />
                  Conversemos por WhatsApp
                </a>
                <a
                  href={`mailto:${SITE_EMAIL}`}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full border border-hueso/40 py-3.5 font-sans text-[length:var(--fs-body-lg)] font-medium text-hueso transition-colors active:bg-hueso/10"
                >
                  <Mail size={18} strokeWidth={1.5} />
                  Escribime por email
                </a>
                <p className="flex items-center justify-center gap-1.5 pt-1 font-sans text-[length:var(--fs-eyebrow)] text-hueso/70">
                  <MapPin size={13} strokeWidth={1.5} />
                  Mendoza, Argentina
                </p>
              </div>

              {/* Presencia social en el menú mobile, al final, tras divisoria dorada. */}
              <div className="mt-5 flex items-center justify-center gap-8 border-t border-dorado/30 pt-4">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Marian Sánchez"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 font-sans text-[length:var(--fs-caption)] text-hueso/80 transition-colors hover:text-hueso"
                >
                  <Instagram size={18} strokeWidth={1.5} className="shrink-0" />
                  Instagram
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn de Marian Sánchez"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 font-sans text-[length:var(--fs-caption)] text-hueso/80 transition-colors hover:text-hueso"
                >
                  <Linkedin size={18} strokeWidth={1.5} className="shrink-0" />
                  LinkedIn
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SearchPanel open={isSearchOpen} onClose={closeSearch} />
    </header>
  )
}
