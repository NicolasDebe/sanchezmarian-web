/**
 * Carga en la web publicada los textos del "Manual de Implementación Web"
 * (diciembre 2026).
 *
 * Por qué hace falta: la base manda sobre el código. Si un campo tiene fila en
 * content_blocks, el sitio muestra esa fila y no el texto nuevo del esquema.
 * Los textos del manual son los fallbacks de lib/*-schema.ts; este script lleva
 * esos mismos textos a la base.
 *
 *   npx tsx scripts/apply-manual-2026-12.ts             → solo muestra los cambios
 *   npx tsx scripts/apply-manual-2026-12.ts --completo  → ídem, sin recortar textos
 *   npx tsx scripts/apply-manual-2026-12.ts --apply     → guarda copias y escribe
 *
 * CORRERLO DESPUÉS DEL DEPLOY: con el código viejo, los textos nuevos caerían en
 * el diseño viejo y los campos que quedan vacíos volverían a su texto anterior.
 *
 * Qué hace con --apply:
 *  - actualiza solo los campos que define el manual (lista TARGETS);
 *  - antes de pisar cada uno guarda el valor viejo en content_versions, así
 *    "Deshacer último cambio" del admin sigue funcionando;
 *  - crea las filas de los campos nuevos (así el buscador del sitio los indexa);
 *  - deja en blanco los 4 campos que el diseño ya no usa (el buscador todavía
 *    los lee), también con historial: no se borra ninguna fila;
 *  - deja además una copia de todo lo tocado en backups/*.json.
 * Se puede correr de nuevo: lo que ya está al día no se toca.
 *
 * OJO: pega contra el Supabase de PROD (el de .env.local).
 */

import { createClient } from "@supabase/supabase-js"
import * as dotenv from "dotenv"
import { mkdirSync, writeFileSync } from "fs"
import path from "path"
import type { FieldDef, SectionDef } from "../lib/content-schema"
import { htmlToPlainText } from "../lib/rich-text"
import { DEFAULT_TEXT_SIZE, normalizeTextSize } from "../lib/text-size"
import { HOME_SECTIONS } from "../lib/home-schema"
import { GLOBAL_SECTIONS } from "../lib/global-schema"
import { SERVICIOS_SECTIONS } from "../lib/servicios-schema"
import { MIS_VALORES_SECTIONS } from "../lib/mis-valores-schema"
import { CASOS_SECTIONS } from "../lib/casos-schema"
import { RESENAS_SECTIONS } from "../lib/resenas-schema"
import { CAMPANAS_SECTIONS } from "../lib/campanas-schema"
import { BLOG_SECTIONS } from "../lib/blog-schema"
import { SEO_SECTIONS } from "../lib/seo-schema"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const APPLY = process.argv.includes("--apply")
const FULL = process.argv.includes("--completo")

// ─── Qué campos define el manual ──────────────────────────────────────────────
// "*" = todos los campos de la sección. Lo que no está acá no se toca nunca.

type Pick = Record<string, string[] | "*">

const TARGETS: { page: string; schema: SectionDef[]; pick: Pick }[] = [
  {
    page: "home",
    schema: HOME_SECTIONS,
    pick: {
      hero: ["location_tag", "eyebrow", "h1", "subtitle"], // Paso 3
      stats: "*", // Paso 4
      enfoque: "*", // Paso 5
      metodo: "*", // Paso 6
      clientes: "*", // Paso 7
      bio: ["eyebrow", "title_pre", "title_accent", "paragraph_1", "paragraph_2", "paragraph_3"], // Pasos 2 y 10
      cta_final: ["heading", "description"], // Paso 10
    },
  },
  {
    page: "global",
    schema: GLOBAL_SECTIONS,
    pick: {
      nav: ["link_blog"], // Paso 1
      footer: ["copyright_name"], // Paso 2
      conexiones: "*", // Paso 8
      newsletter: ["title_pre", "title_accent", "subtitle", "button_label"], // Paso 9
    },
  },
  {
    page: "servicios",
    schema: SERVICIOS_SECTIONS,
    pick: {
      hero: ["h1", "description"], // Paso 11
      pilares: [
        "title",
        "pilar_1_title", "pilar_1_items",
        "pilar_2_title", "pilar_2_items",
        "pilar_3_title", "pilar_3_items",
        "intro_note",
      ],
      servicio_01: "*", // Paso 12
      servicio_02: ["title", "intro", "organica_label", "organica_items", "pautada_label", "pautada_items"], // Paso 13
      servicio_03: ["title", "intro", "closing", "sub_title", "sub_desc"], // Paso 14
      servicio_04: ["title", "intro"], // Paso 15
      cta: ["eyebrow", "title", "description"],
    },
  },
  {
    page: "mis_valores",
    schema: MIS_VALORES_SECTIONS,
    pick: {
      hero: "*", // Paso 16
      bio: "*",
      pilares: [1, 2, 3, 4, 5].flatMap((n) => [`pilar_${n}_title`, `pilar_${n}_desc`]), // Paso 17
      cierre: ["paragraph"], // Paso 18
    },
  },
  {
    page: "casos_de_exito",
    schema: CASOS_SECTIONS,
    pick: {
      hero: "*", // Paso 19
      // Las estadísticas 1 a 3 las recalcula scripts/update-casos-stats.ts.
      stats: ["stat_4_number", "stat_4_label"],
      estrategia: "*", // Paso 20
      archivo: "*", // Paso 21
    },
  },
  {
    page: "resenas",
    schema: RESENAS_SECTIONS,
    pick: { hero: ["eyebrow", "title_pre", "title_accent", "title_post", "subtitle"] }, // Paso 25
  },
  { page: "campanas", schema: CAMPANAS_SECTIONS, pick: { hero: "*", stats: "*", cierre: "*" } }, // Pasos 22 y 24
  { page: "blog", schema: BLOG_SECTIONS, pick: { hero: "*", empty: "*" } }, // Paso 27
  // Paso 22: la pestaña y Google todavía decían "Campañas activas".
  { page: "seo", schema: SEO_SECTIONS, pick: { campanas: ["title", "description"] } },
]

