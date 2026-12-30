"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "motion/react"
import { ArrowRight } from "lucide-react"
import { fadeUp, fadeUpStagger, springSnappy, tapScale } from "@/lib/animations"
import { HeroWords, heroSatelliteDelay, useHeroSatellite } from "@/components/ui/hero-reveal"
import { TextureOverlay } from "@/components/ui/texture-overlay"
import { RichText } from "@/components/ui/RichText"
import { fsStyle, type FieldScaleMap } from "@/lib/text-size"
import {
  BLOG_CATEGORIES,
  categoryLabel,
  formatPostDate,
  type BlogCardData,
  type BlogCategory,
} from "@/lib/types/blog"

type SectionContent = Record<string, string>

function BlogHero({ content: c, scales }: { content: SectionContent; scales?: FieldScaleMap }) {
  const satellite = useHeroSatellite(heroSatelliteDelay(c.title))

  return (
    <section
      className="relative overflow-hidden bg-hueso [--hero-pt:48px] md:[--hero-pt:clamp(80px,12vh,140px)]"
      style={{ paddingTop: "var(--hero-pt)", paddingBottom: "clamp(48px, 7vh, 80px)" }}
    >
      <TextureOverlay texture="paperGrain" opacity={0.2} />
      <div className="relative mx-auto max-w-7xl" style={{ padding: "0 clamp(20px, 5vw, 64px)" }}>
        <motion.div
          {...satellite(0)}
          style={{ width: 40, height: 1, background: "var(--color-dorado)", marginBottom: 28 }}
        />

        <h1
          aria-label={c.title}
          className="font-playfair"
          {...fsStyle(scales?.["hero.title"], {
            margin: 0,
            fontSize: "var(--fs-h1)",
            fontWeight: 600,
            color: "var(--color-negro-bordo)",
            lineHeight: "var(--lh-snug)",
          }, "hero.title")}
        >
          <HeroWords text={c.title} as="span" ariaHidden style={{ display: "block" }} />
        </h1>

        <motion.div {...satellite(0.1)}>
          <RichText
            html={c.description}
            className="rich-inline font-sans"
            scale={scales?.["hero.description"]}
            fkey="hero.description"
            style={{ fontSize: "var(--fs-body-lg)", color: "var(--color-gris-bordo)", lineHeight: "var(--lh-relaxed)", maxWidth: 620, marginTop: 20 }}
          />
        </motion.div>

        {c.intro?.trim() ? (
          <motion.div {...satellite(0.2)} className="mt-8 max-w-[720px] border-t border-dorado/40 pt-8">
            <RichText
              html={c.intro}
              className="rich-inline font-sans"
              scale={scales?.["hero.intro"]}
              fkey="hero.intro"
              style={{ fontSize: "var(--fs-body)", color: "var(--color-gris-bordo)", lineHeight: "var(--lh-relaxed)" }}
            />
          </motion.div>
        ) : null}
      </div>
    </section>
  )
}

