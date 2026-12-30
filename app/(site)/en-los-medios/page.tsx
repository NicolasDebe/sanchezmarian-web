import type { Metadata } from "next"
import { CasosClient } from "./casos-client"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { NewsletterSection } from "@/components/newsletter-section"
import { getPageContent, getTextScales } from "@/lib/content"
import { CASOS_SECTIONS } from "@/lib/casos-schema"
import { getClientsWithClippings } from "@/lib/clippings"
import { getRecentClients, pickRecent } from "@/lib/recientes"
import { buildMetadata, SITE_URL } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata("casos_de_exito", `${SITE_URL}/en-los-medios`)
}

export default async function EnLosMediosPage() {
  const [content, clientsData, activos, scales] = await Promise.all([
    getPageContent("casos_de_exito", CASOS_SECTIONS),
    getClientsWithClippings(),
    getRecentClients(),
    // Tamaños/fuentes por campo (títulos, bajada y stats editables).
    getTextScales("casos_de_exito"),
  ])

  return (
    <>
      <ScrollProgress />
      <CasosClient
        content={content}
        clientsData={clientsData}
        recientes={pickRecent(clientsData, activos)}
        scales={scales}
        newsletter={<NewsletterSection />}
      />
    </>
  )
}
