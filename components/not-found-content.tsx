import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { NAV_ITEMS } from "@/lib/constants"

/**
 * Cuerpo de la página 404, en castellano y con la estética del sitio. Antes se
 * veía el «This page could not be found» genérico de Next (en inglés, fondo
 * blanco, sin menú), tanto en direcciones inexistentes como en campañas o
 * notas del blog dadas de baja.
 *
 * Lo usan app/not-found.tsx (URLs que no existen: arma su propio menú y footer)
 * y app/(site)/not-found.tsx (notFound() dentro del sitio: el layout ya los pone).
 */
export function NotFoundContent() {
  return (
    <section className="relative overflow-hidden bg-hueso">
      {/* «404» decorativo de fondo, solo escritorio. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none font-playfair font-bold italic leading-none text-dorado/15 lg:block"
        style={{ fontSize: "clamp(14rem, 26vw, 24rem)" }}
      >
        404
      </span>

      <div className="relative mx-auto flex min-h-[68vh] max-w-7xl flex-col justify-center px-6 py-24 lg:px-12 lg:py-32">
        <p
          className="font-mono uppercase tracking-[0.22em] text-bordo"
          style={{ fontSize: "var(--fs-eyebrow)" }}
        >
          Error 404
        </p>
        <div className="my-6 h-px w-10 bg-dorado" />

        <h1
          className="max-w-2xl font-playfair font-bold text-negro-bordo"
          style={{ fontSize: "var(--fs-h1)", lineHeight: "var(--lh-tight)", letterSpacing: "-0.01em" }}
        >
          Esta página <em className="italic text-bordo">no existe.</em>
        </h1>
        <p
          className="mt-6 max-w-xl font-sans text-gris-bordo"
          style={{ fontSize: "var(--fs-body-lg)", lineHeight: "var(--lh-relaxed)" }}
        >
          Puede que el enlace haya cambiado o que el contenido ya no esté publicado.
          Podés volver al inicio o seguir por alguna de estas secciones.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-bordo px-7 py-3 font-sans font-semibold text-hueso transition-colors hover:bg-bordo-claro"
            style={{ fontSize: "var(--fs-caption)" }}
          >
            Volver al inicio
            <ArrowRight size={14} strokeWidth={2} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/#contacto"
            className="inline-flex min-h-12 items-center rounded-full border border-bordo/40 px-7 py-3 font-sans font-semibold text-bordo transition-colors hover:border-bordo hover:bg-bordo hover:text-hueso"
            style={{ fontSize: "var(--fs-caption)" }}
          >
            Conversemos
          </Link>
        </div>

        <nav aria-label="Secciones del sitio" className="mt-14 max-w-2xl border-t border-dorado/30 pt-8">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group inline-flex min-h-11 items-center gap-2 font-sans text-gris-bordo transition-colors hover:text-bordo"
                  style={{ fontSize: "var(--fs-caption)" }}
                >
                  {item.label}
                  <ArrowRight size={13} strokeWidth={2} className="text-dorado transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
