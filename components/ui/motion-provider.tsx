"use client"

import { MotionConfig } from "motion/react"

/**
 * Respeta la preferencia del sistema "reducir movimiento" en TODAS las
 * animaciones de motion del sitio: con la preferencia activa, motion saltea
 * desplazamientos y escalas (deja solo los fundidos). Varios componentes ya lo
 * resolvían a mano con useReducedMotion; esto cubre a los que no.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
