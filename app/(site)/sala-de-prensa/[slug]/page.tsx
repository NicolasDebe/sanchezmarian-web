import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CampanaDetail } from "@/components/campana-detail"
import { NewsletterSection } from "@/components/newsletter-section"
import { getCampaignBySlug, getCampaignForPreview } from "@/lib/campaigns"
import { createClient } from "@/lib/supabase/server"
import { ogImageUrl, getOgDefaults, SITE_URL } from "@/lib/seo"

// Siempre fresca: lee Supabase en request time, nunca en build time,
// y el preview de borradores depende de cookies de sesión.
export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ preview?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const campaign = await getCampaignBySlug(slug)
  if (!campaign) return { title: "Sala de prensa — Marian Sánchez" }

  // Primera imagen de la campaña (images viene ordenada por position ASC en
  // getCampaignBySlug). Si no tiene fotos, cae a la imagen OG global.
  // ogImageUrl pasa la foto de Supabase Storage por el transform endpoint
  // (1200×630, JPEG, <600KB) para que WhatsApp no la descarte por peso.
  const g = await getOgDefaults()
  const firstImage = campaign.images?.[0]?.url
  const imageUrl = ogImageUrl(firstImage || g.og_default_image)
  const title = `${campaign.title} — Marian Sánchez`
  const url = `${SITE_URL}/sala-de-prensa/${campaign.slug}`

  return {
    title,
    description: campaign.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: campaign.description,
      url,
      siteName: g.og_site_name,
      locale: "es_AR",
      images: [{ url: imageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: campaign.description,
      images: [imageUrl],
      ...(g.twitter_handle?.trim() ? { creator: g.twitter_handle.trim(), site: g.twitter_handle.trim() } : {}),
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

function DraftBanner() {
  return (
    <div
      className="text-center"
      style={{ background: "var(--color-bordo-oscuro)", padding: "10px 16px" }}
    >
      <p
        className="font-mono uppercase"
        style={{ fontSize: "var(--fs-eyebrow)", letterSpacing: "0.14em", color: "var(--color-hueso)" }}
      >
        Borrador — Vista previa, no es pública todavía
      </p>
    </div>
  )
}

export default async function CampanaPage({ params, searchParams }: Props) {
  const [{ slug }, { preview }] = await Promise.all([params, searchParams])

  let campaign = await getCampaignBySlug(slug)
  // Un borrador solo se ve con ?preview=true y sesión del panel iniciada.
  if (!campaign && preview === "true" && (await isAuthenticated())) {
    campaign = await getCampaignForPreview(slug)
  }
  if (!campaign) notFound()

  return (
    <>
      {campaign.status === "draft" && <DraftBanner />}
      <CampanaDetail campaign={campaign} newsletter={<NewsletterSection />} />
    </>
  )
}
