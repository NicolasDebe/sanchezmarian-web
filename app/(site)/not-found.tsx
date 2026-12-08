import { NotFoundContent } from "@/components/not-found-content"

/**
 * 404 de contenido dado de baja dentro del sitio (campaña o nota inexistente:
 * notFound()). El layout del grupo ya pone el menú y el footer.
 */
export default function SiteNotFound() {
  return <NotFoundContent />
}
