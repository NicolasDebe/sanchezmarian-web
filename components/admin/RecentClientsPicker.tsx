"use client"

import { useState, useTransition } from "react"
import toast from "react-hot-toast"
import { saveRecentClients } from "@/app/admin/(panel)/clippings/actions"

/**
 * Interruptores de «Lo más reciente»: qué clientes participan del bloque de
 * /en-los-medios. Cada cambio se guarda solo; si falla, vuelve atrás y avisa.
 */
export function RecentClientsPicker({
  clients,
  initialActive,
}: {
  clients: { slug: string; name: string }[]
  initialActive: string[]
}) {
  const [active, setActive] = useState(initialActive)
  const [saving, startSaving] = useTransition()

  function toggle(slug: string) {
    const previous = active
    const next = active.includes(slug) ? active.filter((s) => s !== slug) : [...active, slug]
    setActive(next)
    startSaving(async () => {
      try {
        const res = await saveRecentClients(next)
        if (!res.success) throw new Error(res.error)
        toast.success("Guardado. En un minuto se ve en el sitio.")
      } catch (err) {
        setActive(previous)
        toast.error(err instanceof Error ? err.message : "No se pudo guardar. Intentá de nuevo.")
      }
    })
  }

  return (
    <section
      aria-labelledby="recientes-titulo"
      className="rounded-2xl border p-6"
      style={{ marginBottom: 40, borderColor: "rgba(201,168,130,0.4)", backgroundColor: "var(--color-hueso-oscuro)" }}
    >
      <h2 id="recientes-titulo" className="font-playfair text-xl font-bold" style={{ color: "var(--color-negro-bordo)" }}>
        Lo más reciente
      </h2>
      <p className="mt-2 font-sans text-sm leading-relaxed" style={{ color: "var(--color-gris-bordo)", maxWidth: 620 }}>
        Elegí qué clientes aparecen en ese bloque de «En los medios». Las notas se eligen solas: las 9 últimas, con un
        máximo de 2 por cliente.
      </p>
      <ul className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {clients.map((c) => {
          const on = active.includes(c.slug)
          return (
            <li key={c.slug}>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                disabled={saving}
                onClick={() => toggle(c.slug)}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg text-left font-sans text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-bordo)]"
                style={{ color: "var(--color-negro-bordo)", cursor: saving ? "progress" : "pointer" }}
              >
                <span
                  aria-hidden
                  className="flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors"
                  style={{ backgroundColor: on ? "var(--color-bordo)" : "rgba(74,48,64,0.25)" }}
                >
                  <span className={`h-5 w-5 rounded-full bg-white transition-transform ${on ? "translate-x-4" : ""}`} />
                </span>
                {c.name}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
