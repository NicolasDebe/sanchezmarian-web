-- ─────────────────────────────────────────────────────────────────────────────
-- Campañas: estandarizar status a draft / active / finished
--
-- CORRIDA EN PRODUCCIÓN el 30/12/2026, después de
-- 20261230_campaigns_drafts_private.sql (primero se cierra la lectura de los
-- borradores, después se los habilita). Es idempotente.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Sacar la regla vieja: si sigue puesta, rechaza los valores del paso 2
ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS campaigns_status_check;

-- 2. Migrar los valores legacy en español a los canónicos
UPDATE campaigns SET status = 'active'   WHERE status = 'ACTIVA';
UPDATE campaigns SET status = 'finished' WHERE status = 'FINALIZADA';

-- 3. La regla nueva acepta borradores
ALTER TABLE campaigns ADD CONSTRAINT campaigns_status_check
  CHECK (status IN ('draft', 'active', 'finished'));

-- 4. Las campañas nuevas nacen como borrador
ALTER TABLE campaigns ALTER COLUMN status SET DEFAULT 'draft';
