/**
 * Ruta pública asociada a cada `page` de content_blocks.
 *
 * Vive en su propio módulo (no en app/admin/actions.ts) porque ese archivo es
 * "use server" y solo puede exportar funciones async: un objeto plano rompería
 * el build. Se usa para revalidar el sitio tras guardar y para el link
 * "Ver en el sitio →" del admin.
 */
export const PAGE_PATHS: Record<string, string> = {
  home: "/",
  servicios: "/servicios",
  mis_valores: "/detras-de-la-estrategia",
  casos_de_exito: "/en-los-medios",
  contacto: "/contacto",
  resenas: "/resenas",
  campanas: "/sala-de-prensa",
  blog: "/negocios-que-conectan",
  global: "/",
  seo: "/",
}
