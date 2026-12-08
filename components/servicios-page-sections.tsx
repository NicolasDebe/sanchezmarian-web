"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { fallbacksFor } from "@/lib/servicios-schema"
import { RichText } from "@/components/ui/RichText"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { IsotipoInfinito } from "@/components/ui/isotipo-infinito"
import { DrawnLine } from "@/components/ui/drawn-line"
import { ServiceFeatureCard } from "@/components/servicios/service-feature-card"
import { SnapRail } from "@/components/ui/snap-rail"
import { MobileDisclosure } from "@/components/ui/mobile-disclosure"
import { SectionChipNav } from "@/components/ui/section-chip-nav"
import { Conexiones } from "@/components/conexiones"
import { ResenasPreview } from "@/components/resenas-preview"
import type { PublicTestimonial } from "@/lib/testimonials"
import type { Connection } from "@/lib/connections"
import { fsStyle, type FieldScale, type FieldScaleMap } from "@/lib/text-size"
import { EASE } from "@/components/servicios/types"
import { HeroWords, heroSatelliteDelay, useHeroSatellite } from "@/components/ui/hero-reveal"

const mvp = { once: true, margin: "-80px" } as const
const PAD_X = "clamp(24px, 6vw, 96px)"

/* Convierte un longtext multilínea (un ítem por línea) en array no vacío. */
function lines(raw?: string): string[] {
  return (raw ?? "").split(/\n+/).map((s) => s.trim()).filter(Boolean)
}
/* Separa párrafos por línea(s) en blanco. */
function paragraphs(raw?: string): string[] {
  return (raw ?? "").split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)
}
/* Rótulo corto para el índice de secciones: el título hasta el primer « y »
   («Relaciones públicas y eventos» → «Relaciones públicas»). Sale del título
   editable, así nunca queda desactualizado si Marian lo cambia. */
