"use client"

import { useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import toast from "react-hot-toast"
import { Mail, MapPin, ArrowRight, Loader, MessageCircle, FileText, AlertCircle } from "lucide-react"
import { Instagram, Linkedin } from "@/components/ui/social-icons"
import { fadeUp, fadeUpStagger, revealCard, viewportOnce, springSnappy, tapScale } from "@/lib/animations"
import { fallbacksFor } from "@/lib/home-schema"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { SITE_EMAIL, SOCIAL_LINKS } from "@/lib/constants"

const FORMSPREE_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID ?? "YOUR_FORM_ID"

// text-base (16px) evita el zoom automático de iOS al enfocar inputs.
const INPUT_CLASS =
  "w-full rounded-lg px-4 py-3.5 font-sans text-base text-hueso placeholder:text-hueso/40 focus:outline-none transition-colors"

// Borde en propiedades separadas: mezclar `border` con `borderColor` (foco y
// error) hacía que React avisara de estilos pisados en cada re-render.
const INPUT_STYLE = {
  background: "rgba(254,252,239,0.06)",
  borderWidth: 1,
  borderStyle: "solid",
  borderColor: "rgba(254,252,239,0.18)",
}

const INPUT_ERROR_STYLE = {
  borderColor: "rgba(255,201,212,0.95)",
}

type Field = "nombre" | "email" | "mensaje"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Avisos propios (antes salía el globo genérico del navegador). */
function validate(form: Record<Field, string>): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {}
  if (!form.nombre.trim()) errors.nombre = "Contame tu nombre."
  if (!form.email.trim()) errors.email = "Necesito tu email para responderte."
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = "Revisá el email: parece incompleto."
  if (!form.mensaje.trim()) errors.mensaje = "Escribime unas líneas sobre lo que necesitás."
  return errors
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-1.5 font-sans text-[#FFC9D4]"
          style={{ fontSize: "var(--fs-caption)" }}
        >
          <AlertCircle size={14} strokeWidth={2} aria-hidden className="shrink-0" />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  )
}

const INPUT_FOCUS_STYLE = {
  borderColor: "rgba(254,252,239,1)",
  background: "rgba(254,252,239,0.08)",
  boxShadow: "0 0 0 3px rgba(254,252,239,0.1)",
}

