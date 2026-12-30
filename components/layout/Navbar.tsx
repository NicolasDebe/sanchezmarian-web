"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { X, Mail, MapPin, Search, ArrowRight } from "lucide-react"
import { Instagram, Linkedin } from "@/components/ui/social-icons"
import { cn } from "@/lib/utils"
import { NAV_ITEMS, WHATSAPP_HREF, SITE_EMAIL, SOCIAL_LINKS } from "@/lib/constants"
import { Logo } from "@/components/layout/Logo"
import { IconWhatsApp } from "@/components/ui/icon-whatsapp"
import { SearchPanel, prefetchSearchIndex } from "@/components/ui/search-panel"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { useScrollLock, announceOverlay } from "@/lib/use-scroll-lock"

/**
 * Barra de navegación del sitio público. Fondo --bordo siempre (no cambia al
 * scrollear ni entre páginas).
 *
 *  · Escritorio (≥1280px): logo | links centrados | buscar + «Conversemos».
 *    Los seis nombres ocupan ~750px y van siempre en una línea: cuando falta
 *    lugar, lo que se achica es el logo. Por eso el contenedor es más ancho que
 *    el del contenido, y el logo grande, el aire entre links y la palabra
 *    «Buscar» aparecen recién en pantallas grandes (106rem ≈ 1700px; en rem
 *    para que le gane a los cortes de Tailwind). Los íconos de Instagram y
 *    LinkedIn salieron del nav: están en el menú, la bio, el cierre y el footer.
 *  · Tablet (768–1279px): logo | «Conversemos» + lupa + menú.
 *  · Celular (<768px): logo | menú. La búsqueda vive dentro del menú.
 *
 * El menú (celular y tablet) es un panel a pantalla completa con su propia
 * barra superior (calcada del header), así no depende de dónde esté el header
 * cuando se abre.
 */

/** Alto del logo por ancho de pantalla (lo lee <Logo> vía CSS). */
const LOGO_H = "[--nav-logo-h:28px] md:[--nav-logo-h:32px] min-[106rem]:[--nav-logo-h:36px]"

