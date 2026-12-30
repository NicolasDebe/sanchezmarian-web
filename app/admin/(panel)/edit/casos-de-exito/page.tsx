import { CASOS_SECTIONS } from "@/lib/casos-schema"
import { AdminEditPage } from "@/components/admin/edit-page"

export const dynamic = "force-dynamic"

export default function EditCasosPage() {
  return (
    <AdminEditPage
      page="casos_de_exito"
      title="En los medios"
      schema={CASOS_SECTIONS}
      intro="Encabezado, cifras y títulos. Las notas de cada cliente, y qué clientes entran en «Lo más reciente», se manejan desde «Clippings»."
    />
  )
}
