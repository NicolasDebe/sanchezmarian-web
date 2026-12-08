"use client"

import { useEffect } from "react"

/**
 * Bloquea el scroll de la página mientras `active` sea true (menú mobile,
 * buscador). Admite varios bloqueos a la vez: se libera con el último.
 *
 * El bloqueo va sobre <html>, que es el contenedor de scroll real del sitio,
 * y NUNCA sobre <body>. Con `html { overflow-x: clip }` (globals.css), un
 * `overflow: hidden` en <body> deja de propagarse a la ventana y convierte al
 * body en un contenedor de scroll propio: el header `sticky` pasa a pegarse a
 * ESE contenedor (que no se mueve) y salta al principio de la página. Era el
 * bug del celular: con la página scrolleada, al abrir el menú había que volver
 * arriba de todo para verlo.
 *
 * En escritorio compensa el ancho de la barra de scroll con padding, para que
 * el contenido no "salte" de costado al abrir/cerrar.
 */
let locks = 0
let saved: { overflow: string; paddingRight: string } | null = null

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const html = document.documentElement
    if (locks === 0) {
      const scrollbar = window.innerWidth - html.clientWidth
      saved = { overflow: html.style.overflow, paddingRight: html.style.paddingRight }
      html.style.overflow = "hidden"
      if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`
    }
    locks++
    return () => {
      locks--
      if (locks === 0 && saved) {
        html.style.overflow = saved.overflow
        html.style.paddingRight = saved.paddingRight
        saved = null
      }
    }
  }, [active])
}

/**
 * Aviso global de "hay un panel a pantalla completa abierto" (menú, buscador).
 * El botón flotante de WhatsApp lo escucha para esconderse: si no, quedaba
 * flotando encima del menú abierto.
 */
export const OVERLAY_EVENT = "ms:overlay"

export function announceOverlay(id: string, open: boolean) {
  window.dispatchEvent(new CustomEvent(OVERLAY_EVENT, { detail: { id, open } }))
}
