CREATE TABLE public.checklist_marcacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  item text NOT NULL,
  data date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item, data)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.checklist_marcacoes TO authenticated;
GRANT ALL ON public.checklist_marcacoes TO service_role;
ALTER TABLE public.checklist_marcacoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own select" ON public.checklist_marcacoes FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own insert" ON public.checklist_marcacoes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own delete" ON public.checklist_marcacoes FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.meus_numeros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  tipo text NOT NULL CHECK (tipo IN ('pressao','glicemia','colesterol')),
  valor text NOT NULL CHECK (char_length(valor) <= 40),
  data date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX meus_numeros_user_idx ON public.meus_numeros (user_id, data DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meus_numeros TO authenticated;
GRANT ALL ON public.meus_numeros TO service_role;
ALTER TABLE public.meus_numeros ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own select" ON public.meus_numeros FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own insert" ON public.meus_numeros FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own delete" ON public.meus_numeros FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE TABLE public.agenda_exames (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  exame text NOT NULL,
  ultima_data date NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, exame)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agenda_exames TO authenticated;
GRANT ALL ON public.agenda_exames TO service_role;
ALTER TABLE public.agenda_exames ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own select" ON public.agenda_exames FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Own insert" ON public.agenda_exames FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own update" ON public.agenda_exames FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Own delete" ON public.agenda_exames FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

ALTER TABLE public.profiles ADD COLUMN perguntas_extras text[] NOT NULL DEFAULT '{}';