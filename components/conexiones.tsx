import type { Connection } from "@/lib/connections"
import { globalFallbacksFor } from "@/lib/global-schema"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

/**
 * Sección CONEXIONES — alianzas/disciplinas con las que se ejecuta cada
 * proyecto, como pills. Aparece en el home (fondo --arena) y al fondo de
 * /servicios (fondo --hueso, para respetar el ritmo alternado de esa página).
 * Contenido dinámico desde la tabla `connections` (editable en
 * /admin/conexiones); ver getActiveConnections().
 *
 * `bg` permite ajustar el fondo según dónde se inserte (default --arena).
 * Server component puro: los hovers de las pills son CSS (Tailwind), sin JS.
 */
export function Conexiones({
  connections,
  bg = "bg-arena",
  content,
  scales,
}: {
  connections: Pick<Connection, "id" | "label">[]
  bg?: string
  /** Encabezado editable (global/conexiones). */
  content?: Record<string, string>
  /** Tamaños/fuentes de page="global". */
  scales?: FieldScaleMap
}) {
  if (connections.length === 0) return null
  const c = { ...globalFallbacksFor("conexiones"), ...content }

  return (
    <section className={`${bg} py-14 md:py-20 lg:py-28`}>
      <div className="mx-auto flex max-w-7xl flex-col items-center px-6 text-center lg:px-12">

        {/* Eyebrow */}
        <p
          className="font-mono uppercase text-bordo"
          {...fsStyle(scales?.["conexiones.eyebrow"], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em" }, "conexiones.eyebrow")}
        >
          {c.eyebrow}
        </p>

        {/* Línea dorada */}
        <span aria-hidden className="my-5 h-px bg-dorado md:my-6" style={{ width: 40 }} />

        {/* Título con acento italic --bordo */}
        <h2
          className="font-playfair font-bold text-negro-bordo"
          {...fsStyle(scales?.["conexiones.title_pre"], { fontSize: "var(--fs-h2)", lineHeight: "var(--lh-tight)", letterSpacing: "-0.02em", maxWidth: "18ch" }, "conexiones.title_pre")}
        >
          {c.title_pre} <em className="italic text-bordo">{c.title_accent}</em>
        </h2>

        {c.description?.trim() ? (
          <p
            className="mt-6 max-w-[620px] font-sans text-gris-bordo"
            {...fsStyle(scales?.["conexiones.description"], { fontSize: "var(--fs-body)", lineHeight: "var(--lh-relaxed)" }, "conexiones.description")}
          >
            {c.description}
          </p>
        ) : null}

        {/* Pills. Sin efecto al pasar el mouse: no son links, y el relleno
            bordó al hover las hacía parecer botones. max-w-2xl reparte las
            filas parejas (antes quedaba una sola píldora en la última). */}
        <ul className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-2.5 md:mt-12 md:gap-3">
          {connections.map((item) => (
            <li key={item.id}>
              <span
                className="inline-flex items-center rounded-full border border-bordo/40 font-sans text-bordo"
                style={{ padding: "10px 20px", fontSize: "calc(14px * var(--text-scale))" }}
              >
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
