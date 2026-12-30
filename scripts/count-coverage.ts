/**
 * Cuenta las coberturas y los medios que hay de verdad en la base y los muestra
 * al lado de las cifras publicadas («+600 coberturas», «+110 medios»). Solo
 * informa: esas cifras son texto aprobado por Marian y se cambian desde /admin.
 *
 *   npx tsx scripts/count-coverage.ts
 *
 * - coberturas: total de clippings de clientes activos.
 * - medios: dominios normalizados (sin www./amp./m., .com.ar = .com), sin contar
 *   plataformas (YouTube, Spotify, redes).
 */

import { createClient } from "@supabase/supabase-js"
import * as dotenv from "dotenv"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
)

const PLATFORMS = /(^|\.)(youtube\.com|youtu\.be|spotify\.com|instagram\.com|facebook\.com|x\.com|twitter\.com|google\.com)$/

/** Espejos que publican la misma redacción con otro dominio. */
const MIRRORS: Record<string, string> = { "mendoza24": "entornoeconomico" }

function mediaKey(url: string): string | null {
  try {
    const h = new URL(url).hostname.toLowerCase().replace(/^(www|amp|m)\./, "")
    if (PLATFORMS.test(h)) return null
    const base = h.replace(/\.(com|net|org|gob|edu)?\.?(ar|cl|uy|va)$/, "").replace(/\.(com|net|org|info|news)$/, "")
    const name = base.split(".").at(-1)!
    return MIRRORS[name] ?? name
  } catch {
    return null
  }
}

async function main() {
  const { data: clients, error } = await admin.from("clients").select("id, is_active")
  if (error) throw error
  const active = new Set(clients!.filter((c) => c.is_active).map((c) => c.id as string))
  const { data: rows, error: e2 } = await admin.from("clippings").select("client_id, url")
  if (e2) throw e2
  const live = rows!.filter((r) => active.has(r.client_id))
  const media = new Set(live.map((r) => mediaKey(r.url)).filter(Boolean)).size

  const { data: stats, error: e3 } = await admin
    .from("content_blocks")
    .select("field, value")
    .eq("page", "casos_de_exito")
    .eq("section", "stats")
  if (e3) throw e3
  const published = (field: string) => stats!.find((s) => s.field === field)?.value ?? "(la del código)"

  console.log(`coberturas: ${live.length} en la base · publicado: ${published("stat_1_number")}`)
  console.log(`medios:     ${media} en la base · publicado: ${published("stat_2_number")}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
