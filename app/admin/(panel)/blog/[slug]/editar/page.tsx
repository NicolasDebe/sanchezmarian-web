import { notFound } from "next/navigation"
import { getPostForPreview } from "@/lib/blog"
import { BlogForm } from "@/components/admin/blog-form"

export const dynamic = "force-dynamic"

export default async function EditarArticuloPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  // El panel ya está protegido por sesión (proxy.ts): lee también borradores.
  const post = await getPostForPreview(slug)
  if (!post) notFound()

  return <BlogForm initial={post} />
}
