import { BLOG_PAGE, BLOG_SECTIONS } from "@/lib/blog-schema"
import { AdminEditPage } from "@/components/admin/edit-page"

export const dynamic = "force-dynamic"

export default function EditBlogPage() {
  return (
    <AdminEditPage
      page={BLOG_PAGE}
      title="Blog — Textos"
      schema={BLOG_SECTIONS}
      intro="Nombre y bajada de la página del blog. Los artículos se cargan desde «Blog»."
    />
  )
}
