/**
 * Tests E2E del Blog (HTTP contra el dev server + datos reales).
 *
 * Requiere la tabla blog_posts (supabase/migrations/20261207_blog_posts.sql) y
 * el dev server corriendo: npx tsx scripts/e2e-blog.ts
 *
 * OJO: pega contra el Supabase de PROD (el de .env.local). Es auto-limpiante:
 * borra el artículo y el usuario de prueba que crea. El artículo de prueba
 * queda publicado unos segundos.
 */
import { createClient } from "@supabase/supabase-js"
import { createServerClient } from "@supabase/ssr"
import * as dotenv from "dotenv"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const URL_BASE = process.env.E2E_BASE ?? "http://localhost:3000"
const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const admin = createClient(SUPA_URL, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
})

let pass = 0
let fail = 0
function check(name: string, ok: boolean, detail = "") {
  if (ok) { pass++; console.log(`  ✓ ${name}`) }
  else { fail++; console.log(`  ✗ ${name} ${detail}`) }
}

const TEST_SLUG = "test-e2e-blog-claude"
const TEST_TITLE = "Artículo de prueba automática"
const TEST_EMAIL = "e2e-claude-blog@test.local"
const TEST_PASS = "e2e-Claude-" + Math.random().toString(36).slice(2)

async function cleanup() {
  await admin.from("blog_posts").delete().eq("slug", TEST_SLUG)
  const { data: users } = await admin.auth.admin.listUsers()
  const u = users?.users.find((x) => x.email === TEST_EMAIL)
  if (u) await admin.auth.admin.deleteUser(u.id)
}

async function get(url: string, cookie?: string) {
  const res = await fetch(`${URL_BASE}${url}`, {
    redirect: "manual",
    headers: cookie ? { cookie } : {},
  })
  return { status: res.status, html: await res.text() }
}

async function main() {
  const probe = await admin.from("blog_posts").select("id").limit(1)
  if (probe.error) {
    console.error(`Falta la tabla blog_posts (${probe.error.message}). Corré la migración primero.`)
    process.exit(1)
  }
  await cleanup()

  console.log("\n[1] Borrador")
  const ins = await admin.from("blog_posts").insert({
    slug: TEST_SLUG,
    title: TEST_TITLE,
    excerpt: "Bajada de prueba con la extensión suficiente para poder publicarse.",
    content: `<h2>Subtítulo</h2><p>${"palabra ".repeat(450)}</p>`,
    category: "mi-mirada",
    status: "draft",
    published_at: "2026-01-15",
  }).select().single()
  check("se inserta el borrador", !ins.error, ins.error?.message)
  check("sin sesión, el borrador da 404", (await get(`/negocios-que-conectan/${TEST_SLUG}`)).status === 404)
  check("con ?preview=true sin sesión, también 404", (await get(`/negocios-que-conectan/${TEST_SLUG}?preview=true`)).status === 404)
  check("no figura en /negocios-que-conectan", !(await get("/negocios-que-conectan")).html.includes(TEST_TITLE))

  console.log("\n[2] Panel")
  const noAuth = await get("/admin/blog")
  check("/admin/blog sin sesión redirige al login", [302, 307].includes(noAuth.status))

  const created = await admin.auth.admin.createUser({ email: TEST_EMAIL, password: TEST_PASS, email_confirm: true })
  check("usuario de prueba creado", !created.error, created.error?.message)
  const jar = new Map<string, string>()
  const ssr = createServerClient(SUPA_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => [...jar.entries()].map(([name, value]) => ({ name, value })),
      setAll: (cs) => cs.forEach((c) => jar.set(c.name, c.value)),
    },
  })
  const login = await ssr.auth.signInWithPassword({ email: TEST_EMAIL, password: TEST_PASS })
  check("login", !login.error, login.error?.message)
  const cookie = [...jar.entries()].map(([n, v]) => `${n}=${encodeURIComponent(v)}`).join("; ")

  const list = await get("/admin/blog", cookie)
  check("la lista muestra el borrador", list.status === 200 && list.html.includes(TEST_TITLE), `→ ${list.status}`)
  check("formulario de alta", (await get("/admin/blog/nueva", cookie)).html.includes("Nuevo artículo"))
  check("formulario de edición", (await get(`/admin/blog/${TEST_SLUG}/editar`, cookie)).html.includes("Editar artículo"))
  check("editor de textos del blog", (await get("/admin/edit/blog", cookie)).html.includes("Nombre del blog"))
  const preview = await get(`/negocios-que-conectan/${TEST_SLUG}?preview=true`, cookie)
  check("vista previa con sesión", preview.status === 200 && preview.html.includes("Vista previa"))

  console.log("\n[3] Publicado")
  await admin.from("blog_posts").update({ status: "published" }).eq("slug", TEST_SLUG)
  const post = await get(`/negocios-que-conectan/${TEST_SLUG}`)
  check("la nota responde 200", post.status === 200, `→ ${post.status}`)
  check("muestra título", post.html.includes(TEST_TITLE))
  check("muestra categoría", post.html.includes("Mi mirada"))
  check("muestra fecha", post.html.includes("15 de enero de 2026"))
  check("muestra tiempo de lectura (3 min)", /3(<!-- -->)? min de lectura/.test(post.html))
  check("suscripción al pie", post.html.includes('id="newsletter"'))
  check("canonical propio", post.html.includes(`/negocios-que-conectan/${TEST_SLUG}"`))
  const index = await get("/negocios-que-conectan")
  check("figura en /negocios-que-conectan", index.html.includes(TEST_TITLE))
  const search = await get("/api/buscar")
  check("figura en el buscador", search.html.includes(TEST_SLUG))

  await cleanup()
  console.log(`\n━━━ Resultado: ${pass} pass / ${fail} fail ━━━`)
  process.exit(fail > 0 ? 1 : 0)
}

main().catch(async (e) => {
  console.error("FATAL:", e)
  await cleanup()
  process.exit(1)
})