type NavLink = { label: string; href: string; fkey?: string }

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
  const navLinks: NavLink[] = NAV_ITEMS.map((item) => ({
    label: content?.[item.key] ?? item.label,
    href: item.href,
    // Mismo campo editable que en el footer (global/nav): un solo ajuste de
    // apariencia vale para el link acá arriba y el de abajo.
    fkey: `nav.${item.key}`,
  }))
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  // Para devolverle el foco al botón que abrió cada panel (requisito de
  // teclado: el foco no puede quedar perdido en el body).
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  // Activo también en las subpáginas: una campaña o una nota del blog marcan
  // su sección en el menú.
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

  useScrollLock(isMenuOpen)
  useEffect(() => {
    announceOverlay("menu", isMenuOpen)
  }, [isMenuOpen])

  // Sombra suave bajo el header apenas la página se mueve: separa la barra
  // del contenido que pasa por debajo.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Si la ventana se agranda a escritorio con el menú abierto, el panel se
  // oculta por CSS: hay que cerrarlo también acá o el scroll quedaría trabado.
  useEffect(() => {
    if (!isMenuOpen) return
    const mq = window.matchMedia("(min-width: 1280px)")
    const onChange = () => {
      if (mq.matches) setIsMenuOpen(false)
    }
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [isMenuOpen])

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
    // En el celular la lupa del header no existe (la búsqueda se abre desde
    // el menú): el foco vuelve al botón del menú.
    const lupa = searchButtonRef.current
    if (lupa && lupa.offsetParent !== null) lupa.focus()
    else menuButtonRef.current?.focus()
  }, [])

  const closeMenu = useCallback((returnFocus: boolean) => {
    setIsMenuOpen(false)
    if (returnFocus) menuButtonRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-16 items-center transition-shadow duration-300 md:h-[72px]",
        LOGO_H,
        scrolled && "shadow-[0_12px_32px_-20px_rgba(26,0,8,0.75)]",
      )}
      style={{ background: "var(--color-bordo)" }}
    >
      <nav
        aria-label="Principal"
        className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-6 lg:px-10 xl:px-8 min-[106rem]:max-w-[1600px] min-[106rem]:px-14"
      >
        <Logo variant="negative" height="var(--nav-logo-h)" priority className="shrink-0" />

        {/* Links (escritorio). Área de clic generosa (px-3 py-2) en vez de
            separar con gap: mismos espacios a la vista, más fácil de acertar. */}
        <ul className="hidden flex-1 items-center justify-center xl:flex min-[106rem]:gap-2">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "relative block whitespace-nowrap rounded-full px-3 py-2 font-sans text-[length:calc(14px*var(--text-scale))] font-medium transition-colors",
                  "after:absolute after:bottom-0.5 after:left-3 after:right-3 after:h-px after:origin-left after:bg-dorado after:transition-transform after:duration-300",
                  isActive(link.href)
                    ? "text-hueso after:scale-x-100"
                    : "text-hueso/70 hover:text-hueso after:scale-x-0 hover:after:scale-x-100",
                )}
                {...fsStyle(scales?.[link.fkey ?? ""], undefined, link.fkey)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          {/* Buscador (tablet y escritorio). Control propio con borde y fondo
              para que se lea como acción; la palabra «Buscar» aparece cuando
              sobra lugar. Atajo: Ctrl/Cmd + K. */}
          <button
            ref={searchButtonRef}
            type="button"
            onClick={() => {
              setIsMenuOpen(false)
              setIsSearchOpen(true)
            }}
            onPointerEnter={prefetchSearchIndex}
            onFocus={prefetchSearchIndex}
            aria-label="Buscar en el sitio"
            title="Buscar (Ctrl + K)"
            className="hidden h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-hueso/30 bg-hueso/10 px-2.5 text-hueso transition-colors duration-200 hover:border-dorado hover:bg-hueso/20 md:inline-flex min-[106rem]:px-4"
          >
            <Search size={17} strokeWidth={2} className="shrink-0" />
            <span className="hidden font-sans text-[length:var(--fs-caption)] min-[106rem]:inline">Buscar</span>
          </button>

          {/* CTA (tablet y escritorio). En el celular no entra junto al logo:
              ahí está el WhatsApp flotante y el menú. */}
          <Link
            href="/#contacto"
            className="hidden h-10 items-center rounded-full bg-hueso px-5 font-sans text-[length:var(--fs-caption)] font-semibold text-bordo transition-colors hover:bg-arena md:inline-flex"
          >
            Conversemos
          </Link>

          {/* Botón de menú (celular y tablet). */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen(true)}
            onTouchStart={prefetchSearchIndex}
            className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full text-hueso transition-colors active:bg-hueso/10 xl:hidden"
            aria-label="Abrir menú"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
          >
            <span aria-hidden className="relative block h-3 w-6">
              <span className="absolute inset-x-0 top-0 h-[1.5px] rounded-full bg-current" />
              <span className="absolute bottom-0 right-0 h-[1.5px] w-4 rounded-full bg-current" />
            </span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <MobileMenu
            links={[{ label: "Inicio", href: "/" }, ...navLinks]}
            isActive={isActive}
            scales={scales}
            instagramUrl={instagramUrl}
            linkedinUrl={linkedinUrl}
            onClose={closeMenu}
            onSearch={() => {
              setIsMenuOpen(false)
              setIsSearchOpen(true)
            }}
          />
        )}
      </AnimatePresence>

      <SearchPanel open={isSearchOpen} onClose={closeSearch} />
    </header>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   MENÚ A PANTALLA COMPLETA (celular y tablet)
   ════════════════════════════════════════════════════════════════════════ */
