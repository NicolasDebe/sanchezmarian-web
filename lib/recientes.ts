/**
 * «Lo más reciente» (/en-los-medios): las últimas notas de los clientes activos.
 * Se arma solo con los clippings cargados; lo único que se elige a mano es qué
 * clientes participan (interruptores en /admin/clippings).
 */
import { getContent } from "@/lib/content"
import type { ClientWithClippings, DbClient, DbClipping } from "@/lib/clippings"

const MAX_NOTES = 9
const MAX_PER_CLIENT = 2

/** Fila de content_blocks donde se guardan los slugs activos, separados por coma. */
export const RECENT_CLIENTS_ROW = {
  page: "casos_de_exito",
  section: "recientes_clientes",
  field: "slugs",
} as const

/** Con cuáles arranca, hasta que alguien toque un interruptor. */
const DEFAULT_CLIENTS = "colegio-notarial,bolsa-comercio,grupo-presidente,agrocosecha,quienvino"

/**
 * Valor a guardar. Sin ninguno activo va un guion: una fila vacía se lee como
 * «no hay nada guardado» y volverían a aparecer los de arranque.
 */
export function serializeRecentClients(slugs: string[]): string {
  return slugs.join(",") || "-"
}

/** Slugs de los clientes activos. Nunca tira excepción (ver getContent). */
export async function getRecentClients(): Promise<string[]> {
  const value = await getContent({ ...RECENT_CLIENTS_ROW, fallback: DEFAULT_CLIENTS })
  return value.split(",")
}

export interface RecentNote {
  client: Pick<DbClient, "slug" | "name" | "logo_url">
  clipping: Pick<DbClipping, "id" | "title" | "medium" | "published_at"> & { url: string }
}

/** Saca del título el nombre del medio que algunas páginas le agregan (« - Punto Vid»). */
function cleanTitle(title: string, medium: string): string {
  const cut = Math.max(...[" - ", " – ", " — ", " | "].map((sep) => title.lastIndexOf(sep)))
  const tail = cut > 0 ? title.slice(cut + 3).trim().toLowerCase() : ""
  return tail === medium.trim().toLowerCase() ? title.slice(0, cut).trim() : title.trim()
}

/**
 * De la más nueva a la más antigua, hasta 2 por cliente y 9 en total. Solo notas
 * con link (la tarjeta lleva a la nota original), y si la misma salió con el
 * mismo título en varios medios va una sola.
 * `groups` ya viene con las notas de cada cliente ordenadas por fecha.
 */
export function pickRecent(groups: ClientWithClippings[], activeSlugs: string[]): RecentNote[] {
  return groups
    .filter(({ client }) => activeSlugs.includes(client.slug))
    .flatMap(({ client, clippings }) => {
      const titles = new Set<string>()
      const notes: RecentNote[] = []
      for (const { id, medium, published_at, url, ...rest } of clippings) {
        const title = cleanTitle(rest.title, medium)
        if (!url || titles.has(title.toLowerCase())) continue
        titles.add(title.toLowerCase())
        notes.push({
          client: { slug: client.slug, name: client.name, logo_url: client.logo_url },
          clipping: { id, title, medium, published_at, url },
        })
        if (notes.length === MAX_PER_CLIENT) break
      }
      return notes
    })
    .sort((a, b) => b.clipping.published_at.localeCompare(a.clipping.published_at))
    .slice(0, MAX_NOTES)
}