/** Campos que el diseño nuevo ya no usa. */
const OBSOLETE = [
  "home/contact/eyebrow",
  "home/cta_final/eyebrow",
  "home/cta_final/title_pre",
  "home/cta_final/title_accent",
  // El cierre muestra el email una sola vez (fila de canales, contact.email_value).
  "home/cta_final/email",
]

// ─── Base ─────────────────────────────────────────────────────────────────────

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) {
  console.error("✗ Falta SUPABASE_SERVICE_ROLE_KEY (o NEXT_PUBLIC_SUPABASE_URL) en .env.local.")
  process.exit(1)
}
const admin = createClient(url, serviceKey, { auth: { persistSession: false } })

interface Row {
  id: string
  page: string
  section: string
  field: string
  value: string | null
  value_long: string | null
  field_type: string | null
  version: number | null
}

interface Target {
  key: string
  page: string
  section: string
  def: FieldDef
  position: number
}

function fail(message: string): never {
  console.error(`✗ ${message}`)
  process.exit(1)
}

function listTargets(): Target[] {
  const out: Target[] = []
  for (const { page, schema, pick } of TARGETS) {
    for (const [section, fields] of Object.entries(pick)) {
      const sIdx = schema.findIndex((s) => s.section === section)
      if (sIdx === -1) fail(`No existe la sección ${page}/${section} en el esquema.`)
      const defs = schema[sIdx].fields
      const names = fields === "*" ? defs.map((f) => f.field) : fields
      for (const name of names) {
        const fIdx = defs.findIndex((f) => f.field === name)
        if (fIdx === -1) fail(`No existe el campo ${page}/${section}/${name} en el esquema.`)
        const def = defs[fIdx]
        const rich = def.type === "longtext" && !def.plain
        const length = rich ? htmlToPlainText(def.fallback).length : def.fallback.length
        if (def.maxChars != null && length > def.maxChars)
          fail(`${page}/${section}/${name} supera su máximo (${length}/${def.maxChars}).`)
        out.push({ key: `${page}/${section}/${name}`, page, section, def, position: sIdx * 100 + fIdx })
      }
    }
  }
  return out
}

async function readAllBlocks(): Promise<Row[]> {
  const rows: Row[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin
      .from("content_blocks")
      .select("id, page, section, field, value, value_long, field_type, version")
      .order("id")
      .range(from, from + 999)
    if (error) fail(`No se pudo leer content_blocks: ${error.message}`)
    rows.push(...((data ?? []) as Row[]))
    if (!data || data.length < 1000) return rows
  }
}

const effective = (row: Row) => row.value_long ?? row.value ?? ""

function show(text: string): string {
  if (!text) return "(vacío)"
  const oneLine = text.replace(/\n/g, " ⏎ ")
  return FULL || oneLine.length <= 160 ? oneLine : `${oneLine.slice(0, 160)}…`
}

// ─── Principal ────────────────────────────────────────────────────────────────

