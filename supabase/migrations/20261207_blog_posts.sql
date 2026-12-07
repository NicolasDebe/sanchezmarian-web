-- ─────────────────────────────────────────────────────────────────────────────
-- Blog — tabla `blog_posts`.
--
-- CÓMO EJECUTAR: copiar TODO este archivo y pegarlo en el SQL Editor del
-- dashboard de Supabase (https://supabase.com/dashboard → proyecto → SQL Editor
-- → New query → pegar → Run). Es idempotente: se puede correr más de una vez.
--
-- ESCRITURAS: ninguna para anon/authenticated. El panel escribe con server
-- actions y SUPABASE_SERVICE_ROLE_KEY, que bypassea RLS.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  -- Claves de BLOG_CATEGORIES (lib/types/blog.ts).
  category TEXT NOT NULL CHECK (category IN (
    'empresas-lideres', 'prensa', 'instituciones', 'relaciones-publicas'
  )),
  cover_url TEXT,
  cover_alt TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  -- Fecha que se muestra en la nota.
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status_date
  ON blog_posts(status, published_at DESC);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Única policy: lectura pública de las publicadas.
DROP POLICY IF EXISTS "Read published blog posts" ON blog_posts;
CREATE POLICY "Read published blog posts"
  ON blog_posts FOR SELECT
  USING (status = 'published');

GRANT SELECT ON blog_posts TO anon, authenticated;
GRANT ALL ON blog_posts TO service_role;

-- Que la API vea la tabla nueva enseguida.
NOTIFY pgrst, 'reload schema';