export function CtaFinal({
  content,
  contact,
  social,
  scales,
}: {
  content?: Record<string, string>
  contact?: Record<string, string>
  social?: { instagram: string; linkedin: string }
  scales?: FieldScaleMap
}) {
  const c = { ...fallbacksFor("cta_final"), ...content }
  const ct = { ...fallbacksFor("contact"), ...contact }
  const instagramUrl = social?.instagram || SOCIAL_LINKS.instagram
  const linkedinUrl = social?.linkedin || SOCIAL_LINKS.linkedin

  // Accesos rápidos: solo canal + identificador + link (sin descripciones ni
  // tiempos de respuesta). Editables desde home.contact.
  // `key` es el prefijo de los campos editables de la card (contact.{key}_label
  // / _value): con él armamos los data-fkey de tamaño y fuente de cada texto.
  const cards = [
    {
      key: "whatsapp",
      Icon: MessageCircle,
      label: ct.whatsapp_label,
      value: ct.whatsapp_value,
      cta: ct.whatsapp_cta,
      href: ct.whatsapp_link,
      external: true,
    },
    {
      key: "email",
      Icon: Mail,
      label: ct.email_label,
      value: ct.email_value,
      cta: ct.email_cta,
      href: `mailto:${ct.email_value}`,
      external: false,
    },
    {
      key: "form",
      Icon: FileText,
      label: ct.form_label,
      value: ct.form_value,
      cta: ct.form_cta,
      href: "#form-contacto",
      external: false,
    },
  ]
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ nombre: "", email: "", mensaje: "" })
  const [focused, setFocused] = useState<string | null>(null)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const formRef = useRef<HTMLFormElement>(null)

  // Al corregir un campo marcado, el aviso se actualiza mientras se escribe.
  const update = (name: Field, value: string) => {
    const next = { ...form, [name]: value }
    setForm(next)
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: validate(next)[name] }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    const firstInvalid = (["nombre", "email", "mensaje"] as Field[]).find((f) => found[f])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    setSubmitting(true)
    setError(false)
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ nombre: form.nombre, email: form.email, mensaje: form.mensaje }),
      })
      if (res.ok) {
        setSuccess(true)
        toast.success("¡Gracias! Te respondo pronto.")
      } else {
        setError(true)
        toast.error("No se pudo enviar. Probá de nuevo o escribime directo.")
      }
    } catch {
      setError(true)
      toast.error("No se pudo enviar. Probá de nuevo o escribime directo.")
    } finally {
      setSubmitting(false)
    }
  }

  const fieldStyle = (name: Field) => ({
    ...INPUT_STYLE,
    ...(focused === name ? INPUT_FOCUS_STYLE : {}),
    ...(errors[name] ? INPUT_ERROR_STYLE : {}),
  })
  const a11y = (name: Field) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `cf-${name}-error` : undefined,
  })

  return (
    <section
      id="contacto"
      data-wa-float-hide
      className="relative py-14 md:py-20 lg:py-28"
      style={{
        background: "radial-gradient(ellipse at 25% 40%, rgba(140,26,53,0.35) 0%, transparent 65%), var(--color-bordo)",
      }}
    >
<div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 px-6 md:gap-14 lg:grid-cols-[5fr_6fr] lg:gap-20 lg:px-12">

        {/* ── IZQUIERDA — título, texto y canales ──
            Un solo bloque de datos: antes había tres tarjetas arriba y debajo
            se repetían el email y las redes. */}
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col"
        >
          <motion.h2
            variants={fadeUp}
            className="font-playfair font-bold text-hueso text-[calc(2.5rem*var(--text-scale))] sm:text-[calc(3rem*var(--text-scale))] lg:text-[calc(3.5rem*var(--text-scale))] leading-[1.02] tracking-[-0.01em]"
            {...fsStyle(scales?.["cta_final.heading"], undefined, "cta_final.heading")}
          >
            {c.heading}
          </motion.h2>

          <motion.div variants={fadeUp} className="my-6 h-px w-10 bg-dorado" />

          <motion.div variants={fadeUp} className="max-w-[460px] font-sans text-hueso/80 leading-[1.7]" style={{ fontSize: "var(--fs-body-lg)" }}>
            {/* fontSize propio: los <p> del HTML sanitizado no lo traen y
                heredarían un valor ya resuelto (ver nota en bio.tsx). */}
            <RichText html={c.description} className="rich-inline" style={{ fontSize: "var(--fs-body-lg)" }} scale={scales?.["cta_final.description"]} fkey="cta_final.description" />
          </motion.div>

          {/* Canales: filas enlazadas, editables desde home.contact. La fila
              «Formulario» solo tiene sentido en celular, donde el formulario
              queda debajo; en escritorio está al lado y se oculta. */}
          <motion.ul variants={fadeUp} className="mt-8 border-t border-hueso/15 md:mt-10">
            {cards.map((card) => (
              <li key={card.key} className={card.key === "form" ? "lg:hidden" : undefined}>
                <a
                  href={card.href}
                  {...(card.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-4 border-b border-hueso/15 py-4 transition-colors md:py-5 duration-300 hover:border-hueso/35 sm:gap-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hueso/20 bg-hueso/[0.06] text-hueso transition-colors duration-300 group-hover:border-hueso group-hover:bg-hueso group-hover:text-bordo">
                    <card.Icon size={18} strokeWidth={1.5} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span
                      className="font-mono uppercase text-hueso/60"
                      {...fsStyle(scales?.[`contact.${card.key}_label`], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.16em" }, `contact.${card.key}_label`)}
                    >
                      {card.label}
                    </span>
                    <span
                      className="break-words font-playfair text-hueso"
                      {...fsStyle(scales?.[`contact.${card.key}_value`], { fontSize: "calc(clamp(1.0625rem, 4.4vw, 1.25rem) * var(--text-scale))", lineHeight: "var(--lh-snug)" }, `contact.${card.key}_value`)}
                    >
                      {card.value}
                    </span>
                  </span>
                  <span
                    className="hidden shrink-0 items-center gap-1.5 font-sans font-semibold text-hueso/75 transition-colors duration-300 group-hover:text-hueso sm:inline-flex"
                    {...fsStyle(scales?.[`contact.${card.key}_cta`], { fontSize: "var(--fs-caption)" }, `contact.${card.key}_cta`)}
                  >
                    {card.cta}
                    <ArrowRight size={14} strokeWidth={2} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                  <ArrowRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-hueso/60 sm:hidden" />
                </a>
              </li>
            ))}
          </motion.ul>

          {/* Ubicación + redes, en una línea discreta bajo los canales. */}
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="inline-flex basis-full items-center gap-2 font-sans text-hueso/75 sm:basis-auto">
              <MapPin size={15} strokeWidth={1.5} className="shrink-0 text-dorado" />
              <span {...fsStyle(scales?.["cta_final.location"], { fontSize: "var(--fs-caption)" }, "cta_final.location")}>{c.location}</span>
            </span>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Marian Sánchez"
              className="group inline-flex min-h-11 items-center gap-2 font-sans text-hueso/75 transition-colors hover:text-hueso"
              style={{ fontSize: "var(--fs-caption)" }}
            >
              <Instagram size={15} strokeWidth={1.5} className="shrink-0" />
              <span className="underline decoration-hueso/0 underline-offset-4 transition-colors group-hover:decoration-hueso/60">@mariansanchezs</span>
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn de Marian Sánchez"
              className="group inline-flex min-h-11 items-center gap-2 font-sans text-hueso/75 transition-colors hover:text-hueso"
              style={{ fontSize: "var(--fs-caption)" }}
            >
              <Linkedin size={15} strokeWidth={1.5} className="shrink-0" />
              <span className="underline decoration-hueso/0 underline-offset-4 transition-colors group-hover:decoration-hueso/60">Marian Sánchez</span>
            </a>
          </motion.div>
        </motion.div>

        {/* ── DERECHA — card formulario ── */}
        <motion.div
          id="form-contacto"
          className="scroll-mt-24"
          variants={revealCard}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <div
            className="rounded-[20px] p-6 sm:p-10"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(254,252,239,0.12)",
            }}
          >
            {success ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="flex items-center justify-center min-h-[260px]"
              >
                <p className="font-playfair text-hueso text-center" style={{ fontSize: "var(--fs-lead)" }}>
                  ¡Gracias! Te respondo pronto.
                </p>
              </motion.div>
            ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5" aria-busy={submitting}>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="cf-nombre"
                  className="font-mono uppercase tracking-[0.18em] text-hueso/85"
                  style={{ fontSize: "var(--fs-eyebrow)" }}
                >
                  Nombre
                </label>
                <input
                  id="cf-nombre"
                  name="nombre"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.nombre}
                  onChange={(e) => update("nombre", e.target.value)}
                  onFocus={() => setFocused("nombre")}
                  onBlur={() => setFocused(null)}
                  placeholder="Tu nombre"
                  className={INPUT_CLASS}
                  style={fieldStyle("nombre")}
                  {...a11y("nombre")}
                />
                <FieldError id="cf-nombre-error" message={errors.nombre} />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="cf-email"
                  className="font-mono uppercase tracking-[0.18em] text-hueso/85"
                  style={{ fontSize: "var(--fs-eyebrow)" }}
                >
                  Email
                </label>
                <input
                  id="cf-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  placeholder="tu@email.com"
                  className={INPUT_CLASS}
                  style={fieldStyle("email")}
                  {...a11y("email")}
                />
                <FieldError id="cf-email-error" message={errors.email} />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="cf-mensaje"
                  className="font-mono uppercase tracking-[0.18em] text-hueso/85"
                  style={{ fontSize: "var(--fs-eyebrow)" }}
                >
                  Mensaje
                </label>
                <textarea
                  id="cf-mensaje"
                  name="mensaje"
                  required
                  rows={4}
                  value={form.mensaje}
                  onChange={(e) => update("mensaje", e.target.value)}
                  onFocus={() => setFocused("mensaje")}
                  onBlur={() => setFocused(null)}
                  placeholder="Contame en qué puedo ayudarte..."
                  className={`${INPUT_CLASS} resize-none`}
                  style={fieldStyle("mensaje")}
                  {...a11y("mensaje")}
                />
                <FieldError id="cf-mensaje-error" message={errors.mensaje} />
              </div>

              <motion.button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                whileTap={submitting ? undefined : { scale: tapScale }}
                transition={springSnappy}
                className="mt-1 w-full flex items-center justify-center gap-2 bg-hueso text-bordo px-6 py-4 rounded-lg font-sans font-semibold hover:bg-arena transition-colors disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                {...fsStyle(scales?.["cta_final.form_button"], { fontSize: "var(--fs-caption)" }, "cta_final.form_button")}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {submitting ? (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ type: "spring", duration: 0.25, bounce: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Loader size={13} className="animate-spin" />
                      Enviando…
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ type: "spring", duration: 0.25, bounce: 0 }}
                      className="flex items-center gap-2"
                    >
                      {c.form_button}
                      <ArrowRight size={14} strokeWidth={2} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {error && (
                <p className="font-mono text-[9px] text-dorado/70 text-center">
                  Algo falló. Escribime a {SITE_EMAIL}
                </p>
              )}
            </form>
            )}
          </div>
        </motion.div>

      </div>
    </section>
  )
}
