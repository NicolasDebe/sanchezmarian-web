"use client"

import { useId, useState, type ReactNode } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Tarjeta que en el CELULAR es un desplegable (título siempre a la vista,
 * detalle a un toque) y en tablet/escritorio (md+) es una tarjeta abierta
 * común, idéntica a la de antes.
 *
 * Para qué: en /servicios cada servicio trae listas largas («incluye»,
 * modalidades, sub-servicios). Abiertas, en el teléfono sumaban pantallas y
 * pantallas de texto corrido. Plegadas, los títulos se leen de un vistazo y
 * cada uno abre su detalle.
 *
 * Todo el contenido está siempre en la página (buscadores y lectores lo
 * encuentran); cerrado solo se oculta a la vista y al tabulador.
 *
 * `header` es lo que se ve siempre (va dos veces: botón en el celular,
 * encabezado normal en md+). `children` es el detalle plegable.
 */
export function MobileDisclosure({
  header,
  mobileHeader,
  children,
  defaultOpen = false,
  className,
  bodyClassName,
  tone = "light",
}: {
  header: ReactNode
  /** Encabezado propio para el celular (si el de md+ no sirve como título de
   *  un desplegable, p. ej. una etiqueta mono diminuta). */
  mobileHeader?: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  className?: string
  /** Clases del detalle (p. ej. "md:mt-5": la separación con el encabezado
   *  en md+; en el celular la da el propio botón). */
  bodyClassName?: string
  /** "light" = tarjeta hueso (por defecto); "dark" = sobre fondo bordó. */
  tone?: "light" | "dark"
}) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()

  return (
    <div
      className={cn(
        "rounded-2xl border transition-colors duration-300 ease-out md:p-8",
        tone === "light"
          ? "border-dorado/25 bg-hueso md:hover:border-bordo/40"
          : "border-hueso/15 bg-hueso/[0.06]",
        className,
      )}
    >
      {/* Celular: el encabezado es el botón que abre y cierra. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-4 px-5 py-4 text-left md:hidden"
      >
        <span className="min-w-0 flex-1">{mobileHeader ?? header}</span>
        <span
          aria-hidden
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color] duration-300",
            tone === "light" ? "border-bordo/25 text-bordo" : "border-hueso/30 text-hueso",
            open && (tone === "light" ? "rotate-45 bg-bordo text-hueso" : "rotate-45 bg-hueso text-bordo"),
          )}
        >
          <Plus size={16} strokeWidth={2} />
        </span>
      </button>

      {/* Tablet y escritorio: encabezado fijo, sin botón. */}
      <div className="hidden md:block">{header}</div>

      {/* Detalle. Plegado con grid-rows 0fr→1fr (anima el alto real). En md+
          siempre abierto. `invisible` lo saca del foco y de los lectores
          mientras está cerrado (con retardo, para no cortar la animación). */}
      <div
        id={id}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-300 ease-out md:visible md:grid-rows-[1fr]",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden md:overflow-visible">
          <div className={cn("px-5 pb-5 md:p-0", bodyClassName)}>{children}</div>
        </div>
      </div>
    </div>
  )
}