function PostCard({ post, priority }: { post: BlogCardData; priority: boolean }) {
  return (
    <motion.li variants={fadeUp} className="h-full">
      <Link
        href={`/negocios-que-conectan/${post.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-bordo/6 bg-hueso transition-transform duration-500 hover:-translate-y-1 hover:border-bordo/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordo"
      >
        {post.cover_url && (
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image
              src={post.cover_url}
              alt={post.cover_alt || post.title}
              fill
              sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
              preload={priority}
              style={{ objectFit: "cover" }}
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-6">
          <p
            className="font-mono uppercase text-bordo"
            style={{ fontSize: "var(--fs-micro)", letterSpacing: "0.12em" }}
          >
            {categoryLabel(post.category)}
          </p>
          <h2
            className="mt-2 font-playfair text-negro-bordo"
            style={{ fontSize: "var(--fs-lead)", fontWeight: 600, lineHeight: 1.3 }}
          >
            {post.title}
          </h2>
          <p
            className="mt-3 line-clamp-3 font-sans text-gris-bordo"
            style={{ fontSize: "var(--fs-caption)", lineHeight: "var(--lh-relaxed)" }}
          >
            {post.excerpt}
          </p>
          <p
            className="mt-auto pt-5 font-mono text-gris-bordo/70"
            style={{ fontSize: "var(--fs-eyebrow)" }}
          >
            {formatPostDate(post.published_at)} · {post.minutes} min de lectura
          </p>
          <span
            className="mt-3 inline-flex items-center gap-1 font-sans font-medium text-bordo transition-all group-hover:gap-2"
            style={{ fontSize: "var(--fs-caption)" }}
          >
            Leer artículo
            <ArrowRight size={13} strokeWidth={2} />
          </span>
        </div>
      </Link>
    </motion.li>
  )
}

export function BlogContent({
  posts,
  content,
  scales,
}: {
  posts: BlogCardData[]
  content: Record<string, SectionContent>
  scales?: FieldScaleMap
}) {
  const [active, setActive] = useState<BlogCategory | null>(null)

  // Solo se ofrecen las categorías que tienen al menos una nota, y con una sola
  // no hay nada que filtrar.
  const used = BLOG_CATEGORIES.filter((c) => posts.some((p) => p.category === c.key))
  const visible = active ? posts.filter((p) => p.category === active) : posts

  return (
    <>
      <BlogHero content={content.hero} scales={scales} />

      <section className="bg-hueso-oscuro" style={{ padding: "clamp(56px, 9vh, 96px) 0" }}>
        <div className="mx-auto max-w-7xl" style={{ padding: "0 clamp(20px, 5vw, 64px)" }}>
          {posts.length === 0 ? (
            <div className="mx-auto max-w-xl text-center">
              {/* Con artículos publicados, las categorías son los filtros de abajo. */}
              <ul
                className="mb-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono uppercase text-bordo"
                style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.12em" }}
              >
                {BLOG_CATEGORIES.map((c) => (
                  <li key={c.key}>{c.label}</li>
                ))}
              </ul>
              <span aria-hidden className="mx-auto mb-6 block h-px w-10 bg-dorado" />
              <h2 className="font-playfair text-negro-bordo" style={{ fontSize: "var(--fs-h3)", fontWeight: 600 }}>
                {content.empty.title}
              </h2>
              <p
                className="mt-3 font-sans leading-relaxed text-gris-bordo"
                style={{ fontSize: "var(--fs-body)" }}
              >
                {content.empty.body}
              </p>
            </div>
          ) : (
            <>
              {used.length > 1 && (
                <div role="group" aria-label="Filtrar artículos por categoría" className="mb-10 flex flex-wrap gap-2.5">
                  {[null, ...used.map((c) => c.key)].map((key) => {
                    const selected = active === key
                    return (
                      <motion.button
                        key={key ?? "todas"}
                        type="button"
                        onClick={() => setActive(key)}
                        aria-pressed={selected}
                        whileTap={{ scale: tapScale }}
                        transition={springSnappy}
                        className={`inline-flex items-center rounded-full border px-4 py-2 font-sans transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordo ${
                          selected
                            ? "border-bordo bg-bordo text-hueso"
                            : "border-dorado/40 text-bordo hover:bg-bordo/8"
                        }`}
                        style={{ fontSize: "var(--fs-caption)", minHeight: 44 }}
                      >
                        {key ? categoryLabel(key) : "Todas"}
                      </motion.button>
                    )
                  })}
                </div>
              )}

              <motion.ul
                // key por categoría: al filtrar, las tarjetas vuelven a entrar.
                key={active ?? "todas"}
                variants={fadeUpStagger}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {visible.map((p, i) => (
                  <PostCard key={p.slug} post={p} priority={i === 0} />
                ))}
              </motion.ul>
            </>
          )}
        </div>
      </section>
    </>
  )
}
