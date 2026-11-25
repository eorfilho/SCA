-- Enable authenticated access to MMO labor amount movements; deletions remain disabled.
ALTER TABLE public.movmmo
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;

CREATE UNIQUE INDEX IF NOT EXISTS movmmo_sca_id_uidx ON public.movmmo (sca_id);

GRANT SELECT ON TABLE public.movmmo TO authenticated;
GRANT INSERT (cod_fil, dat_mmo, cod_emp, cod_nav, local_mmo, mat_ass, doc_mmo, peri1_mmo, peri2_mmo, vlrbr_mmo, vlrlq_mmo, vlrpr_mmo, flag_mmo, ref_mmo, tipo_mmo, ogmo_mmo)
  ON TABLE public.movmmo TO authenticated;
GRANT UPDATE (cod_fil, dat_mmo, cod_emp, cod_nav, local_mmo, mat_ass, doc_mmo, peri1_mmo, peri2_mmo, vlrbr_mmo, vlrlq_mmo, vlrpr_mmo, flag_mmo, ref_mmo, tipo_mmo, ogmo_mmo)
  ON TABLE public.movmmo TO authenticated;

REVOKE DELETE ON TABLE public.movmmo FROM PUBLIC, anon, authenticated;

ALTER TABLE public.movmmo ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS authenticated_select_movmmo ON public.movmmo;
CREATE POLICY authenticated_select_movmmo ON public.movmmo
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS authenticated_insert_movmmo ON public.movmmo;
CREATE POLICY authenticated_insert_movmmo ON public.movmmo
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_update_movmmo ON public.movmmo;
CREATE POLICY authenticated_update_movmmo ON public.movmmo
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
