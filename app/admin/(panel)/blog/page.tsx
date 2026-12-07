import { createAdminClient } from "@/lib/supabase"
import type { BlogPost } from "@/lib/types/blog"
import { BlogList } from "./blog-list"

export const dynamic = "force-dynamic"

export default async function AdminBlogPage() {
  let posts: BlogPost[] = []
  // "missing": falta correr la migración · "error": no se pudo leer
  let problem: null | "missing" | "error" = null

  try {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from("blog_posts")
      .select("*")
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false })

    if (error) {
      problem = error.code === "42P01" || error.code === "PGRST205" ? "missing" : "error"
    } else {
      posts = (data ?? []) as BlogPost[]
    }
  } catch {
    problem = "error"
  }

  return <BlogList posts={posts} problem={problem} />
}
