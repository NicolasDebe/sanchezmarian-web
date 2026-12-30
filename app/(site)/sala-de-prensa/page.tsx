import type { Metadata } from "next"
import { CampanasContent } from "@/components/campanas-content"
import { MobileCtaBar } from "@/components/ui/mobile-cta-bar"
import { NewsletterSection } from "@/components/newsletter-section"
import { getPublicCampaigns } from "@/lib/campaigns"
import { getPageContent, getTextScales } from "@/lib/content"
import { CAMPANAS_PAGE, CAMPANAS_SECTIONS } from "@/lib/campanas-schema"
import { buildMetadata, SITE_URL } from "@/lib/seo"

// Igual que el home: estática con revalidación. getPublicCampaigns nunca
// tira excepción (fallback hardcoded), así el build jamás rompe por Supabase.
export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata("campanas", `${SITE_URL}/sala-de-prensa`)
}

export default async function CampanasPage() {
  const [campaigns, content, scales] = await Promise.all([
    getPublicCampaigns(),
    // Textos de la página (encabezado, cifras y cierre), editables en /admin.
    getPageContent(CAMPANAS_PAGE, CAMPANAS_SECTIONS),
    getTextScales(CAMPANAS_PAGE),
  ])

  return (
    <>
      <CampanasContent campaigns={campaigns} content={content} scales={scales} />
      <NewsletterSection />
      <MobileCtaBar label="Hablemos" />
    </>
  )
}
