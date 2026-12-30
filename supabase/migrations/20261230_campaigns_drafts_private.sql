-- ─────────────────────────────────────────────────────────────────────────────
-- Sala de prensa: los borradores solo se ven desde el panel.
--
-- CORRIDA EN PRODUCCIÓN el 30/12/2026, antes de 20260611_campaigns_status.sql
-- (que es la que habilita los borradores). Se puede correr más de una vez.
--
-- El panel lee con SUPABASE_SERVICE_ROLE_KEY, que bypassea RLS.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Con la clave pública se leen solo los comunicados que no son borrador
ALTER POLICY "Lectura pública campañas" ON public.campaigns
  USING (status <> 'draft');

-- 2. … solo las fotos de esos comunicados
ALTER POLICY "Lectura pública imágenes" ON public.campaign_images
  USING (EXISTS (
    SELECT 1 FROM public.campaigns c
    WHERE c.id = campaign_images.campaign_id AND c.status <> 'draft'
  ));

-- 3. … y la lista de archivos del bucket muestra solo esas carpetas: cada una
--    lleva el nombre del comunicado, así que un borrador se podía adivinar por
--    ahí. Las fotos se siguen viendo por su dirección (el bucket es público).
ALTER POLICY "Public read ckd42d_0" ON storage.objects
  USING (
    bucket_id = 'campaign-images'
    AND EXISTS (
      SELECT 1 FROM public.campaigns c
      WHERE c.slug = (storage.foldername(objects.name))[1] AND c.status <> 'draft'
    )
  );
