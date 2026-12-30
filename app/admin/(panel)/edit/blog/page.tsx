import { BLOG_PAGE, BLOG_SECTIONS } from "@/lib/blog-schema"
import { AdminEditPage } from "@/components/admin/edit-page"

export const dynamic = "force-dynamic"

export default function EditBlogPage() {
  return (
    <AdminEditPage
      page={BLOG_PAGE}
      title="Negocios que conectan — Textos"
      schema={BLOG_SECTIONS}
      intro="Nombre, bajada y presentación de la página. Los artículos se cargan desde «Negocios que conectan»."
    />
  )
}
