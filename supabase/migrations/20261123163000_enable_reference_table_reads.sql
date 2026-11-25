-- These tables had RLS enabled for writes, but need SELECT policies for the
-- authenticated catalog screens to read their rows.
GRANT SELECT ON TABLE public.filial, public.empresa, public.navio, public.fichafin, public.fichadeb
  TO authenticated;

DROP POLICY IF EXISTS authenticated_select_filial ON public.filial;
CREATE POLICY authenticated_select_filial ON public.filial
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS authenticated_select_empresa ON public.empresa;
CREATE POLICY authenticated_select_empresa ON public.empresa
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS authenticated_select_navio ON public.navio;
CREATE POLICY authenticated_select_navio ON public.navio
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS authenticated_select_fichafin ON public.fichafin;
CREATE POLICY authenticated_select_fichafin ON public.fichafin
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS authenticated_select_fichadeb ON public.fichadeb;
CREATE POLICY authenticated_select_fichadeb ON public.fichadeb
  FOR SELECT TO authenticated USING (true);

NOTIFY pgrst, 'reload schema';