function MobileMenu({
  links,
  isActive,
  scales,
  instagramUrl,
  linkedinUrl,
  onClose,
  onSearch,
}: {
  links: NavLink[]
  isActive: (href: string) => boolean
  scales?: FieldScaleMap
  instagramUrl: string
  linkedinUrl: string
  /** `true` = devolver el foco al botón del menú (cierre con X o Esc). */
  onClose: (returnFocus: boolean) => void
  onSearch: () => void
}) {
  const reduced = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Al abrir, el foco va a la X. Esc cierra; Tab queda dentro del panel.
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose(true)
        return
      }
      if (e.key !== "Tab" || !panelRef.current) return
      const items = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  // Entrada escalonada de los renglones (sin desplazamiento con reduced-motion).
  const row = (i: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] as const, delay: reduced ? 0 : 0.05 + i * 0.035 },
  })

  return (
    <motion.div
      ref={panelRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menú del sitio"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      // Salida más rápida que la entrada.
      exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.14 } }}
      transition={{ duration: reduced ? 0 : 0.22 }}
      className={cn("fixed inset-0 z-[70] flex flex-col xl:hidden", LOGO_H)}
      style={{
        background:
          "radial-gradient(120% 55% at 100% 100%, rgba(201,168,130,0.12) 0%, transparent 60%), var(--color-bordo)",
      }}
    >
      {/* Barra superior: misma medida que el header, así abrir el menú no
          mueve el logo ni el botón de lugar. */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-hueso/10 px-5 sm:px-6 md:h-[72px] lg:px-10">
        {/* Tocar el logo estando en el inicio no cambia la ruta: se cierra a mano. */}
        <div onClick={() => onClose(false)}>
          <Logo variant="negative" height="var(--nav-logo-h)" />
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={() => onClose(true)}
          aria-label="Cerrar menú"
          className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-full text-hueso transition-colors active:bg-hueso/10"
        >
          <X size={26} strokeWidth={1.5} />
        </button>
      </div>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-6 sm:px-8 md:mx-auto md:w-full md:max-w-2xl"
        style={{ paddingBottom: "calc(24px + env(safe-area-inset-bottom))" }}
      >
        {/* Buscar: con forma de campo, para que se entienda al primer vistazo. */}
        <motion.button
          {...row(0)}
          type="button"
          onClick={onSearch}
          className="mt-5 flex h-12 w-full shrink-0 items-center gap-3 rounded-full border border-hueso/20 bg-hueso/[0.07] px-5 text-left font-sans text-[length:var(--fs-body)] text-hueso/70 transition-colors active:bg-hueso/15"
        >
          <Search size={18} strokeWidth={1.75} className="shrink-0 text-dorado" />
          Buscar en el sitio…
        </motion.button>

        <nav aria-label="Secciones" className="mt-4">
          <ul className="flex flex-col">
            {links.map((link, i) => {
              const active = isActive(link.href)
              return (
                <motion.li key={link.href} {...row(i + 1)} className="border-b border-hueso/10">
                  <Link
                    href={link.href}
                    onClick={() => onClose(false)}
                    aria-current={active ? "page" : undefined}
                    className="group flex min-h-[58px] items-center gap-4 py-2"
                  >
                    <span
                      aria-hidden
                      className={cn("w-6 shrink-0 font-mono text-[11px] tracking-[0.12em]", active ? "text-dorado" : "text-dorado/60")}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "flex-1 font-playfair leading-[1.15] transition-colors",
                        active ? "text-hueso" : "text-hueso/80 group-active:text-hueso",
                      )}
                      {...fsStyle(
                        link.fkey ? scales?.[link.fkey] : undefined,
                        // Del ancho del renglón (sin número, flecha ni márgenes) sale el
                        // tamaño para que «Negocios que conectan» entre en una línea.
                        { fontSize: "calc(clamp(19px, (100vw - 124px) / 10.4, 32px) * var(--text-scale))" },
                        link.fkey,
                      )}
                    >
                      {link.label}
                    </span>
                    {active ? (
                      <span aria-hidden className="mr-1 h-2 w-2 shrink-0 rounded-full bg-dorado" />
                    ) : (
                      <ArrowRight
                        aria-hidden
                        size={18}
                        strokeWidth={1.5}
                        className="shrink-0 text-hueso/35 transition-transform duration-200 group-active:translate-x-1"
                      />
                    )}
                  </Link>
                </motion.li>
              )
            })}
          </ul>
        </nav>

        {/* Contacto directo: abajo de todo cuando hay lugar (mt-auto). */}
        <motion.div {...row(links.length + 1)} className="mt-auto pt-8">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-dorado">Hablemos</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onClose(false)}
              className="flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-hueso font-sans text-[length:var(--fs-body)] font-semibold text-bordo transition-colors active:bg-arena"
            >
              <IconWhatsApp size={19} />
              Escribime por WhatsApp
            </a>
            <a
              href={`mailto:${SITE_EMAIL}`}
              onClick={() => onClose(false)}
              className="flex h-[52px] items-center justify-center gap-2.5 rounded-full border border-hueso/35 font-sans text-[length:var(--fs-body)] font-medium text-hueso transition-colors active:bg-hueso/10"
            >
              <Mail size={18} strokeWidth={1.5} />
              Enviame un email
            </a>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-hueso/10 pt-4">
            <p className="flex items-center gap-1.5 font-sans text-[length:var(--fs-caption)] text-hueso/60">
              <MapPin size={14} strokeWidth={1.5} className="shrink-0 text-dorado" />
              Mendoza, Argentina
            </p>
            <div className="-mr-2.5 flex items-center">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de Marian Sánchez"
                className="flex h-11 w-11 items-center justify-center rounded-full text-hueso/75 transition-colors active:bg-hueso/10"
              >
                <Instagram size={19} strokeWidth={1.6} />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn de Marian Sánchez"
                className="flex h-11 w-11 items-center justify-center rounded-full text-hueso/75 transition-colors active:bg-hueso/10"
              >
                <Linkedin size={19} strokeWidth={1.6} />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
