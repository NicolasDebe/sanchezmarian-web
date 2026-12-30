/**
 * Constantes globales del sitio — fuente ÚNICA de verdad para datos de marca
 * (email, WhatsApp, redes, navegación, tagline). Los esquemas del CMS
 * (global/contacto/home) usan estos valores como fallback, así Mariana puede
 * sobrescribirlos desde el admin sin que dejen de existir defaults consistentes.
 */

/**
 * Casilla de contacto PÚBLICA y destino de los avisos internos. Es la que se
 * muestra en nav/footer/formularios y la que llega al mail que Marian realmente
 * lee. NO usar como remitente de Resend: ver MAIL_SENDER.
 */
export const SITE_EMAIL = "sanchezmariana15@gmail.com"

/**
 * Remitente de los mails que manda el sitio (Resend). Tiene que ser del dominio
 * verificado en Resend: con una dirección @gmail.com Resend rechaza el envío.
 * Nadie lee esta casilla, por eso nunca se muestra al público.
 */
export const MAIL_SENDER = "info@sanchezmarian.com"

export const WHATSAPP_NUMBER = "542615433882"
export const WHATSAPP_MESSAGE =
  "Hola Marian, me gustaría consultarte sobre comunicación para mi negocio."

/** Link de WhatsApp listo para usar (texto pre-cargado y codificado). */
export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE,
)}`

/**
 * Canal de difusión de WhatsApp de Marian (distinto del chat 1:1 de WHATSAPP_HREF).
 * Es el fallback del campo editable global/newsletter.whatsapp_channel_url.
 */
export const WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029Vb8FH5e2kNFqiBaeSZ2k"

/** Prefijo válido para un link de canal de WhatsApp (usado para sanitizar). */
export const WHATSAPP_CHANNEL_PREFIX = "https://whatsapp.com/"

export const SOCIAL_LINKS = {
  linkedin: "https://www.linkedin.com/in/marians%C3%A1nchez/",
  instagram: "https://www.instagram.com/mariansanchezs/",
} as const

/**
 * Navegación principal — un único array consumido por <Navbar> y <Footer>.
 * `key` mapea al campo editable del CMS (global/nav) para sobrescribir solo el
 * texto; el destino (href) es estructural y no se edita.
 */
export const NAV_ITEMS = [
  { key: "link_servicios", label: "Servicios", href: "/servicios" },
  { key: "link_valores", label: "Detrás de la estrategia", href: "/detras-de-la-estrategia" },
  { key: "link_casos", label: "En los medios", href: "/en-los-medios" },
  { key: "link_campanas", label: "Sala de prensa", href: "/sala-de-prensa" },
  { key: "link_blog", label: "Negocios que conectan", href: "/negocios-que-conectan" },
  { key: "link_resenas", label: "Reseñas", href: "/resenas" },
] as const

export const SITE_TAGLINE = "Comunicación con propósito · Mendoza, Argentina."
