import type { Metadata } from "next"
import { BlogContent } from "@/components/blog-content"
import { NewsletterSection } from "@/components/newsletter-section"
import { getPublishedPosts, toCard } from "@/lib/blog"
import { BLOG_PAGE, BLOG_SECTIONS } from "@/lib/blog-schema"
import { getPageContent, getTextScales } from "@/lib/content"
import { buildMetadata, SITE_URL } from "@/lib/seo"

// Estática con revalidación; guardar una nota en /admin la refresca al instante.
export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const url = `${SITE_URL}/blog`
  // Canonical propio: sin esto hereda el del layout raíz, que apunta al home.
  return { ...(await buildMetadata("blog", url)), alternates: { canonical: url } }
}

export default async function BlogPage() {
  // Ninguna de estas lecturas tira excepción: sin tabla, el blog se ve vacío.
  const [posts, content, scales] = await Promise.all([
    getPublishedPosts(),
    getPageContent(BLOG_PAGE, BLOG_SECTIONS),
    getTextScales(BLOG_PAGE),
  ])

  return (
    <>
      <BlogContent posts={posts.map(toCard)} content={content} scales={scales} />
      <NewsletterSection />
    </>
  )
}
