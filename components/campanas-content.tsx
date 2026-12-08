"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, type Variants } from "motion/react"
import { ArrowRight } from "lucide-react"
import {
  fadeUp, fadeUpStagger, revealCard, springSnappy, tapScale, viewportOnce,
} from "@/lib/animations"
import {
  campaignClientKey, groupCampaignsByClient, type CampaignClientGroup,
} from "@/lib/campaign-clients"
import { HeroWords, heroSatelliteDelay, useHeroSatellite } from "@/components/ui/hero-reveal"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import { STATUS_LABELS, type Campaign, type CampaignStatus } from "@/lib/types/campaign"
import { hasHtmlTags, htmlToPlainText } from "@/lib/rich-text"

// ─── Hero ─────────────────────────────────────────────────────────────────────

type SectionContent = Record<string, string>

function CampanaHero({ content: c, scales }: { content: SectionContent; scales?: FieldScaleMap }) {
  const satellite = useHeroSatellite(heroSatelliteDelay(c.h1))

  return (
    <section
      className="relative bg-hueso overflow-hidden"
      style={{
        paddingTop:    "clamp(80px, 12vh, 140px)",
        paddingBottom: "clamp(60px, 8vh, 100px)",
      }}
    >
      <TextureOverlay texture="paperGrain" opacity={0.2} />
      <div
        className="relative max-w-7xl mx-auto"
        style={{ padding: "0 clamp(20px, 5vw, 64px)" }}
      >
        <div className="flex flex-col">
          <motion.p
            {...satellite(0)}
            className="font-mono uppercase"
            {...fsStyle(scales?.["hero.eyebrow"], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.15em", color: "var(--color-bordo)", marginBottom: 14 }, "hero.eyebrow")}
          >
            {c.eyebrow}
          </motion.p>

          <motion.div
            {...satellite(0.05)}
            style={{ width: 40, height: 1, background: "var(--color-dorado)", marginBottom: 32 }}
          />

          <h1
            aria-label={c.h1}
            {...fsStyle(scales?.["hero.h1"], {
              margin:     0,
              fontFamily: "var(--font-playfair-display), serif",
              fontSize:   "var(--fs-h2)",
              fontWeight: 600,
              color:      "var(--color-negro-bordo)",
              lineHeight: "var(--lh-snug)",
              opacity:    0.9,
            }, "hero.h1")}
          >
            <HeroWords text={c.h1} as="span" ariaHidden style={{ display: "block" }} />
          </h1>

          <motion.div {...satellite(0.15)}>
            <RichText
              html={c.description}
              className="rich-inline font-sans"
              scale={scales?.["hero.description"]}
              fkey="hero.description"
              style={{ fontSize: "var(--fs-body)", color: "var(--color-gris-bordo)", lineHeight: "var(--lh-relaxed)", maxWidth: 640, marginTop: 24 }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ─── Stats band ───────────────────────────────────────────────────────────────

/** Los cuatro datos se escriben desde el admin (campanas/stats). */
function CampanaStats({ content: c }: { content: SectionContent }) {
  const stats = [1, 2, 3, 4].map((i) => ({
    key:   i,
    n:     c[`stat_${i}_number`],
    label: c[`stat_${i}_label`],
  }))

  return (
    <section className="bg-bordo" style={{ padding: "48px 0" }}>
      <div className="max-w-7xl mx-auto" style={{ padding: "0 clamp(20px, 5vw, 64px)" }}>
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-2 lg:grid-cols-4"
        >
          {stats.map((s, i) => {
            // Un dato con palabras ("Actualización") a tamaño de número gigante
            // desborda la celda de 2 columnas en mobile: va más chico.
            const isText = /[a-záéíóúüñ]/i.test(s.n)
            return (
            <motion.div
              key={s.key}
              variants={revealCard}
              className="relative flex flex-col items-center text-center px-3 sm:px-6 py-4"
            >
              {i < stats.length - 1 && (
                <span
                  className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2"
                  style={{ width: 1, height: 48, background: "var(--color-dorado)", opacity: 0.2 }}
                />
              )}
              <p
                className="font-playfair leading-none flex items-center justify-center"
                style={{
                  fontSize: isText ? "calc(clamp(19px, 3vw, 34px) * var(--text-scale))" : "calc(clamp(34px, 4vw, 48px) * var(--text-scale))",
                  // Misma altura para números y palabras: los textos de abajo quedan alineados.
                  minHeight: "calc(clamp(34px, 4vw, 48px) * var(--text-scale))",
                  maxWidth: "100%",
                  overflowWrap: "anywhere",
                  color: "var(--color-hueso)",
                  fontWeight: 700,
                }}
              >
                {s.n}
              </p>
              <p
                className="font-mono uppercase"
                style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.12em", color: "var(--color-hueso)", opacity: 0.7, marginTop: 12 }}
              >
                {s.label}
              </p>
            </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

// ─── Card de campaña ──────────────────────────────────────────────────────────

const BADGE_STYLES: Record<CampaignStatus, React.CSSProperties> = {
  draft:    { background: "var(--color-arena)",        color: "var(--color-gris-bordo)" },
  active:   { background: "var(--color-bordo)",        color: "var(--color-hueso)" },
  finished: { background: "var(--color-bordo-oscuro)", color: "var(--color-hueso)" },
}

interface FeaturedImage {
  url: string
  alt: string
}

interface CampanaCardProps {
  marca: string
  titulo: string
  estado: CampaignStatus
  fecha: string
  descripcion: string
  href: string
  featuredImage: FeaturedImage | null
  priority?: boolean
  /** Retraso de entrada (s): escalona las tarjetas de una misma fila. */
  delay?: number
}

/**
 * Entrada de cada tarjeta, independiente de la grilla. Antes heredaban la
 * animación del contenedor, que se dispara una sola vez: las que llegaban
 * después con «Ver más» quedaban transparentes para siempre.
 */
const CARD_REVEAL: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

// Placeholder mostrado cuando la campaña aún no tiene fotos cargadas:
// fondo --arena + ícono de imagen sutil en --dorado a 0.3 de opacidad.
function ImagePlaceholder() {
  return (
    <div
      aria-hidden="true"
      style={{
        width:           "100%",
        height:          "100%",
        background:      "var(--color-arena)",
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
      }}
    >
      <svg
        className="h-7 w-7 md:h-12 md:w-12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--color-dorado)"
        strokeWidth="1.5"
        style={{ opacity: 0.3 }}
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" fill="var(--color-dorado)" stroke="none" />
        <path d="M21 15l-5-5L5 21" />
      </svg>
    </div>
  )
}

function CampanaCard({
  marca, titulo, estado, fecha, descripcion, href,
  featuredImage, priority = false, delay = 0,
}: CampanaCardProps) {
  const [hov, setHov] = useState(false)

  const altText = featuredImage?.alt?.trim() || titulo
  // Todas las campañas publicadas están «activas»: repetir ACTIVA en cada
  // tarjeta era ruido. El sello solo aparece si el estado es otro.
  const showBadge = estado !== "active"

  return (
    <motion.div
      variants={CARD_REVEAL}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="h-full"
    >
      <Link
        href={href}
        aria-label={`Leer comunicado completo: ${titulo}`}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        onFocus={() => setHov(true)}
        onBlur={() => setHov(false)}
        className="campana-card-link block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-bordo"
        style={{
          background:     "var(--color-hueso)",
          borderRadius:   16,
          border:         `1px solid ${hov ? "rgba(102,0,31,0.14)" : "rgba(102,0,31,0.07)"}`,
          overflow:       "hidden",
          transform:      hov ? "translateY(-3px)" : "translateY(0)",
          boxShadow:      hov ? "0 18px 40px -20px rgba(102, 0, 31, 0.28)" : "0 1px 2px rgba(26, 0, 8, 0.03)",
          transition:     "transform 500ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 500ms cubic-bezier(0.16, 1, 0.3, 1), border-color 500ms cubic-bezier(0.16, 1, 0.3, 1)",
          textDecoration: "none",
          color:          "inherit",
        }}
      >
        {/* Un solo layout responsive (título y bajada existen UNA vez en el HTML).
            Celular: fila compacta, miniatura 96px + cabecera y el texto debajo.
            Desde sm: tarjeta vertical de grilla, foto arriba 16:10. */}
        <div className="grid h-full grid-cols-[96px_minmax(0,1fr)] gap-x-4 p-5 sm:flex sm:flex-col sm:p-0">
          <div className="relative col-start-1 row-start-1 h-24 w-24 self-start overflow-hidden rounded-lg sm:aspect-[16/10] sm:h-auto sm:w-full sm:rounded-none">
            {featuredImage ? (
              <Image
                src={featuredImage.url}
                alt={altText}
                fill
                sizes="(max-width: 639px) 96px, (max-width: 1023px) 50vw, 400px"
                preload={priority}
                style={{
                  objectFit:  "cover",
                  transform:  hov ? "scale(1.04)" : "scale(1)",
                  transition: "transform 700ms cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              />
            ) : (
              <ImagePlaceholder />
            )}
          </div>

          {/* Cabecera: marca (+ fecha a la derecha desde sm) / título. */}
          <div className="col-start-2 row-start-1 min-w-0 sm:px-6 sm:pt-6">
            <div className="flex items-baseline justify-between gap-3">
              <p
                className="min-w-0 truncate font-mono uppercase"
                style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.12em", color: "var(--color-bordo)" }}
              >
                {marca}
              </p>
              <p
                className="hidden shrink-0 font-mono sm:block"
                style={{ fontSize: "var(--fs-eyebrow)", color: "var(--color-gris-bordo)", opacity: 0.6 }}
              >
                {fecha}
              </p>
            </div>
            <p
              className="mt-1.5 font-playfair sm:mt-3 sm:text-balance"
              style={{ fontSize: "var(--fs-lead)", fontWeight: 600, color: "var(--color-negro-bordo)", lineHeight: 1.3 }}
            >
              {titulo}
            </p>
            <p
              className="mt-2 font-mono sm:hidden"
              style={{ fontSize: "var(--fs-eyebrow)", color: "var(--color-gris-bordo)", opacity: 0.6 }}
            >
              {fecha}
            </p>
            {showBadge && (
              <span
                className="mt-3 inline-block font-mono uppercase"
                style={{
                  fontSize:      "var(--fs-micro)",
                  letterSpacing: "0.1em",
                  borderRadius:  100,
                  padding:       "4px 12px",
                  ...BADGE_STYLES[estado],
                }}
              >
                {STATUS_LABELS[estado]}
              </span>
            )}
          </div>

          <div
            className="col-span-2 row-start-2 mt-4 flex flex-col self-stretch pt-4 sm:mx-6 sm:mt-5 sm:flex-1 sm:pb-6"
            style={{ borderTop: "1px solid rgba(201, 168, 130, 0.2)" }}
          >
            <p
              className="font-sans"
              style={{
                fontSize:        "var(--fs-caption)",
                color:           "var(--color-gris-bordo)",
                lineHeight:      "var(--lh-relaxed)",
                overflow:        "hidden",
                display:         "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
              } as React.CSSProperties}
            >
              {descripcion}
            </p>

            <span
              className="font-sans sm:mt-auto"
              style={{
                fontSize:   "var(--fs-caption)",
                color:      "var(--color-bordo)",
                fontWeight: 500,
                display:    "inline-flex",
                alignItems: "center",
                gap:        hov ? 8 : 4,
                paddingTop: 16,
                transition: "gap 0.3s ease",
              }}
            >
              Leer comunicado completo
              <ArrowRight size={13} strokeWidth={2} />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

// ─── Chips de clientes ────────────────────────────────────────────────────────

/**
 * Con un solo cliente distinto una fila de un chip es ruido: no filtra nada.
 * (Mismo criterio que MIN_PARA_CHIPS en components/resenas-content.tsx.)
 */
const MIN_CLIENTES_PARA_CHIPS = 2

function ClientChips({
  grupos,
  total,
  activo,
  onChange,
}: {
  grupos: CampaignClientGroup[]
  total: number
  activo: string | null
  onChange: (key: string | null) => void
}) {
  // En mobile la fila scrollea horizontal dentro del gutter de la página: 12
  // chips apilados serían 6 líneas, y hacer crecer el contenedor rompería el
  // overflow-x: clip de html+body.
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      role="group"
      aria-label="Filtrar campañas por cliente"
      className="no-scrollbar flex flex-nowrap gap-2.5 overflow-x-auto md:flex-wrap md:overflow-visible"
      style={{ marginBottom: 40 }}
    >
      {[null, ...grupos.map(g => g.key)].map((key) => {
        const grupo   = key === null ? null : grupos.find(g => g.key === key)!
        const label   = grupo?.name ?? "Todas"
        const count   = grupo?.count ?? total
        const esActivo = activo === key

        return (
          <motion.button
            key={key ?? "todas"}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={esActivo}
            whileTap={{ scale: tapScale }}
            transition={springSnappy}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-sans transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordo ${
              esActivo
                ? "border-bordo bg-bordo text-hueso"
                : "border-dorado/40 text-bordo hover:bg-bordo/8"
            }`}
            style={{ fontSize: "var(--fs-caption)", minHeight: 44 }}
          >
            {grupo?.logo && (
              <Image
                src={grupo.logo}
                alt=""
                width={20}
                height={20}
                style={{ width: 20, height: 20, objectFit: "contain" }}
              />
            )}
            {label}
            <span
              className={`font-mono tabular-nums ${esActivo ? "text-hueso/65" : "text-bordo/55"}`}
              style={{ fontSize: "var(--fs-micro)" }}
            >
              {count}
            </span>
          </motion.button>
        )
      })}
    </motion.div>
  )
}

// ─── Grid de campañas ─────────────────────────────────────────────────────────

/** Tarjetas por tanda: 3 filas de la grilla de escritorio. */
const PAGE_SIZE = 9

function CampanaGrid({ campaigns }: { campaigns: Campaign[] }) {
  const [activeClient, setActiveClient] = useState<string | null>(null)
  const [limit, setLimit] = useState(PAGE_SIZE)

  // Al cambiar de cliente se vuelve a la primera tanda.
  const selectClient = (key: string | null) => {
    setActiveClient(key)
    setLimit(PAGE_SIZE)
  }

  const grupos = useMemo(() => groupCampaignsByClient(campaigns), [campaigns])

  const visibles = useMemo(
    () => campaigns.filter(c => !activeClient || campaignClientKey(c) === activeClient),
    [campaigns, activeClient],
  )

  return (
    <section className="bg-hueso-oscuro py-20 lg:py-24">
      <div className="max-w-7xl mx-auto" style={{ padding: "0 clamp(20px, 5vw, 64px)" }}>

        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col mb-12"
        >
          <motion.p
            variants={fadeUp}
            className="font-mono uppercase"
            style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em", color: "var(--color-bordo)" }}
          >
            En curso
          </motion.p>
          <motion.div
            variants={fadeUp}
            style={{ width: 40, height: 1, background: "var(--color-dorado)", margin: "16px 0 20px" }}
          />
          <motion.h2
            variants={fadeUp}
            className="font-playfair font-bold"
            style={{ fontSize: "var(--fs-h2)", color: "var(--color-negro-bordo)" }}
          >
            Campañas en curso
          </motion.h2>
        </motion.div>

        {grupos.length >= MIN_CLIENTES_PARA_CHIPS && (
          <ClientChips
            grupos={grupos}
            total={campaigns.length}
            activo={activeClient}
            onChange={selectClient}
          />
        )}

        {visibles.length === 0 ? (
          <p
            className="font-mono"
            style={{ fontSize: "var(--fs-caption)", color: "var(--color-gris-bordo)" }}
          >
            No hay campañas de este cliente.
          </p>
        ) : (
        <div
          // key por cliente: al cambiar de chip la lista se remonta y las cards
          // vuelven a entrar escalonadas, en vez de reordenarse sin transición.
          key={activeClient ?? "todas"}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
        >
          {visibles.slice(0, limit).map((c, i) => {
            // images viene ya ordenado por position ASC desde lib/campaigns.ts.
            // La foto destacada es siempre la primera (menor position).
            const first = c.images?.[0]
            const featuredImage = first
              ? { url: first.url, alt: first.alt }
              : null
            return (
              <CampanaCard
                key={c.id}
                marca={c.brand}
                titulo={c.title}
                estado={c.status}
                fecha={c.date}
                descripcion={hasHtmlTags(c.description) ? htmlToPlainText(c.description) : c.description}
                href={`/campanas/${c.slug}`}
                featuredImage={featuredImage}
                priority={i === 0}
                // Escalonado por columna (fila de 3 en escritorio).
                delay={(i % 3) * 0.08}
              />
            )
          })}
        </div>
        )}

        {/* Paginación: antes se listaban todas (37 tarjetas, ~17.000 px de
            scroll). Ahora van de a 9, con el total a la vista. */}
        {visibles.length > limit && (
          <div className="mt-12 flex flex-col items-center gap-3">
            <p className="font-mono uppercase text-gris-bordo/70" style={{ fontSize: "var(--fs-micro)", letterSpacing: "0.14em" }}>
              Mostrando {Math.min(limit, visibles.length)} de {visibles.length}
            </p>
            <motion.button
              type="button"
              onClick={() => setLimit((l) => l + PAGE_SIZE)}
              whileTap={{ scale: tapScale }}
              transition={springSnappy}
              className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-bordo px-7 py-3 font-sans font-semibold text-bordo transition-colors hover:bg-bordo hover:text-hueso"
              style={{ fontSize: "var(--fs-caption)" }}
            >
              Ver más comunicados
              <ArrowRight size={14} strokeWidth={2} className="rotate-90 transition-transform duration-200 group-hover:translate-y-0.5" />
            </motion.button>
          </div>
        )}

      </div>
    </section>
  )
}

// ─── Estado vacío ─────────────────────────────────────────────────────────────

function CampanaEmpty() {
  const [hov, setHov] = useState(false)

  return (
    <section
      className="bg-hueso-oscuro"
      style={{ padding: "clamp(80px, 14vh, 140px) clamp(20px, 5vw, 64px)" }}
    >
      <div className="max-w-7xl mx-auto" style={{ textAlign: "center" }}>
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="flex flex-col items-center"
        >
          <motion.div
            variants={fadeUp}
            style={{ width: 40, height: 1, background: "var(--color-dorado)", marginBottom: 32 }}
          />

          <motion.p
            variants={fadeUp}
            className="font-playfair"
            style={{
              fontSize:   "var(--fs-h3)",
              fontWeight: 600,
              color:      "var(--color-negro-bordo)",
              lineHeight: 1.3,
              marginBottom: 12,
            }}
          >
            Próximamente nuevas campañas.
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="font-sans"
            style={{ fontSize: "var(--fs-body)", color: "var(--color-gris-bordo)", lineHeight: "var(--lh-relaxed)", maxWidth: 420, marginBottom: 40 }}
          >
            Estamos preparando las próximas estrategias. Si tenés una historia para contar, empezá hoy.
          </motion.p>

          <motion.div variants={fadeUp}>
            <Link
              href="/#contacto"
              onMouseEnter={() => setHov(true)}
              onMouseLeave={() => setHov(false)}
              className="font-sans inline-flex items-center gap-2"
              style={{
                border:         "1.5px solid rgba(102,0,31,0.25)",
                borderRadius:   100,
                padding:        "12px 28px",
                fontSize:       "var(--fs-caption)",
                color:          "var(--color-bordo)",
                fontWeight:     500,
                textDecoration: "none",
                background:     hov ? "rgba(102,0,31,0.04)" : "transparent",
                transition:     "background 0.25s ease",
              }}
            >
              Conversemos
              <ArrowRight size={13} strokeWidth={2} />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Cierre: dos llamados (medios / empresas) ─────────────────────────────────

function CierreCard({
  title, desc, button, href, titleKey, descKey, scales,
}: {
  title: string
  desc: string
  button: string
  href: string
  titleKey: string
  descKey: string
  scales?: FieldScaleMap
}) {
  const [hov, setHov] = useState(false)
  const isAnchor = href.startsWith("#")
  const buttonProps = {
    onMouseEnter: () => setHov(true),
    onMouseLeave: () => setHov(false),
    className: "font-sans focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hueso",
    style: {
      display:        "inline-flex",
      alignItems:     "center",
      justifyContent: "center",
      gap:            8,
      minHeight:      44,
      background:     "var(--color-hueso)",
      color:          "var(--color-bordo)",
      borderRadius:   100,
      padding:        "12px 28px",
      fontSize:       "var(--fs-caption)",
      fontWeight:     600,
      textDecoration: "none",
      transform:      hov ? "translateY(-1px)" : "translateY(0)",
      boxShadow:      hov ? "0 4px 16px rgba(0,0,0,0.15)" : "none",
      transition:     "transform 0.25s ease, box-shadow 0.25s ease",
    } as React.CSSProperties,
  }
  const buttonContent = (
    <>
      {button}
      <ArrowRight size={14} strokeWidth={2.5} />
    </>
  )

  return (
    <motion.div
      variants={fadeUp}
      className="flex flex-col items-center text-center"
      style={{
        background:   "rgba(254,252,239,0.06)",
        border:       "1px solid rgba(254,252,239,0.16)",
        borderRadius: 16,
        padding:      "clamp(28px, 4vw, 36px) clamp(20px, 3vw, 32px)",
      }}
    >
      <h3
        className="font-playfair"
        {...fsStyle(scales?.[titleKey], { fontSize: "var(--fs-h4)", color: "var(--color-hueso)", fontWeight: 600, lineHeight: "var(--lh-snug)", margin: 0 }, titleKey)}
      >
        {title}
      </h3>
      <RichText
        html={desc}
        className="rich-inline font-sans"
        scale={scales?.[descKey]}
        fkey={descKey}
        style={{ fontSize: "var(--fs-body)", color: "rgba(254,252,239,0.75)", lineHeight: "var(--lh-relaxed)", marginTop: 12, maxWidth: 420 }}
      />
      <div style={{ marginTop: "auto", paddingTop: 24 }}>
        {isAnchor ? (
          <a href={href} {...buttonProps}>{buttonContent}</a>
        ) : (
          <Link href={href} {...buttonProps}>{buttonContent}</Link>
        )}
      </div>
    </motion.div>
  )
}

function CampanaCta({ content: c, scales }: { content: SectionContent; scales?: FieldScaleMap }) {
  return (
    <section
      className="relative"
      style={{
        background: "radial-gradient(ellipse at 25% 40%, rgba(140,26,53,0.35) 0%, transparent 65%), var(--color-bordo)",
        padding:    "80px 0",
      }}
    >
      <motion.div
        variants={fadeUpStagger}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="max-w-5xl mx-auto"
        style={{ padding: "0 clamp(20px, 5vw, 64px)" }}
      >
        <motion.h2
          variants={fadeUp}
          className="font-playfair text-center mx-auto"
          {...fsStyle(scales?.["cierre.title"], { fontSize: "var(--fs-h3)", color: "var(--color-hueso)", fontStyle: "italic", lineHeight: "var(--lh-snug)", maxWidth: 720, textWrap: "balance" }, "cierre.title")}
        >
          {c.title}
        </motion.h2>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          <CierreCard
            title={c.medios_title}
            desc={c.medios_desc}
            button={c.medios_button}
            // Mismo formulario de suscripción que está debajo en la página.
            href="#newsletter"
            titleKey="cierre.medios_title"
            descKey="cierre.medios_desc"
            scales={scales}
          />
          <CierreCard
            title={c.empresas_title}
            desc={c.empresas_desc}
            button={c.empresas_button}
            href="/#contacto"
            titleKey="cierre.empresas_title"
            descKey="cierre.empresas_desc"
            scales={scales}
          />
        </div>
      </motion.div>
    </section>
  )
}

// ─── Export principal ─────────────────────────────────────────────────────────

export function CampanasContent({
  campaigns = [],
  content,
  scales,
}: {
  campaigns?: Campaign[]
  content: Record<string, Record<string, string>>
  scales?: FieldScaleMap
}) {
  return (
    <>
      <CampanaHero content={content.hero} scales={scales} />
      <CampanaStats content={content.stats} />
      {campaigns.length === 0 ? (
        <CampanaEmpty />
      ) : (
        <CampanaGrid campaigns={campaigns} />
      )}
      <CampanaCta content={content.cierre} scales={scales} />
    </>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// REFERENCIA — Secciones hardcodeadas originales (pre-Supabase)
// Conservadas para guiar el seed de datos y como fallback visual.
// No eliminar hasta confirmar que el seed reproduce fielmente el diseño.
// ─────────────────────────────────────────────────────────────────────────────

/*
const STATS_HARDCODED = [
  { n: "3",          label: "campañas" },
  { n: "activas",    label: "ahora mismo" },
  { n: "Jun. 2026",  label: "última campaña" },
  { n: "+15",        label: "medios activados" },
]

const MODELOS_LYNKCO = [
  {
    nombre: "Lynk & Co 01",
    desc: "El SUV que inaugura la experiencia premium, equilibrando versatilidad, eficiencia y diseño atemporal.",
  },
  {
    nombre: "Lynk & Co 06",
    desc: "Mayor refinamiento interior y dinámica de conducción deportiva, pensado para quienes buscan destacarse.",
  },
  {
    nombre: "Lynk & Co 08",
    desc: "El flagship. Lujo, espacio y tecnología sin límites para el segmento ejecutivo que busca confort superior.",
  },
]

const PILLS_LYNKCO    = ["PHEV", "5★ Euro NCAP", "Diseño escandinavo"]
const PILLS_MATERIALES = ["Ladrillos", "Hierro", "Cemento"]

function LynkCoGrupoPresidente() { ... }  // ver git history para código completo
function BolsaComercioMosto()    { ... }
function CapillaCarloAcutis()    { ... }
*/
