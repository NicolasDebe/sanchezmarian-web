/**
 * Etiquetas PÚBLICAS del tipo de reseñante (tarjetas y filtros del sitio).
 *
 * Van en un módulo aparte de testimonials-schema.ts porque lo importan
 * componentes cliente y aquel arrastra zod. El formulario y el admin usan sus
 * propios rótulos (más cortos y en primera persona).
 */
import type { ReviewerType } from "@/lib/testimonials-schema"

export const REVIEWER_TYPE_PUBLIC_LABELS: Record<ReviewerType, string> = {
  marca: "Empresas e Instituciones",
  periodista: "Medios y Periodismo",
}