async function main() {
  const targets = listTargets()
  const rows = await readAllBlocks()
  const byKey = new Map(rows.map((r) => [`${r.page}/${r.section}/${r.field}`, r]))

  const changes = targets.flatMap((t) => {
    const row = byKey.get(t.key)
    return row && effective(row) !== t.def.fallback ? [{ t, row }] : []
  })
  const missing = targets.filter((t) => !byKey.has(t.key))
  const upToDate = targets.length - changes.length - missing.length
  const obsolete = OBSOLETE.flatMap((key) => {
    const row = byKey.get(key)
    return row && effective(row) !== "" ? [{ key, row }] : []
  })

  console.log(APPLY ? "✍️  APLICANDO el manual a la base\n" : "👀 Vista previa (no se escribe nada)\n")

  for (const { t, row } of changes) {
    console.log(`● ${t.key}`)
    console.log(`    antes:   ${show(effective(row))}`)
    console.log(`    después: ${show(t.def.fallback)}`)
  }

  console.log(`\n${changes.length} campo(s) cambian · ${upToDate} ya están al día`)
  console.log(`${missing.length} campo(s) sin fila todavía (se crean con el texto del código):`)
  const bySection = new Map<string, number>()
  for (const t of missing) {
    const k = `${t.page}/${t.section}`
    bySection.set(k, (bySection.get(k) ?? 0) + 1)
  }
  for (const [k, n] of bySection) console.log(`    + ${k} (${n})`)
  console.log(`${obsolete.length} campo(s) en desuso para dejar en blanco:`)
  for (const { key, row } of obsolete) console.log(`    − ${key}: ${show(effective(row))}`)

  await reportWarnings(rows, targets, changes.map((c) => c.t))

  if (!APPLY) {
    console.log("\nPara escribir: npx tsx scripts/apply-manual-2026-12.ts --apply")
    return
  }
  if (changes.length + missing.length + obsolete.length === 0) {
    console.log("\n✅ No hay nada para cambiar.")
    return
  }

  // 0. Copia local de todo lo que se va a pisar.
  const writes = [
    ...changes.map(({ t, row }) => ({ key: t.key, row, next: t.def.fallback })),
    ...obsolete.map(({ key, row }) => ({ key, row, next: "" })),
  ]
  const dir = path.resolve(process.cwd(), "backups")
  mkdirSync(dir, { recursive: true })
  const file = path.join(dir, `manual-2026-12-${new Date().toISOString().replace(/[:.]/g, "-")}.json`)
  writeFileSync(file, JSON.stringify(writes.map((w) => w.row), null, 2), "utf8")
  console.log(`\n💾 Copia guardada en ${file}`)

  const { data: users } = await admin.auth.admin.listUsers()
  const userId = users?.users[0]?.id ?? null

  // 1. Historial + actualización, campo por campo.
  for (const { key, row, next } of writes) {
    const { error: backupError } = await admin.from("content_versions").insert({
      content_block_id: row.id,
      value: row.value ?? row.value_long ?? "",
      value_long: row.value_long,
      version: row.version ?? 1,
      created_by: userId,
    })
    if (backupError) fail(`${key}: no se pudo guardar el historial, no se modifica. ${backupError.message}`)

    const { error } = await admin
      .from("content_blocks")
      .update({
        value: next,
        value_long: null,
        version: (row.version ?? 0) + 1,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id)
    if (error) fail(`${key}: no se pudo actualizar. ${error.message}`)
  }
  console.log(`✓ ${changes.length} campo(s) actualizados · ${obsolete.length} en desuso en blanco`)

  // 2. Filas nuevas (nunca pisa una existente).
  if (missing.length > 0) {
    const { error } = await admin.from("content_blocks").upsert(
      missing.map((t) => ({
        page: t.page,
        section: t.section,
        field: t.def.field,
        value: t.def.fallback,
        value_long: null,
        field_type: t.def.type,
        position: t.position,
      })),
      { onConflict: "page,section,field", ignoreDuplicates: true },
    )
    if (error) fail(`No se pudieron crear las filas nuevas: ${error.message}`)
    console.log(`✓ ${missing.length} fila(s) nuevas`)
  }

  console.log("\n✅ Listo. El sitio se actualiza solo en un minuto.")
}

/** Cosas para mirar a mano: no se corrigen solas. */
async function reportWarnings(rows: Row[], targets: Target[], changing: Target[]) {
  const after = new Map(rows.map((r) => [`${r.page}/${r.section}/${r.field}`, effective(r)]))
  for (const t of targets) after.set(t.key, t.def.fallback)
  for (const key of OBSOLETE) after.delete(key)

  const OLD_PHRASES = [/Mariana/, /\b100\+/, /9 marcas/i]
  const leftovers = [...after].filter(([, value]) => OLD_PHRASES.some((re) => re.test(value)))
  console.log(`\n⚠ Textos con "Mariana", "100+" o "9 marcas" que quedarían: ${leftovers.length}`)
  for (const [key, value] of leftovers) console.log(`    ${key}: ${show(value)}`)

  const { data: sizes, error } = await admin
    .from("text_sizes")
    .select("page, section, field, scale_mobile, scale_desktop")
  if (error) {
    console.log(`⚠ No se pudieron leer los tamaños de texto: ${error.message}`)
    return
  }
  const changed = new Set(changing.map((t) => t.key))
  const resized = (sizes ?? []).filter(
    (s) =>
      changed.has(`${s.page}/${s.section}/${s.field}`) &&
      [s.scale_mobile, s.scale_desktop].some((v) => normalizeTextSize(v) !== DEFAULT_TEXT_SIZE),
  )
  console.log(`⚠ Campos que cambian y tienen un tamaño de letra elegido a mano: ${resized.length}`)
  for (const s of resized)
    console.log(`    ${s.page}/${s.section}/${s.field}: celular ${s.scale_mobile}, escritorio ${s.scale_desktop}`)
}

main().catch((err) => fail(String(err)))
