export type CampaignStatus = "draft" | "active" | "finished"

export interface CampaignImage {
  id: string
  campaign_id: string
  url: string
  alt: string
  position: number
}

export interface Campaign {
  id: string
  slug: string
  brand: string
  title: string
  description: string
  content: string
  status: CampaignStatus
  date: string
  created_at: string
  updated_at: string
  images?: CampaignImage[]
}

export type CampaignInsert = Omit<Campaign, "id" | "created_at" | "updated_at" | "images">
export type CampaignUpdate = Partial<CampaignInsert>

export const STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: "Borrador",
  active: "Activa",
  finished: "Finalizada",
}

/**
 * Todo lo que no sea activa o finalizada cuenta como borrador (no se publica).
 * Acepta también los valores en español que la base usó hasta el 30/12/2026,
 * por si se restaura una copia vieja.
 */
export function normalizeStatus(raw: string): CampaignStatus {
  if (raw === "active" || raw === "ACTIVA") return "active"
  if (raw === "finished" || raw === "FINALIZADA") return "finished"
  return "draft"
}
