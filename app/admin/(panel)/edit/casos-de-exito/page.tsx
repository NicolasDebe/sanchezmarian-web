import { CASOS_SECTIONS } from "@/lib/casos-schema"
import { AdminEditPage } from "@/components/admin/edit-page"

export const dynamic = "force-dynamic"

export default function EditCasosPage() {
  return (
    <AdminEditPage
      page="casos_de_exito"
      title="Casos de éxito"
      schema={CASOS_SECTIONS}
      intro="Encabezado, estadísticas, las tres fichas de «Estrategia en acción» y el título del archivo. Las coberturas de cada cliente se cargan desde «Clippings»."
    />
  )
}
