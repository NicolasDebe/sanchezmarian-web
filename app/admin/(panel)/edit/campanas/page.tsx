import { CAMPANAS_PAGE, CAMPANAS_SECTIONS } from "@/lib/campanas-schema"
import { AdminEditPage } from "@/components/admin/edit-page"

export const dynamic = "force-dynamic"

export default function EditCampanasPage() {
  return (
    <AdminEditPage
      page={CAMPANAS_PAGE}
      title="Campañas — Textos"
      schema={CAMPANAS_SECTIONS}
      intro="Encabezado, cifras y cierre de la página de campañas. Las campañas en sí se cargan desde «Campañas»."
    />
  )
}
