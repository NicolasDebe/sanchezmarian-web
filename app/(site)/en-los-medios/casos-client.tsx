"use client"

import React, { useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "motion/react"
import { ArrowRight, ChevronDown, Headphones } from "lucide-react"
import { AudioPlayer } from "@/components/audio-player"
import {
  SCOPE_LABELS,
  clippingYear,
  type ClientWithClippings,
  type DbClient,
  type DbClipping,
} from "@/lib/clippings"
import { fadeUp, fadeUpStagger, revealCard, viewportOnce, springSnappy, tapScale } from "@/lib/animations"
import { HeroWords, heroNextLineDelay, heroSatelliteDelay, useHeroSatellite } from "@/components/ui/hero-reveal"
import { MotionLink } from "@/components/ui/motion-link"
import { RichText } from "@/components/ui/RichText"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { LoMasReciente } from "@/components/lo-mas-reciente"
import { fallbacksFor } from "@/lib/casos-schema"
import type { RecentNote } from "@/lib/recientes"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"

const FORMAT_BORDER: Record<string, string> = {
  Digital:   "var(--color-bordo)",
  Gráfico:   "var(--color-negro-bordo)",
  TV:        "var(--color-dorado)",
  Radio:     "var(--color-gris-bordo)",
  Streaming: "var(--color-bordo-claro)",
}

const EASE = [0.16, 1, 0.3, 1] as const

// ─── Timeline card ────────────────────────────────────────────────────────────

function TimelineCard({ ap }: { ap: DbClipping }) {
  const borderColor = FORMAT_BORDER[ap.format] ?? FORMAT_BORDER.Digital
  const hasAudio = !!ap.audio_url
  const hasUrl = !!ap.url

  // Imagen de la tarjeta: OG del enlace o subida propia. Si no hay ninguna, no
  // se renderiza NADA (ni placeholder ni hueco): la tarjeta queda como siempre.
  const imageEl = ap.image_url ? (
    <div
      style={{
        marginBottom: 14,
        borderRadius: 6,
        overflow: "hidden",
        aspectRatio: "16 / 9",
        background: "var(--color-arena)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ap.image_url}
        alt=""
        loading="lazy"
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
        // Si la imagen (típicamente una OG remota) no carga o dejó de existir,
        // ocultamos el contenedor: la tarjeta colapsa a su diseño de solo texto,
        // sin caja vacía. Respeta la regla "sin imagen = diseño de siempre".
        onError={(e) => {
          const box = e.currentTarget.parentElement
          if (box) box.style.display = "none"
        }}
      />
    </div>
  ) : null

  const head = (
    <div className="flex items-start justify-between gap-2" style={{ marginBottom: 6 }}>
      <span
        className="font-mono uppercase"
        style={{ fontSize: "var(--fs-micro)", letterSpacing: "0.12em", color: "var(--color-bordo)" }}
      >
        {ap.medium}
      </span>
      <span
        className="font-mono shrink-0"
        style={{
          fontSize: "var(--fs-micro)",
          padding: "2px 7px",
          borderRadius: 4,
          background: "var(--color-arena)",
          color: "var(--color-gris-bordo)",
          whiteSpace: "nowrap",
        }}
      >
        {SCOPE_LABELS[ap.scope] ?? ap.scope}
      </span>
    </div>
  )

  const titleEl = (
    <p
      className="font-sans"
      style={{
        fontSize: "var(--fs-caption)",
        color: "var(--color-negro-bordo)",
        lineHeight: "var(--lh-base)",
        overflow: "hidden",
        display: "-webkit-box",
        WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical",
      } as React.CSSProperties}
    >
      {ap.title}
    </p>
  )

  const yearEl = (
    <span
      className="font-mono"
      style={{ display: "block", marginTop: 6, fontSize: "var(--fs-micro)", color: "var(--color-gris-bordo)", opacity: 0.5 }}
    >
      {clippingYear(ap.published_at)}
    </span>
  )

  // ── Con audio: card NO clickeable (el player es interactivo) ──
  if (hasAudio) {
    return (
      <div
        style={{
          background: "var(--color-hueso)",
          borderRadius: 8,
          padding: "16px 20px",
          borderLeft: `2px solid ${borderColor}`,
        }}
      >
        {imageEl}
        {/* Badge de tipo */}
        <div
          className="flex items-center gap-1 font-mono uppercase"
          style={{ fontSize: "var(--fs-micro)", letterSpacing: "0.1em", color: "var(--color-bordo)", marginBottom: 8 }}
        >
          <Headphones size={11} />
          {hasUrl ? "Audio + Nota" : "Audio"}
        </div>

        {head}
        {titleEl}

        <AudioPlayer src={ap.audio_url!} duration={ap.audio_duration_seconds} variant="full" />

        {hasUrl && (
          <a
            href={ap.url!}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono inline-flex items-center gap-1 transition-opacity hover:opacity-70"
            style={{ marginTop: 10, fontSize: "var(--fs-eyebrow)", color: "var(--color-bordo)" }}
          >
            Ver nota original →
          </a>
        )}

        {yearEl}
      </div>
    )
  }

  // Filete dorado + año (footer de la variante editorial).
  const footerEl = (
    <div className="flex items-center gap-3" style={{ marginTop: 18 }}>
      <span aria-hidden style={{ width: 28, height: 1, background: "var(--color-dorado)" }} />
      <span
        className="font-mono"
        style={{ fontSize: "var(--fs-micro)", color: "var(--color-gris-bordo)", letterSpacing: "0.08em" }}
      >
        {clippingYear(ap.published_at)}
      </span>
    </div>
  )

  // ── Solo URL (o sin acción): card clickeable ──
  // Con imagen → diseño compacto de siempre. Sin imagen → "cita editorial":
  // fondo arena, titular Playfair serif grande y comilla dorada, para que la
  // tarjeta tenga presencia y no se lea como un hueco entre las fotos del muro.
  const inner = ap.image_url ? (
    <div
      style={{
        background: "var(--color-hueso)",
        borderRadius: 8,
        padding: "16px 20px",
        borderLeft: `2px solid ${borderColor}`,
      }}
    >
      {imageEl}
      {head}
      {titleEl}
      {yearEl}
    </div>
  ) : (
    <div
      className="flex flex-col"
      style={{
        background: "var(--color-arena)",
        borderRadius: 8,
        padding: "24px 24px 22px",
        borderLeft: `2px solid ${borderColor}`,
      }}
    >
      {/* Head editorial: medio + alcance (badge con tinte bordó para contrastar
          sobre el fondo arena). */}
      <div className="flex items-start justify-between gap-2" style={{ marginBottom: 4 }}>
        <span
          className="font-mono uppercase"
          style={{ fontSize: "var(--fs-micro)", letterSpacing: "0.12em", color: "var(--color-bordo)" }}
        >
          {ap.medium}
        </span>
        <span
          className="font-mono shrink-0"
          style={{
            fontSize: "calc(8px * var(--text-scale))",
            padding: "2px 6px",
            borderRadius: 4,
            background: "rgba(102,0,31,0.10)",
            color: "var(--color-bordo)",
            whiteSpace: "nowrap",
          }}
        >
          {SCOPE_LABELS[ap.scope] ?? ap.scope}
        </span>
      </div>

      {/* Comilla decorativa. */}
      <span
        aria-hidden
        className="font-playfair"
        style={{
          fontSize: "calc(44px * var(--text-scale))",
          lineHeight: 0.7,
          color: "var(--color-dorado)",
          marginTop: 8,
        }}
      >
        &ldquo;
      </span>

      {/* Titular serif tipo cita. */}
      <p
        className="font-playfair"
        style={{
          fontSize: "var(--fs-lead)",
          color: "var(--color-negro-bordo)",
          lineHeight: "var(--lh-snug)",
          marginTop: 6,
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 6,
          WebkitBoxOrient: "vertical",
        } as React.CSSProperties}
      >
        {ap.title}
      </p>

      {footerEl}
    </div>
  )

  return ap.url ? (
    <a
      href={ap.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-all hover:opacity-80"
      style={{ textDecoration: "none" }}
    >
      {inner}
    </a>
  ) : (
    <div>{inner}</div>
  )
}

// ─── Client timeline (masonry) ────────────────────────────────────────────────
// Muro de tarjetas tipo masonry: tolera alturas variables (tarjetas con imagen
// y sin imagen conviven) sin dejar huecos, y respira más que el zigzag anterior.
// Responsive por column-count: 1 (mobile) · 2 (sm) · 3 (lg). Cada tarjeta entra
// con un fade-up escalonado cuando el bloque del cliente se despliega.

function ClientTimeline({ apariciones }: { apariciones: DbClipping[] }) {
  if (apariciones.length === 0) return null

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 [column-gap:24px]">
      {apariciones.map((ap, i) => (
        <motion.div
          key={ap.id}
          className="mb-6 break-inside-avoid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + Math.min(i, 10) * 0.06, duration: 0.4, ease: EASE }}
        >
          <TimelineCard ap={ap} />
        </motion.div>
      ))}
    </div>
  )
}

// ─── Timeline client block ────────────────────────────────────────────────────

function TimelineClientBlock({
  client,
  apariciones,
  isOpen,
  onToggle,
}: {
  client: DbClient
  apariciones: DbClipping[]
  isOpen: boolean
  onToggle: () => void
}) {
  const [hov, setHov] = useState(false)

  return (
    <div
      id={`cliente-${client.slug}`}
      style={{ scrollMarginTop: 100 }}
    >
      {/* Header button */}
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`cliente-${client.slug}-notas`}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        className="w-full text-left"
        style={{
          background: "transparent",
          border: "none",
          cursor: "pointer",
          opacity: hov ? 0.82 : 1,
          transition: "opacity 0.15s ease",
          padding: 0,
        }}
      >
        <div className="flex items-center gap-4">
          {/* Logo */}
          {client.logo_url ? (
            <div
              className="shrink-0 flex items-center justify-center"
              style={{
                background: "white",
                borderRadius: 8,
                padding: "8px 12px",
                border: "1px solid rgba(0,0,0,0.06)",
              }}
            >
              <Image
                src={client.logo_url}
                alt={`Logo ${client.name}`}
                width={72}
                height={48}
                style={{ objectFit: "contain" }}
              />
            </div>
          ) : (
            <div
              className="shrink-0 flex items-center justify-center rounded-full font-mono font-bold"
              style={{
                width: 72,
                height: 72,
                background: "var(--color-arena)",
                color: "var(--color-bordo)",
                fontSize: "calc(24px * var(--text-scale))",
              }}
            >
              {client.name.charAt(0).toUpperCase()}
            </div>
          )}

          <span
            className="font-sans flex-1"
            style={{ fontWeight: 600, fontSize: "var(--fs-body-lg)", color: "var(--color-negro-bordo)" }}
          >
            {client.name}
          </span>

          {/* Cuántas notas hay adentro: ayuda a elegir qué abrir. */}
          {apariciones.length > 0 && (
            <span
              className="hidden shrink-0 font-mono uppercase sm:inline"
              style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.12em", color: "var(--color-gris-bordo)", opacity: 0.7 }}
            >
              {apariciones.length} {apariciones.length === 1 ? "nota" : "notas"}
            </span>
          )}

          <div
            className="shrink-0"
            style={{
              transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.3s ease",
            }}
          >
            <ChevronDown size={18} style={{ color: "var(--color-gris-bordo)" }} />
          </div>
        </div>

        {/* Gold separator */}
        <div
          style={{
            height: 1,
            background: "var(--color-dorado)",
            margin: "14px 0 0",
            opacity: 0.5,
          }}
        />
      </button>

      {/* Expandable timeline */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="body"
            id={`cliente-${client.slug}-notas`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            // Colapso (exit) más rápido que la apertura (~60%).
            exit={{ height: 0, opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ paddingTop: 20 }}>
              {apariciones.length > 0 && (
                <ClientTimeline apariciones={apariciones} />
              )}
              {apariciones.length === 0 && (
                <p
                  className="font-mono"
                  style={{ fontSize: "var(--fs-eyebrow)", color: "var(--color-gris-bordo)", opacity: 0.5, paddingBottom: 24 }}
                >
                  Próximamente — sin clippings cargados todavía
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Index button ─────────────────────────────────────────────────────────────

function IndexButton({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      className="font-sans cursor-pointer"
      style={{
        fontSize: "var(--fs-eyebrow)",
        color: hov ? "var(--color-bordo)" : "var(--color-gris-bordo)",
        background: "transparent",
        border: `1px solid ${hov ? "rgba(201,168,130,0.8)" : "rgba(201,168,130,0.3)"}`,
        borderRadius: 22,
        // Área táctil ≥44px (mobile): minHeight + centrado flex.
        minHeight: 44,
        display: "inline-flex",
        alignItems: "center",
        padding: "10px 18px",
        transition: "color 0.15s ease, border-color 0.15s ease",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </button>
  )
}

// ─── Toggle all button ────────────────────────────────────────────────────────

function ToggleAllButton({
  allExpanded,
  onToggle,
}: {
  allExpanded: boolean
  onToggle: () => void
}) {
  const [hov, setHov] = useState(false)
  return (
    <button
      type="button"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onToggle}
      className="font-sans font-medium shrink-0 cursor-pointer self-end"
      style={{
        // Píldora, como el resto de los botones del sitio (antes era el único
        // rectángulo de esquinas rectas).
        fontSize: "var(--fs-caption)",
        color: "var(--color-bordo)",
        background: hov ? "rgba(102,0,31,0.05)" : "transparent",
        border: `1px solid ${hov ? "var(--color-bordo)" : "rgba(102,0,31,0.3)"}`,
        borderRadius: 999,
        // Área táctil ≥44px (mobile): minHeight + centrado flex.
        minHeight: 44,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "10px 20px",
        transition: "border-color 0.15s ease, background 0.15s ease",
        whiteSpace: "nowrap",
        marginBottom: 4,
      }}
    >
      {allExpanded ? "Contraer todo" : "Expandir todo"}
    </button>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function CasosClient({
  content,
  clientsData,
  recientes,
  scales,
  newsletter,
}: {
  /** Bloque newsletter (server) que va ANTES del cierre, como en el resto del sitio. */
  newsletter?: React.ReactNode
  content?: {
    hero?: Record<string, string>
    stats?: Record<string, string>
    recientes?: Record<string, string>
    archivo?: Record<string, string>
  }
  clientsData: ClientWithClippings[]
  /** Las notas de «Lo más reciente», ya elegidas y en orden. */
  recientes: RecentNote[]
  scales?: FieldScaleMap
}) {
  const hero = { ...fallbacksFor("hero"), ...content?.hero }
  const satellite = useHeroSatellite(heroSatelliteDelay(hero.h1_pre, hero.h1_accent))
  // Las stats forman parte del hero: entran en cascada después del título.
  const statsStagger = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.045,
        delayChildren: heroSatelliteDelay(hero.h1_pre, hero.h1_accent) + 0.3,
      },
    },
  }
  const statsContent = { ...fallbacksFor("stats"), ...content?.stats }
  // `idx` viaja con cada stat para armar el data-fkey (stats.stat_N_number/label)
  // que el admin usa para ajustar tamaño y fuente de cada una por separado.
  const STATS = [1, 2, 3].map((n) => ({
    idx: n,
    n: statsContent[`stat_${n}_number`] ?? "",
    label: statsContent[`stat_${n}_label`] ?? "",
  }))
  // Todos los clientes arrancan cerrados: con uno abierto (a veces más de cien
  // notas) la página se volvía un scroll interminable.
  const [openClients, setOpenClients] = useState<Set<string>>(() => new Set())
  const archivo = { ...fallbacksFor("archivo"), ...content?.archivo }
  const recientesCopy = { ...fallbacksFor("recientes"), ...content?.recientes }
  const allExpanded = openClients.size === clientsData.length

  const handleIndexClick = (slug: string) => {
    setOpenClients((prev) => {
      if (prev.has(slug)) return prev
      return new Set([slug])
    })
    setTimeout(() => {
      document.getElementById(`cliente-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 40)
  }

  const handleHeaderToggle = (slug: string) => {
    setOpenClients((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      return next
    })
  }

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenClients(new Set())
    } else {
      setOpenClients(new Set(clientsData.map(({ client }) => client.slug)))
    }
  }

  return (
    <>
      {/* ── BLOQUE 1 — HERO ───────────────────────────────────────────────── */}
      <section
        // Celular: el hero arranca cerca del header (antes 120px de aire
        // vacío antes del título). Desde md, los valores de siempre.
        className="relative overflow-hidden bg-hueso pb-14 pt-12 md:pb-20 md:pt-[clamp(120px,20vw,160px)]"
      >
        <TextureOverlay texture="paperGrain" opacity={0.25} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col">
            {hero.eyebrow?.trim() ? (
              <motion.p
                {...satellite(0)}
                className="font-mono uppercase tracking-[0.22em]"
                {...fsStyle(scales?.["hero.eyebrow"], {
                  color: "var(--color-bordo)",
                  fontSize: "var(--fs-eyebrow)",
                }, "hero.eyebrow")}
              >
                {hero.eyebrow}
              </motion.p>
            ) : null}
            <motion.div
              {...satellite(0.05)}
              className="mt-4 mb-4"
              style={{ width: 40, height: 1, background: "var(--color-dorado)" }}
            />
            <h1
              aria-label={`${hero.h1_pre} ${hero.h1_accent}`}
              className="font-playfair font-bold leading-[1.1]"
              {...fsStyle(scales?.["hero.h1_pre"], {
                color: "var(--color-negro-bordo)",
                fontSize: "var(--fs-h1)",
                maxWidth: 700,
              }, "hero.h1_pre")}
            >
              <HeroWords text={hero.h1_pre} as="span" ariaHidden style={{ display: "block" }} />{" "}
              <HeroWords
                text={hero.h1_accent}
                as="em"
                ariaHidden
                delay={heroNextLineDelay(hero.h1_pre)}
                className="italic"
                style={{ display: "block", color: "var(--color-bordo)" }}
              />
            </h1>
            <motion.div
              {...satellite(0.15)}
              className="font-sans mt-6"
              {...fsStyle(scales?.["hero.description"], {
                fontSize: "var(--fs-body-lg)",
                color: "var(--color-gris-bordo)",
                maxWidth: 560,
                lineHeight: "var(--lh-relaxed)",
              }, "hero.description")}
            >
              <RichText html={hero.description} className="rich-inline" />
            </motion.div>
          </div>

          {/* Métricas: un solo bloque responsive (antes había una copia para
              escritorio y otra para celular, y en el HTML salían dos veces). */}
          <motion.div
            variants={statsStagger}
            initial="hidden"
            animate="visible"
            className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 sm:mt-[60px] sm:flex sm:gap-0"
          >
            {STATS.map((s, i) => (
              <motion.div
                key={s.idx}
                variants={revealCard}
                // La última ocupa el renglón entero en el celular («Multiplataforma»).
                className={i > 0 ? "last:col-span-2 sm:ml-8 sm:border-l sm:border-dorado/30 sm:pl-8" : ""}
              >
                <p
                  className="font-playfair leading-none"
                  {...fsStyle(scales?.[`stats.stat_${s.idx}_number`], {
                    fontSize: "calc(clamp(36px, 4vw, 48px) * var(--text-scale))",
                    color: "var(--color-bordo)",
                  }, `stats.stat_${s.idx}_number`)}
                >
                  {s.n}
                </p>
                <p
                  className="font-mono uppercase mt-2 sm:max-w-[220px]"
                  {...fsStyle(scales?.[`stats.stat_${s.idx}_label`], {
                    color: "var(--color-gris-bordo)",
                    letterSpacing: "0.12em",
                    lineHeight: 1.4,
                    fontSize: "var(--fs-eyebrow)",
                  }, `stats.stat_${s.idx}_label`)}
                >
                  {s.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── BLOQUE 2 — LO MÁS RECIENTE ────────────────────────────────────── */}
      <LoMasReciente title={recientesCopy.title} notes={recientes} scales={scales} />

      {/* ── BLOQUE 3 — HISTORIAL DE APARICIONES ───────────────────────────── */}
      <section className="bg-hueso-oscuro py-14 md:py-[100px]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">

          {/* Header + toggle all */}
          <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <motion.div
              variants={fadeUpStagger}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              <motion.h2
                variants={fadeUp}
                className="font-playfair font-bold text-negro-bordo"
                {...fsStyle(scales?.["archivo.title"], { fontSize: "var(--fs-h2)", lineHeight: "var(--lh-tight)" }, "archivo.title")}
              >
                {archivo.title}
              </motion.h2>
              <motion.div
                variants={fadeUp}
                style={{ width: 40, height: 1, background: "var(--color-dorado)", margin: "16px 0" }}
              />
              <motion.p
                variants={fadeUp}
                className="max-w-[560px] font-sans text-gris-bordo"
                {...fsStyle(scales?.["archivo.description"], { fontSize: "var(--fs-body)", lineHeight: "var(--lh-relaxed)" }, "archivo.description")}
              >
                {archivo.description}
              </motion.p>
            </motion.div>

            <ToggleAllButton allExpanded={allExpanded} onToggle={handleToggleAll} />
          </div>

          {/* Client index */}
          <motion.div
            variants={fadeUpStagger}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            // En el teléfono la fila scrollea de costado (como los filtros de
            // /sala-de-prensa): con 13 clientes en varias filas ocupaba media pantalla.
            className="no-scrollbar -mx-6 mb-8 flex gap-3 overflow-x-auto px-6 pb-1 sm:mx-0 sm:mb-14 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          >
            {clientsData.map(({ client }) => (
              <motion.div key={client.slug} variants={fadeUp} className="shrink-0">
                <IndexButton
                  label={client.name}
                  onClick={() => handleIndexClick(client.slug)}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Timeline blocks */}
          <div className="flex flex-col gap-8">
            {clientsData.map(({ client, clippings }) => (
              <TimelineClientBlock
                key={client.slug}
                client={client}
                apariciones={clippings}
                isOpen={openClients.has(client.slug)}
                onToggle={() => handleHeaderToggle(client.slug)}
              />
            ))}
          </div>
        </div>
      </section>

      {newsletter}

      {/* ── BLOQUE 4 — CTA ────────────────────────────────────────────────── */}
      <section className="bg-bordo py-16 md:py-[100px]">
        <motion.div
          variants={fadeUpStagger}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-7xl mx-auto px-6 lg:px-12 text-center"
        >
          <motion.h2
            variants={fadeUp}
            className="font-playfair"
            style={{
              fontSize: "var(--fs-h2)",
              color: "var(--color-hueso)",
              lineHeight: "var(--lh-snug)",
              fontWeight: 400,
            }}
          >
            ¿Qué historia tiene{" "}
            <br />
            <em className="italic font-bold" style={{ color: "var(--color-dorado)" }}>
              tu marca para contar?
            </em>
          </motion.h2>
          <motion.div variants={fadeUp} className="mt-10">
            <MotionLink
              href="/#contacto"
              whileTap={{ scale: tapScale }}
              transition={springSnappy}
              className="inline-flex items-center gap-2 font-sans font-semibold transition-opacity hover:opacity-85 group"
              style={{
                background: "var(--color-hueso)",
                color: "var(--color-bordo)",
                fontSize: "var(--fs-body)",
                padding: "14px 36px",
                borderRadius: 999,
              }}
            >
              Conversemos
              <ArrowRight
                size={15}
                strokeWidth={2.5}
                className="group-hover:translate-x-1 transition-transform"
              />
            </MotionLink>
          </motion.div>
        </motion.div>
      </section>
    </>
  )
}
