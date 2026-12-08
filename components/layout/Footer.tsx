import Link from "next/link"
import { MessageCircle, MapPin, Mail, ArrowRight } from "lucide-react"
import { Instagram, Linkedin } from "@/components/ui/social-icons"
import { globalFallbacksFor } from "@/lib/global-schema"
import { NAV_ITEMS, SOCIAL_LINKS, SITE_EMAIL, SITE_TAGLINE, WHATSAPP_HREF } from "@/lib/constants"
import { Logo } from "@/components/layout/Logo"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

const COL_TITLE =
  "mb-4 font-mono uppercase tracking-[0.18em] text-dorado/80 text-[length:var(--fs-eyebrow)]"

export function Footer({
  content,
  nav,
  scales,
}: {
  content?: Record<string, string>
  nav?: Record<string, string>
  scales?: FieldScaleMap
}) {
  const c = { ...globalFallbacksFor("footer"), ...content }
  const tagline = c.tagline || SITE_TAGLINE
  const email = c.email || SITE_EMAIL
  const phone = c.phone || "+54 261 543-3882"
  const locationTag = c.location_tag || "Mendoza, Argentina · Trabajo remoto en LATAM"

  // Navegación: un único array (NAV_ITEMS), con texto editable desde el CMS.
  const NAV_LINKS = NAV_ITEMS.map((item) => ({
    label: nav?.[item.key] ?? item.label,
    href: item.href,
    // El texto de cada link es editable en global/nav: su fkey lo hace ajustable.
    fkey: `nav.${item.key}`,
  }))
  const SOCIAL = [
    {
      label: "@mariansanchezs",
      aria: "Instagram de Marian Sánchez",
      href: c.instagram_url || SOCIAL_LINKS.instagram,
      Icon: Instagram,
    },
    {
      label: "Marian Sánchez",
      aria: "LinkedIn de Marian Sánchez",
      href: c.linkedin_url || SOCIAL_LINKS.linkedin,
      Icon: Linkedin,
    },
  ]

  return (
    <footer
      data-wa-float-hide
      className="pt-16 pb-8 lg:pt-20"
      style={{
        background: "radial-gradient(ellipse at 70% 80%, rgba(102,0,31,0.25) 0%, transparent 60%), var(--color-bordo-oscuro)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">

        {/* Top row: marca + datos | secciones | redes + CTA */}
        <div className="grid grid-cols-1 gap-12 pb-12 border-b border-hueso/10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">

          {/* Marca + datos de contacto */}
          <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
            <Logo variant="negative" height={38} />
            <p
              className="font-sans text-hueso/65"
              {...fsStyle(scales?.["footer.tagline"], {
                fontSize: "var(--fs-caption)",
                lineHeight: "var(--lh-relaxed)",
                maxWidth: 340,
              }, "footer.tagline")}
            >
              {tagline}
            </p>

            <ul className="mt-2 flex flex-col gap-1">
              <li>
                <a
                  href={`mailto:${email}`}
                  className="group inline-flex min-h-10 items-center gap-2.5 font-sans text-[length:var(--fs-caption)] text-hueso/75 transition-colors hover:text-hueso"
                  {...fsStyle(scales?.["footer.email"], undefined, "footer.email")}
                >
                  <Mail size={15} strokeWidth={1.5} className="shrink-0 text-dorado" />
                  <span className="break-all">{email}</span>
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2.5 font-sans text-[length:var(--fs-caption)] text-hueso/75 transition-colors hover:text-hueso"
                  {...fsStyle(scales?.["footer.phone"], undefined, "footer.phone")}
                >
                  <MessageCircle size={15} strokeWidth={1.5} className="shrink-0 text-dorado" />
                  {phone}
                </a>
              </li>
              <li>
                <p
                  className="inline-flex min-h-10 items-center gap-2.5 font-sans text-[length:var(--fs-caption)] text-hueso/60"
                  {...fsStyle(scales?.["footer.location_tag"], undefined, "footer.location_tag")}
                >
                  <MapPin size={15} strokeWidth={1.5} className="shrink-0 text-dorado" />
                  {locationTag}
                </p>
              </li>
            </ul>
          </div>

          {/* Secciones */}
          <nav aria-label="Secciones del sitio">
            <p className={COL_TITLE}>Secciones</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-10 items-center font-sans text-[length:var(--fs-caption)] text-hueso/75 transition-colors hover:text-hueso"
                    {...fsStyle(scales?.[link.fkey], undefined, link.fkey)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Redes + CTA */}
          <div className="flex flex-col">
            <p className={COL_TITLE}>Redes</p>
            <ul className="flex flex-col gap-1">
              {SOCIAL.map(({ label, aria, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={aria}
                    className="group inline-flex min-h-10 items-center gap-3 transition-colors"
                  >
                    <Icon size={18} strokeWidth={1.5} className="shrink-0 text-hueso/75 transition-colors group-hover:text-hueso" />
                    <span className="font-sans text-[length:var(--fs-caption)] text-hueso/75 transition-colors group-hover:text-hueso">
                      {label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <Link
              href="/#contacto"
              className="group mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-hueso px-6 py-3 font-sans text-[length:var(--fs-caption)] font-semibold text-bordo transition-colors hover:bg-arena"
              {...fsStyle(scales?.["footer.cta_text"], undefined, "footer.cta_text")}
            >
              {c.cta_text}
              <ArrowRight size={14} strokeWidth={2} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

        </div>

        {/* Bottom row: copyright | legales */}
        <div className="pt-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p
            className="font-mono text-[length:var(--fs-eyebrow)] text-hueso/50 tracking-wide"
            {...fsStyle(scales?.["footer.copyright_name"], undefined, "footer.copyright_name")}
          >
            © {new Date().getFullYear()} {c.copyright_name}
          </p>
          <ul className="flex items-center gap-6">
            <li>
              <Link href="/privacidad" className="inline-flex min-h-10 items-center font-sans text-[length:var(--fs-eyebrow)] text-hueso/55 transition-colors hover:text-hueso">
                Privacidad
              </Link>
            </li>
            <li>
              <Link href="/terminos" className="inline-flex min-h-10 items-center font-sans text-[length:var(--fs-eyebrow)] text-hueso/55 transition-colors hover:text-hueso">
                Términos
              </Link>
            </li>
          </ul>
        </div>

      </div>
    </footer>
  )
}
