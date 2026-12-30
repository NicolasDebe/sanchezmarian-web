import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { NewsletterSection } from "@/components/newsletter-section"
import { RichText } from "@/components/ui/RichText"
import { getPostForPreview, getPublishedPost } from "@/lib/blog"
import { getOgDefaults, ogImageUrl, SITE_URL } from "@/lib/seo"
import { createClient } from "@/lib/supabase/server"
import { categoryLabel, formatPostDate, readingMinutes } from "@/lib/types/blog"

// Siempre fresca: la vista previa de borradores depende de la sesión.
export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ preview?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) return { title: "Negocios que conectan — Blog de Marian Sánchez", robots: { index: false } }

  const g = await getOgDefaults()
  const url = `${SITE_URL}/negocios-que-conectan/${post.slug}`
  const image = ogImageUrl(post.cover_url || g.og_default_image)
  const title = `${post.title} — Marian Sánchez`
  const handle = g.twitter_handle?.trim()

  return {
    title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: post.excerpt,
      url,
      siteName: g.og_site_name,
      locale: "es_AR",
      publishedTime: post.published_at,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.excerpt,
      images: [image],
      ...(handle ? { creator: handle, site: handle } : {}),
    },
  }
}

async function isAuthenticated(): Promise<boolean> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    return !!user
  } catch {
    return false
  }
}

export default async function BlogPostPage({ params, searchParams }: Props) {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams])

  let post = await getPublishedPost(slug)
  // Un borrador solo se ve con ?preview=true y sesión del panel iniciada.
  if (!post && preview === "true" && (await isAuthenticated())) {
    post = await getPostForPreview(slug)
  }
  if (!post) notFound()

  const isDraft = post.status === "draft"

  return (
    <>
      {isDraft && (
        <div className="text-center" style={{ background: "var(--color-bordo-oscuro)", padding: "10px 16px" }}>
          <p
            className="font-mono uppercase"
            style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.14em", color: "var(--color-hueso)" }}
          >
            Borrador — Vista previa, no es pública todavía
          </p>
        </div>
      )}

      <article
        className="bg-hueso [--hero-pt:40px] md:[--hero-pt:clamp(96px,13vh,140px)]"
        style={{ padding: "var(--hero-pt) clamp(20px, 5vw, 64px) clamp(56px, 9vh, 96px)" }}
      >
        <div className="mx-auto max-w-3xl">
          <Link
            href="/negocios-que-conectan"
            className="inline-flex items-center gap-2 font-sans text-gris-bordo transition-opacity hover:opacity-70"
            style={{ fontSize: "var(--fs-caption)" }}
          >
            <ArrowLeft size={13} strokeWidth={2} />
            Todos los artículos
          </Link>

          <header className="mt-8">
            <p
              className="font-mono uppercase text-bordo"
              style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.12em", lineHeight: 1.8 }}
            >
              {categoryLabel(post.category)} · {formatPostDate(post.published_at)} ·{" "}
              {readingMinutes(post.content)} min de lectura
            </p>
            <h1
              className="mt-4 font-playfair text-negro-bordo"
              style={{ fontSize: "var(--fs-h2)", fontWeight: 600, lineHeight: 1.2, textWrap: "balance" }}
            >
              {post.title}
            </h1>
            {post.excerpt && (
              <p
                className="mt-5 font-sans text-gris-bordo"
                style={{ fontSize: "var(--fs-body-lg)", lineHeight: "var(--lh-relaxed)" }}
              >
                {post.excerpt}
              </p>
            )}
          </header>

          {post.cover_url && (
            <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl">
              <Image
                src={post.cover_url}
                alt={post.cover_alt || post.title}
                fill
                sizes="(max-width: 767px) 100vw, 768px"
                preload
                style={{ objectFit: "cover" }}
              />
            </div>
          )}

          <RichText html={post.content} className="rich-content mt-10" />
        </div>
      </article>

      {/* Llamado a suscripción al pie de cada nota (Paso 27). */}
      <NewsletterSection />
    </>
  )
}
