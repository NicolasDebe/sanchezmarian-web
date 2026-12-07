/**
 * Corrige dos cargos mal tipeados en reseñas publicadas (Paso 26 del Manual de
 * Implementación Web, diciembre 2026).
 *
 * El texto de una reseña es INMUTABLE: este script toca únicamente
 * `author_role`, y solo si el valor actual es EXACTAMENTE el erróneo. No toca
 * body, rating, nombre, marca ni enlace.
 *
 * Uso:
 *   npx tsx scripts/fix-testimonial-roles.ts           → solo muestra qué haría
 *   npx tsx scripts/fix-testimonial-roles.ts --apply   → escribe los cambios
 *
 * OJO: pega contra el Supabase de PROD (el de .env.local).
 */

import { createClient } from "@supabase/supabase-js"
import * as dotenv from "dotenv"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const FIXES = [
  { surname: "rosa", from: "Jefe de Secciön Sociedad", to: "Jefe de Sección Sociedad" },
  { surname: "verdeslago", from: "redactora", to: "Redactora" },
] as const

const APPLY = process.argv.includes("--apply")

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error("✗ Falta SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_URL) en .env.local.")
  process.exit(1)
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } })

async function main() {
  console.log(APPLY ? "Modo ESCRITURA (--apply)\n" : "Modo lectura: no se escribe nada.\n")

  // Sin email ni datos privados: no hacen falta para este arreglo.
  const { data, error } = await admin
    .from("testimonials")
    .select("id, author_name, author_role, author_brand, status")
    .order("created_at")

  if (error) {
    console.error(`✗ No se pudieron leer las reseñas: ${error.message}`)
    process.exit(1)
  }

  const rows = data ?? []
  console.log(`Reseñas en la base: ${rows.length}`)
  for (const r of rows) {
    console.log(`  · ${r.author_name} — ${r.author_role} · ${r.author_brand} [${r.status}]`)
  }
  console.log("")

  let changed = 0
  for (const fix of FIXES) {
    const matches = rows.filter(
      (r) => r.author_role === fix.from && String(r.author_name).toLowerCase().includes(fix.surname),
    )
    if (matches.length === 0) {
      console.log(`= "${fix.from}": no hay ninguna fila con ese cargo (¿ya está corregido?).`)
      continue
    }

    for (const r of matches) {
      console.log(`→ ${r.author_name}: "${fix.from}"  →  "${fix.to}"`)
      if (!APPLY) continue

      const { error: updErr } = await admin
        .from("testimonials")
        .update({ author_role: fix.to })
        .eq("id", r.id)
        .eq("author_role", fix.from)
      if (updErr) {
        console.error(`✗ ${r.author_name}: no se pudo actualizar: ${updErr.message}`)
        process.exit(1)
      }
      changed++
    }
  }

  console.log(
    APPLY ? `\n${changed} cargo(s) actualizado(s).` : "\nPara aplicar: agregá --apply.",
  )
}

main()
