BEGIN;

CREATE TABLE IF NOT EXISTS public.contacts (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
GRANT INSERT (name, phone, email, message) ON public.contacts TO anon, authenticated;
GRANT USAGE ON SEQUENCE public.contacts_id_seq TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contacts TO service_role;
GRANT USAGE ON SEQUENCE public.contacts_id_seq TO service_role;

DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contacts;
CREATE POLICY "Anyone can submit contact" ON public.contacts
  FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Limit legacy policies that were created without a role restriction.
DROP POLICY IF EXISTS "Service role reads contacts" ON public.contacts;
DROP POLICY IF EXISTS "Service role deletes contacts" ON public.contacts;

SELECT pg_notify('pgrst', 'reload schema');
COMMIT;