function shortLabel(raw?: string): string {
  const t = (raw ?? "").replace(/[.:]+$/, "").trim()
  const cut = t.split(/\s+y\s+/i)[0].trim()
  const base = cut.length >= 4 ? cut : t
  return base.charAt(0).toUpperCase() + base.slice(1)
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 1 — HERO (se mantiene el diseño existente aprobado por el cliente).
   La animación (HeroWords + satélites) vive en components/ui/hero-reveal.tsx
   y es la misma que usan todos los heros del sitio.
   ════════════════════════════════════════════════════════════════════════ */
function HeroSection({ hero, scales }: { hero: Record<string, string>; scales?: FieldScaleMap }) {
  const reduced = useReducedMotion()
  const satelliteDelay = reduced ? 0 : heroSatelliteDelay(hero.h1)
  const eyebrow = (hero.eyebrow ?? "Servicios").trim()
  const description = (hero.description ?? "").trim()

  const satellite = useHeroSatellite(satelliteDelay)

  return (
    <section
      // En el celular el hero mide lo que su texto (antes ocupaba 80% de la
      // pantalla con aire vacío y el isotipo debajo); desde md, como siempre.
      className="relative flex flex-col justify-center overflow-hidden bg-hueso pb-12 pt-10 md:min-h-[90vh] md:pb-24 md:pt-[120px]"
      style={{ paddingInline: PAD_X }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(110% 80% at 100% 0%, var(--color-arena) 0%, transparent 55%)", opacity: 0.4 }} />
      <TextureOverlay texture="paperGrain" opacity={0.14} />

      <div className="relative mx-auto grid w-full items-center gap-x-12 gap-y-14 lg:grid-cols-[1fr_auto]" style={{ maxWidth: 1180 }}>
        <div>
          <motion.div {...satellite(0)} className="mb-5 md:mb-7">
            <span
              className="inline-flex items-center gap-2 rounded-full border border-dorado/60 bg-arena/40 font-mono uppercase text-bordo"
              {...fsStyle(scales?.["hero.eyebrow"], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em", padding: "8px 16px" }, "hero.eyebrow")}
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-dorado" />
              {eyebrow}
            </span>
          </motion.div>

          <motion.div aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduced ? 0 : 0.7, ease: EASE, delay: reduced ? 0 : satelliteDelay + 0.05 }} className="mb-6 h-px origin-left bg-dorado md:mb-8" style={{ width: "clamp(60px, 10vw, 120px)" }} />

          <HeroWords text={hero.h1} as="h1" className="font-playfair font-bold text-negro-bordo" {...fsStyle(scales?.["hero.h1"], { fontSize: "calc(clamp(36px, 5.4vw, 88px) * var(--text-scale))", lineHeight: "var(--lh-tight)", letterSpacing: "-0.03em", maxWidth: "18ch" }, "hero.h1")} />

          {description && (
            <motion.div {...satellite(0.15)} className="mt-6 font-sans text-gris-bordo md:mt-8" {...fsStyle(scales?.["hero.description"], { fontSize: "calc(clamp(16px, 1.4vw, 20px) * var(--text-scale))", lineHeight: "var(--lh-base)", maxWidth: 560 }, "hero.description")}>
              <RichText html={description} className="rich-inline" />
            </motion.div>
          )}
        </div>

        <motion.div
          {...satellite(0.1)}
          className="hidden flex-col items-start gap-6 md:flex lg:items-center lg:pl-8"
          style={{ color: "var(--color-bordo)" }}
        >
          <IsotipoInfinito size="hero" color="var(--color-bordo)" />
          <DrawnLine vertical width={80} thickness={1} color="var(--color-dorado)" origin="left" delay={satelliteDelay + 0.2} />
          <span className="font-mono uppercase text-bordo/70" style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.22em" }}>
            Mendoza — AR
          </span>
        </motion.div>
      </div>

      <motion.span aria-hidden {...satellite(0.25)} className="absolute hidden font-mono uppercase text-bordo/55 md:block" style={{ bottom: 36, right: "clamp(28px, 6vw, 96px)", fontSize: "var(--fs-eyebrow)", letterSpacing: "0.22em" }}>
        Estrategia en Comunicación
      </motion.span>
    </section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SISTEMA VISUAL ÚNICO — átomos, card reutilizable y listas con guión.
   ════════════════════════════════════════════════════════════════════════ */
/* Los átomos aceptan `scale`/`fkey` para que CUALQUIER texto editable pueda
   ajustarse desde /admin sin duplicar markup: el fkey viaja al elemento real. */
function Eyebrow({ children, centered, scale, fkey }: { children: ReactNode; centered?: boolean; scale?: FieldScale; fkey?: string }) {
  return (
    <p
      className="font-mono uppercase text-bordo"
      {...fsStyle(scale, { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em", textAlign: centered ? "center" : "left" }, fkey)}
    >
      {children}
    </p>
  )
}
function GoldLine({ centered, flush }: { centered?: boolean; flush?: boolean }) {
  return <div className="bg-dorado" style={{ width: 40, height: 1, margin: centered ? "16px auto 24px" : `${flush ? 0 : 16}px 0 24px` }} />
}
function BlockTitle({ children, scale, fkey }: { children: ReactNode; scale?: FieldScale; fkey?: string }) {
  return (
    <h2
      className="font-playfair font-bold text-negro-bordo"
      {...fsStyle(scale, { fontSize: "var(--fs-h2)", lineHeight: 1.12, letterSpacing: "-0.02em", maxWidth: "20ch" }, fkey)}
    >
      {children}
    </h2>
  )
}
/* Label: DM Mono uppercase --bordo opacity 0.7. */
function Label({ children, scale, fkey, as: Tag = "p" }: { children: ReactNode; scale?: FieldScale; fkey?: string; as?: "p" | "span" }) {
  return (
    <Tag
      className="block font-mono uppercase text-bordo/70"
      {...fsStyle(scale, { fontSize: "var(--fs-micro)", letterSpacing: "0.18em" }, fkey)}
    >
      {children}
    </Tag>
  )
}
/* Título de desplegable en el celular para los bloques cuyo encabezado en
   escritorio es solo una etiqueta mono («El trabajo incluye»): en el teléfono
   esa etiqueta diminuta no se leía como algo que se puede abrir. */
function DisclosureTitle({ children }: { children: ReactNode }) {
  return (
    <span className="block font-sans font-medium text-negro-bordo" style={{ fontSize: "calc(16px * var(--text-scale))", lineHeight: 1.35 }}>
      {children}
    </span>
  )
}

/* Párrafos de introducción de sección: DM Sans 16px --gris-bordo. El tamaño
   (scale) se aplica al contenedor: los <p> heredan el --text-scale local. */
function Intro({ text, scale, fkey }: { text?: string; scale?: FieldScale; fkey?: string }) {
  return (
    <div className="mt-6 flex flex-col gap-4" {...fsStyle(scale, { maxWidth: 760 }, fkey)}>
      {paragraphs(text).map((p, i) => (
        <p key={i} className="font-sans text-gris-bordo" style={{ fontSize: "var(--fs-body-lg)", lineHeight: "var(--lh-relaxed)" }}>{p}</p>
      ))}
    </div>
  )
}

/* Listas de la página: guión corto (—) en --bordo, indent y line-height 1.7.
   `twoCol` divide la lista en 2 columnas dentro de la card (solo desktop). */
function DashList({ items, twoCol, scale, fkey }: { items?: string; twoCol?: boolean; scale?: FieldScale; fkey?: string }) {
  return (
    <ul
      className={twoCol ? "pl-4 sm:columns-2 sm:gap-x-12" : "flex flex-col gap-2 pl-4"}
      {...fsStyle(scale, undefined, fkey)}
    >
      {lines(items).map((it, i) => (
        <li
          key={i}
          className={`flex gap-2.5 font-sans text-gris-bordo${twoCol ? " mb-2.5 break-inside-avoid" : ""}`}
          style={{ fontSize: "var(--fs-body)", lineHeight: 1.7 }}
        >
          <span aria-hidden className="shrink-0 select-none text-bordo">—</span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  )
}

/* Sección con fondo configurable (ritmo del scroll) y reveal al entrar.
   `id` habilita anchors (p.ej. #servicio-1) con offset para el nav fijo. */
function Section({ bg, id, children }: { bg: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={`${bg} py-12 md:py-24 scroll-mt-[124px] md:scroll-mt-[132px] lg:scroll-mt-28`} style={{ paddingInline: PAD_X }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={mvp}
        transition={{ duration: 0.6, ease: EASE }}
        className="mx-auto w-full"
        style={{ maxWidth: 1180 }}
      >
        {children}
      </motion.div>
    </section>
  )
}

function BlockHeader({ c, section, scales }: { c: Record<string, string>; section: string; scales?: FieldScaleMap }) {
  const eyebrow = (c.eyebrow ?? "").trim()
  return (
    <div style={{ maxWidth: 760 }}>
      {eyebrow ? (
        <Eyebrow scale={scales?.[`${section}.eyebrow`]} fkey={`${section}.eyebrow`}>{eyebrow}</Eyebrow>
      ) : null}
      <GoldLine flush={!eyebrow} />
      <BlockTitle scale={scales?.[`${section}.title`]} fkey={`${section}.title`}>{c.title}</BlockTitle>
      <Intro text={c.intro} scale={scales?.[`${section}.intro`]} fkey={`${section}.intro`} />
    </div>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 2 — PILARES (3 cards, jerarquía por línea dorada) — fondo --arena
   ════════════════════════════════════════════════════════════════════════ */
function PilaresSection({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  const pilares = [1, 2, 3].map((n) => ({
    n,
    title: c[`pilar_${n}_title`],
    items: c[`pilar_${n}_items`],
  }))
  return (
    <Section bg="bg-arena" id="pilares">
      <div style={{ maxWidth: 760 }}>
        <Eyebrow scale={scales?.["pilares.eyebrow"]} fkey="pilares.eyebrow">{c.eyebrow}</Eyebrow>
        <GoldLine />
        <BlockTitle scale={scales?.["pilares.title"]} fkey="pilares.title">{c.title}</BlockTitle>
      </div>

      {/* En el celular los 3 pilares pasan de costado (carril deslizable). */}
      <div className="mt-8 md:mt-14">
        <SnapRail label="Pilares del servicio" gridClassName="md:grid md:grid-cols-3 md:gap-6">
        {pilares.map((p) => (
          <ServiceFeatureCard key={p.n} className="flex h-full flex-col">
            <span aria-hidden className="mb-5 h-px w-8 bg-dorado" />
            <p
              className="font-playfair font-bold text-negro-bordo"
              {...fsStyle(scales?.[`pilares.pilar_${p.n}_title`], { fontSize: "calc(24px * var(--text-scale))", lineHeight: 1.2, marginBottom: 16 }, `pilares.pilar_${p.n}_title`)}
            >
              {`0${p.n} · ${p.title}`}
            </p>
            <DashList items={p.items} scale={scales?.[`pilares.pilar_${p.n}_items`]} fkey={`pilares.pilar_${p.n}_items`} />
          </ServiceFeatureCard>
        ))}
        </SnapRail>
      </div>

      {/* La nota final (intro_note) es la bisagra hacia el catálogo. */}
      <RichText
        html={c.intro_note}
        className="rich-inline mt-10 font-sans italic text-gris-bordo text-center md:mt-14"
        style={{ fontSize: "var(--fs-body)", lineHeight: 1.75, maxWidth: 720, marginInline: "auto" }}
        scale={scales?.["pilares.intro_note"]}
        fkey="pilares.intro_note"
      />
    </Section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 3 — SERVICIO 01 · Estrategia (grid 2x2 de cards) — fondo --hueso
   ════════════════════════════════════════════════════════════════════════ */
function Bloque01({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  const points = [1, 2, 3, 4]
    .map((n) => ({ n, title: c[`sub_${n}_title`] ?? "", desc: c[`sub_${n}_desc`] ?? "" }))
    .filter((p) => p.title.trim())

  return (
    <Section bg="bg-hueso" id="servicio-1">
      <BlockHeader c={c} section="servicio_01" scales={scales} />
      <div className="mt-10 md:mt-12">
        <Label scale={scales?.["servicio_01.includes_label"]} fkey="servicio_01.includes_label">{c.includes_label}</Label>
        {/* Celular: desplegables (título a la vista, detalle a un toque). */}
        <div className="mt-4 grid gap-3 md:mt-6 md:grid-cols-2 md:gap-6">
          {points.map((p) => (
            <MobileDisclosure
              key={p.n}
              bodyClassName="md:mt-2"
              header={
                <>
                  <span aria-hidden className="mb-4 hidden h-1.5 w-1.5 rounded-full bg-dorado md:block" />
                  <span
                    className="block font-sans font-medium text-negro-bordo"
                    {...fsStyle(scales?.[`servicio_01.sub_${p.n}_title`], { fontSize: "calc(18px * var(--text-scale))", lineHeight: 1.3 }, `servicio_01.sub_${p.n}_title`)}
                  >
                    {p.title}
                  </span>
                </>
              }
            >
              <p
                className="font-sans text-gris-bordo"
                {...fsStyle(scales?.[`servicio_01.sub_${p.n}_desc`], { fontSize: "var(--fs-body)", lineHeight: 1.7 }, `servicio_01.sub_${p.n}_desc`)}
              >
                {p.desc}
              </p>
            </MobileDisclosure>
          ))}
        </div>
      </div>
    </Section>
  )
}

/* Card de modalidad / sub-bloque: título Playfair + lista con guiones. */
function TitledCard({
  title,
  items,
  scales,
  section,
  titleField,
  itemsField,
}: {
  title: string
  items: string
  scales?: FieldScaleMap
  section: string
  titleField: string
  itemsField: string
}) {
  return (
    <MobileDisclosure
      bodyClassName="md:mt-5"
      header={
        <span
          className="block font-playfair font-bold text-negro-bordo"
          {...fsStyle(scales?.[`${section}.${titleField}`], { fontSize: "var(--fs-lead)", lineHeight: 1.2 }, `${section}.${titleField}`)}
        >
          {title}
        </span>
      }
    >
      <DashList items={items} scale={scales?.[`${section}.${itemsField}`]} fkey={`${section}.${itemsField}`} />
    </MobileDisclosure>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 4 — SERVICIO 02 · Prensa (2 modalidades + card común) — fondo --arena
   ════════════════════════════════════════════════════════════════════════ */
function Bloque02({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  return (
    <Section bg="bg-arena" id="servicio-2">
      <BlockHeader c={c} section="servicio_02" scales={scales} />
      <div className="mt-8 grid gap-3 md:mt-10 md:grid-cols-2 md:gap-6">
        <TitledCard title={c.organica_label} items={c.organica_items} scales={scales} section="servicio_02" titleField="organica_label" itemsField="organica_items" />
        <TitledCard title={c.pautada_label} items={c.pautada_items} scales={scales} section="servicio_02" titleField="pautada_label" itemsField="pautada_items" />
      </div>
      <MobileDisclosure
        className="mt-3 md:mt-6"
        bodyClassName="md:mt-5"
        header={<Label as="span" scale={scales?.["servicio_02.includes_label"]} fkey="servicio_02.includes_label">{c.includes_label}</Label>}
        mobileHeader={<DisclosureTitle>{c.includes_label}</DisclosureTitle>}
      >
        <DashList items={c.includes_items} twoCol scale={scales?.["servicio_02.includes_items"]} fkey="servicio_02.includes_items" />
      </MobileDisclosure>
    </Section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 5 — SERVICIO 03 · RRPP (card + sub-servicio destacado) — fondo --hueso
   ════════════════════════════════════════════════════════════════════════ */
function Bloque03({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  return (
    <Section bg="bg-hueso" id="servicio-3">
      <BlockHeader c={c} section="servicio_03" scales={scales} />
      <MobileDisclosure
        className="mt-8 md:mt-10"
        bodyClassName="md:mt-5"
        header={<Label as="span" scale={scales?.["servicio_03.includes_label"]} fkey="servicio_03.includes_label">{c.includes_label}</Label>}
        mobileHeader={<DisclosureTitle>{c.includes_label}</DisclosureTitle>}
      >
        <DashList items={c.includes_items} scale={scales?.["servicio_03.includes_items"]} fkey="servicio_03.includes_items" />
      </MobileDisclosure>

      {c.closing?.trim() && (
        <p
          className="mt-6 font-sans italic text-gris-bordo md:mt-7"
          {...fsStyle(scales?.["servicio_03.closing"], { fontSize: "var(--fs-body-lg)", lineHeight: "var(--lh-relaxed)", maxWidth: 820 }, "servicio_03.closing")}
        >
          {c.closing}
        </p>
      )}

      <MobileDisclosure
        className="mt-3 md:mt-6"
        bodyClassName="md:mt-3"
        header={
          <>
            <Label as="span" scale={scales?.["servicio_03.sub_label"]} fkey="servicio_03.sub_label">{c.sub_label}</Label>
            <span
              className="mt-2 block font-playfair font-bold text-negro-bordo md:mt-3"
              {...fsStyle(scales?.["servicio_03.sub_title"], { fontSize: "var(--fs-lead)", lineHeight: 1.2 }, "servicio_03.sub_title")}
            >
              {c.sub_title}
            </span>
          </>
        }
      >
        {/* El fkey va en el contenedor: los párrafos heredan el --text-scale local. */}
        <div className="flex flex-col gap-4" {...fsStyle(scales?.["servicio_03.sub_desc"], undefined, "servicio_03.sub_desc")}>
          {paragraphs(c.sub_desc).map((p, i) => (
            <p key={i} className="font-sans text-gris-bordo" style={{ fontSize: "var(--fs-body-lg)", lineHeight: "var(--lh-relaxed)" }}>{p}</p>
          ))}
        </div>
      </MobileDisclosure>
    </Section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 6 — SERVICIO 04 · Oratoria (2 cards lado a lado) — fondo --arena
   ════════════════════════════════════════════════════════════════════════ */
function Bloque04({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  return (
    <Section bg="bg-arena" id="servicio-4">
      <BlockHeader c={c} section="servicio_04" scales={scales} />
      <div className="mt-8 grid gap-3 md:mt-10 md:grid-cols-2 md:gap-6">
        <TitledCard title={c.oratoria_label} items={c.oratoria_items} scales={scales} section="servicio_04" titleField="oratoria_label" itemsField="oratoria_items" />
        <TitledCard title={c.imagen_label} items={c.imagen_items} scales={scales} section="servicio_04" titleField="imagen_label" itemsField="imagen_items" />
      </div>
    </Section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   SECCIÓN 7 — CTA FINAL — fondo --bordo, texto --hueso, botón invertido.
   ════════════════════════════════════════════════════════════════════════ */
function FinalCTA({ c, scales }: { c: Record<string, string>; scales?: FieldScaleMap }) {
  return (
    <section className="bg-bordo text-center" style={{ paddingInline: PAD_X, paddingBlock: "clamp(56px, 8vw, 96px)" }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={mvp}
        transition={{ duration: 0.6, ease: EASE }}
        className="mx-auto flex flex-col items-center"
        style={{ maxWidth: 640 }}
      >
        {c.eyebrow?.trim() ? (
          <p
            className="font-mono uppercase text-hueso/70"
            {...fsStyle(scales?.["cta.eyebrow"], { fontSize: "var(--fs-eyebrow)", letterSpacing: "0.2em" }, "cta.eyebrow")}
          >
            {c.eyebrow}
          </p>
        ) : null}
        <div className="bg-dorado" style={{ width: 40, height: 1, margin: "16px auto 24px" }} />
        <h2 className="font-playfair font-bold text-hueso" {...fsStyle(scales?.["cta.title"], { fontSize: "var(--fs-h1)", lineHeight: "var(--lh-tight)", letterSpacing: "-0.02em" }, "cta.title")}>
          {c.title}
        </h2>
        <RichText
          html={c.description}
          className="rich-inline mt-6 font-sans text-hueso/80"
          style={{ fontSize: "var(--fs-lead)", lineHeight: "var(--lh-relaxed)", maxWidth: 520 }}
          scale={scales?.["cta.description"]}
          fkey="cta.description"
        />
        <Link
          href="/#contacto"
          className="group mt-10 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-hueso px-8 py-4 font-sans font-semibold text-bordo transition-all hover:bg-hueso-oscuro active:scale-[0.98]"
          {...fsStyle(scales?.["cta.button_text"], { fontSize: "var(--fs-body)" }, "cta.button_text")}
        >
          {c.button_text}
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
        </Link>
      </motion.div>
    </section>
  )
}

/* ════════════════════════════════════════════════════════════════════════
   ORQUESTADOR — Hero + Pilares + 4 servicios + CTA, con ritmo de fondos
   alternados (arena / hueso) para pausar el scroll largo.
   ════════════════════════════════════════════════════════════════════════ */
export function ServiciosPageSections({
  content,
  connections = [],
  resenas = [],
  resenasCopy,
  resenasScales,
  scales,
  conexionesCopy,
  globalScales,
}: {
  content?: {
    hero?: Record<string, string>
    pilares?: Record<string, string>
    servicio_01?: Record<string, string>
    servicio_02?: Record<string, string>
    servicio_03?: Record<string, string>
    servicio_04?: Record<string, string>
    cta?: Record<string, string>
  }
  connections?: Pick<Connection, "id" | "label">[]
  /** Reseñas publicadas (published_at desc). Las lee el server component. */
  resenas?: PublicTestimonial[]
  /** Copy del bloque de reseñas (page="resenas", section="preview"). */
  resenasCopy?: Record<string, string>
  /** Tamaños/fuentes por campo de la página "resenas". */
  resenasScales?: FieldScaleMap
  scales?: FieldScaleMap
  /** Encabezado del bloque Conexiones (global/conexiones). */
  conexionesCopy?: Record<string, string>
  /** Tamaños/fuentes de page="global". */
  globalScales?: FieldScaleMap
}) {
  const hero = { ...fallbacksFor("hero"), ...content?.hero }
  const pilares = { ...fallbacksFor("pilares"), ...content?.pilares }
  const s1 = { ...fallbacksFor("servicio_01"), ...content?.servicio_01 }
  const s2 = { ...fallbacksFor("servicio_02"), ...content?.servicio_02 }
  const s3 = { ...fallbacksFor("servicio_03"), ...content?.servicio_03 }
  const s4 = { ...fallbacksFor("servicio_04"), ...content?.servicio_04 }
  const cta = { ...fallbacksFor("cta"), ...content?.cta }

  return (
    <>
      <HeroSection hero={hero} scales={scales} />
      {/* Índice fijo de secciones (celular y tablet): queda pegado bajo el
          header mientras se recorren los pilares y los 4 servicios. */}
      <div>
        <SectionChipNav
          label="Ir a una sección de servicios"
          items={[
            { id: "pilares", label: shortLabel(pilares.eyebrow) || "Pilares" },
            { id: "servicio-1", label: shortLabel(s1.title) },
            { id: "servicio-2", label: shortLabel(s2.title) },
            { id: "servicio-3", label: shortLabel(s3.title) },
            { id: "servicio-4", label: shortLabel(s4.title) },
          ].filter((it) => it.label)}
        />
        <PilaresSection c={pilares} scales={scales} />
        <Bloque01 c={s1} scales={scales} />
        <Bloque02 c={s2} scales={scales} />
        <Bloque03 c={s3} scales={scales} />
        <Bloque04 c={s4} scales={scales} />
      </div>
      {/* Conexiones al fondo (fondo hueso: Bloque04 arena → hueso → CTA bordó). */}
      <Conexiones connections={connections} bg="bg-hueso" content={conexionesCopy} scales={globalScales} />
      {/* Reseñas: hueso-oscuro para no repetir el hueso de Conexiones antes
          del CTA bordó. */}
      <ResenasPreview
        resenas={resenas}
        content={resenasCopy}
        scales={resenasScales}
        bg="bg-hueso-oscuro"
      />
      <FinalCTA c={cta} scales={scales} />
    </>
  )
}
