-- Add stable technical identifiers without replacing or rewriting business data.
-- Access is intentionally broad: every authenticated account may insert and update rows.
ALTER TABLE public.associad
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.depen
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.movdeb
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;

CREATE UNIQUE INDEX IF NOT EXISTS associad_sca_id_uidx ON public.associad (sca_id);
CREATE UNIQUE INDEX IF NOT EXISTS depen_sca_id_uidx ON public.depen (sca_id);
CREATE UNIQUE INDEX IF NOT EXISTS movdeb_sca_id_uidx ON public.movdeb (sca_id);

GRANT SELECT ON TABLE public.associad TO authenticated;
GRANT INSERT (cod_fil, cha_sind, mat_ass, ref_ass, cha_sup, nom_ass, flh_liv, alcu_ass, end_ass, cid_ass, uf_ass, cep_ass, bair_ass, tipo_ass, ctps_ass, ser_ctps, carta_ass, reser_ass, dtm_ass, pis_ass, tit_ass, zona_tit, sec_tit, cpf_ass, rg_ass, orgao_rg, uf_rg, nasc_ass, pai_ass, mae_ass, adm_ass, adm_sup, apos_ass, ben_ass, falec_ass, elim_ass, repeli_ass, readm_ass, reprea_ass, nac_ass, nat_ass, civil_ass, inst_ass, conj_ass, filh_ass, depen_ass, motiv_ass, fgts_ass, livr_ass, marca_ass, ogmo_ass, dtcart_ass, fon_ass, cel_ass, obs1_ass, obs2_ass, obs3_ass, obs4_ass, obs5_ass)
  ON TABLE public.associad TO authenticated;
GRANT UPDATE (cod_fil, cha_sind, mat_ass, ref_ass, cha_sup, nom_ass, flh_liv, alcu_ass, end_ass, cid_ass, uf_ass, cep_ass, bair_ass, tipo_ass, ctps_ass, ser_ctps, carta_ass, reser_ass, dtm_ass, pis_ass, tit_ass, zona_tit, sec_tit, cpf_ass, rg_ass, orgao_rg, uf_rg, nasc_ass, pai_ass, mae_ass, adm_ass, adm_sup, apos_ass, ben_ass, falec_ass, elim_ass, repeli_ass, readm_ass, reprea_ass, nac_ass, nat_ass, civil_ass, inst_ass, conj_ass, filh_ass, depen_ass, motiv_ass, fgts_ass, livr_ass, marca_ass, ogmo_ass, dtcart_ass, fon_ass, cel_ass, obs1_ass, obs2_ass, obs3_ass, obs4_ass, obs5_ass)
  ON TABLE public.associad TO authenticated;

GRANT SELECT ON TABLE public.depen TO authenticated;
GRANT INSERT (cod_fil, mat_ass, seq_dep, nom_dep, codpar_dep, nasc_dep, cadas_dep, saida_dep, sex_dep)
  ON TABLE public.depen TO authenticated;
GRANT UPDATE (cod_fil, mat_ass, seq_dep, nom_dep, codpar_dep, nasc_dep, cadas_dep, saida_dep, sex_dep)
  ON TABLE public.depen TO authenticated;

GRANT SELECT ON TABLE public.movdeb TO authenticated;
GRANT INSERT (cod_fil, dat_deb, mat_ass, doc_deb, cod_emp, tip_deb, hist_deb, vlr_deb, flag_deb, ref_deb)
  ON TABLE public.movdeb TO authenticated;
GRANT UPDATE (cod_fil, dat_deb, mat_ass, doc_deb, cod_emp, tip_deb, hist_deb, vlr_deb, flag_deb, ref_deb)
  ON TABLE public.movdeb TO authenticated;

REVOKE DELETE ON TABLE public.associad, public.depen, public.movdeb FROM PUBLIC, anon, authenticated;

ALTER TABLE public.associad ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.depen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movdeb ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS authenticated_insert_associad ON public.associad;
CREATE POLICY authenticated_insert_associad ON public.associad
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_associad ON public.associad;
CREATE POLICY authenticated_update_associad ON public.associad
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_insert_depen ON public.depen;
CREATE POLICY authenticated_insert_depen ON public.depen
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_depen ON public.depen;
CREATE POLICY authenticated_update_depen ON public.depen
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_insert_movdeb ON public.movdeb;
CREATE POLICY authenticated_insert_movdeb ON public.movdeb
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_movdeb ON public.movdeb;
CREATE POLICY authenticated_update_movdeb ON public.movdeb
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
