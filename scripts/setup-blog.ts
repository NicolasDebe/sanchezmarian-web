/**
 * Setup del Blog.
 *
 *  - Bucket: crea el bucket público "blog-images" (5 MB) vía service role.
 *  - Tabla: NO se puede crear desde acá (la contraseña de Postgres viene
 *    redactada). Verifica si `blog_posts` existe y, si no, dice qué archivo
 *    pegar en el SQL Editor. Idempotente.
 *
 * Ejecutar: npx tsx scripts/setup-blog.ts
 * OJO: pega contra el Supabase de PROD (el de .env.local).
 */
import { config } from "dotenv"
config({ path: ".env.local" })

import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const BUCKET = "blog-images"
const MIGRATION = "supabase/migrations/20261207_blog_posts.sql"

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Faltan env vars: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })

async function createBucket() {
  const { data: buckets, error: listErr } = await admin.storage.listBuckets()
  if (listErr) {
    console.error("Error listando buckets:", listErr.message)
    process.exit(1)
  }
  if (buckets?.some((b) => b.name === BUCKET)) {
    console.log(`✅ El bucket ${BUCKET} ya existe.`)
    return
  }
  const { error } = await admin.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: 5_242_880, // 5 MB
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  })
  if (error) {
    console.error("Error creando el bucket:", error.message)
    process.exit(1)
  }
  console.log(`✅ Bucket ${BUCKET} creado.`)
}

async function checkTable() {
  const { error } = await admin.from("blog_posts").select("id").limit(1)
  if (!error) {
    console.log("✅ La tabla blog_posts existe.")
    return
  }
  console.log(`⚠ La tabla blog_posts todavía no está (${error.message}).`)
  console.log(`  Pegá el contenido de ${MIGRATION} en Supabase → SQL Editor → Run.`)
}

async function main() {
  await createBucket()
  await checkTable()
}

main().catch((err) => {
  console.error("Error:", err)
  process.exit(1)
})
