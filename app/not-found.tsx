import type { Metadata } from "next"
import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { WhatsAppFloat } from "@/components/whatsapp-float"
import { NotFoundContent } from "@/components/not-found-content"
import { getGlobalContent } from "@/lib/global-content"

export const metadata: Metadata = {
  title: "Página no encontrada — Marian Sánchez",
  robots: { index: false, follow: true },
}

/**
 * 404 de direcciones que no existen. Este archivo se dibuja solo dentro del
 * layout raíz (sin el del grupo (site)), así que arma el menú y el footer por
 * su cuenta. Los notFound() del sitio usan app/(site)/not-found.tsx.
 */
export default async function NotFound() {
  const global = await getGlobalContent()

  return (
    <>
      <Navbar
        content={global.nav}
        scales={global.scales}
        social={{
          instagram: global.footer.instagram_url,
          linkedin: global.footer.linkedin_url,
        }}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <NotFoundContent />
      </main>
      <Footer content={global.footer} nav={global.nav} scales={global.scales} />
      <WhatsAppFloat />
    </>
  )
}
