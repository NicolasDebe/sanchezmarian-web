import { Navbar } from "@/components/layout/Navbar"
import { Footer } from "@/components/layout/Footer"
import { WhatsAppFloat } from "@/components/whatsapp-float"
import { DesignPreviewBridge } from "@/components/design-preview-bridge"
import { TextSizePreviewBridge } from "@/components/text-size-preview-bridge"
import { getGlobalContent } from "@/lib/global-content"
import { MotionProvider } from "@/components/ui/motion-provider"

// El menú y el pie salen de la base: así se refrescan en todas las páginas del
// grupo, también en las que no definen su propio revalidate (privacidad, términos).
export const revalidate = 60

/**
 * Layout del sitio público. Incluye <Navbar> y <Footer> una sola vez para todas
 * las páginas del grupo (site); las páginas solo renderizan su contenido.
 * El admin (app/admin) y /gracias quedan fuera de este grupo a propósito.
 */
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const global = await getGlobalContent()

  return (
    <MotionProvider>
      {/* Skip link: primer elemento focuseable; salta navegación con teclado/lector. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-bordo focus:px-5 focus:py-3 focus:font-sans focus:text-sm focus:font-semibold focus:text-hueso focus:shadow-lg"
      >
        Saltar al contenido
      </a>
      <Navbar
        content={global.nav}
        scales={global.scales}
        social={{
          instagram: global.footer.instagram_url,
          linkedin: global.footer.linkedin_url,
        }}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer content={global.footer} nav={global.nav} scales={global.scales} />
      <WhatsAppFloat />
      <DesignPreviewBridge />
      <TextSizePreviewBridge />
    </MotionProvider>
  )
}
