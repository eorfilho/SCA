-- Permit every authenticated account to create and update these five catalogs.
ALTER TABLE public.filial
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.empresa
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.navio
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.fichafin
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE public.fichadeb
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;

CREATE UNIQUE INDEX IF NOT EXISTS filial_sca_id_uidx ON public.filial (sca_id);
CREATE UNIQUE INDEX IF NOT EXISTS empresa_sca_id_uidx ON public.empresa (sca_id);
CREATE UNIQUE INDEX IF NOT EXISTS navio_sca_id_uidx ON public.navio (sca_id);
CREATE UNIQUE INDEX IF NOT EXISTS fichafin_sca_id_uidx ON public.fichafin (sca_id);
CREATE UNIQUE INDEX IF NOT EXISTS fichadeb_sca_id_uidx ON public.fichadeb (sca_id);

GRANT SELECT ON TABLE public.filial TO authenticated;
GRANT INSERT (cod_fil, nom_fil, end_fil, cid_fil, uf_fil, cep_fil, fon_fil, cgc_fil, insc_fil)
  ON TABLE public.filial TO authenticated;
GRANT UPDATE (cod_fil, nom_fil, end_fil, cid_fil, uf_fil, cep_fil, fon_fil, cgc_fil, insc_fil)
  ON TABLE public.filial TO authenticated;

GRANT SELECT ON TABLE public.empresa TO authenticated;
GRANT INSERT (cod_emp, nom_emp, end_emp, cid_emp, uf_emp, cep_emp, fon_emp, cgc_emp, insc_emp, ativ_emp, repas_emp)
  ON TABLE public.empresa TO authenticated;
GRANT UPDATE (cod_emp, nom_emp, end_emp, cid_emp, uf_emp, cep_emp, fon_emp, cgc_emp, insc_emp, ativ_emp, repas_emp)
  ON TABLE public.empresa TO authenticated;

GRANT SELECT ON TABLE public.navio TO authenticated;
GRANT INSERT (cod_nav, cod_emp, nom_nav, qtd_nav, nac_nav)
  ON TABLE public.navio TO authenticated;
GRANT UPDATE (cod_nav, cod_emp, nom_nav, qtd_nav, nac_nav)
  ON TABLE public.navio TO authenticated;

GRANT SELECT ON TABLE public.fichafin TO authenticated;
GRANT INSERT (cod_fil, anomes_fin, mat_ass, adfer_fin, ad13s_fin, adfgts_fin, liqfer_fin, liq13s_fin, insfer_fin, ins13s_fin, admfer_fin, adm13s_fin, sinfer_fin, sin13s_fin, fedfer_fin, fed13s_fin, poupan_fin, funsoc_fin, sersoc_fin, matpro_fin, dtpg13s, dtpgfer, dtpgpoup, bruto_fin, liqui_fin, nome, ref, abat_divid, poup_ogmo, bruto_ogmo, geral_fin)
  ON TABLE public.fichafin TO authenticated;
GRANT UPDATE (cod_fil, anomes_fin, mat_ass, adfer_fin, ad13s_fin, adfgts_fin, liqfer_fin, liq13s_fin, insfer_fin, ins13s_fin, admfer_fin, adm13s_fin, sinfer_fin, sin13s_fin, fedfer_fin, fed13s_fin, poupan_fin, funsoc_fin, sersoc_fin, matpro_fin, dtpg13s, dtpgfer, dtpgpoup, bruto_fin, liqui_fin, nome, ref, abat_divid, poup_ogmo, bruto_ogmo, geral_fin)
  ON TABLE public.fichafin TO authenticated;

GRANT SELECT ON TABLE public.fichadeb TO authenticated;
GRANT INSERT (cod_fil, anomes_fin, mat_ass, vlr_fin, por_conta)
  ON TABLE public.fichadeb TO authenticated;
GRANT UPDATE (cod_fil, anomes_fin, mat_ass, vlr_fin, por_conta)
  ON TABLE public.fichadeb TO authenticated;

REVOKE DELETE ON TABLE public.filial, public.empresa, public.navio, public.fichafin, public.fichadeb
  FROM PUBLIC, anon, authenticated;

ALTER TABLE public.filial ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.empresa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichafin ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichadeb ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS authenticated_insert_filial ON public.filial;
CREATE POLICY authenticated_insert_filial ON public.filial
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_filial ON public.filial;
CREATE POLICY authenticated_update_filial ON public.filial
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_insert_empresa ON public.empresa;
CREATE POLICY authenticated_insert_empresa ON public.empresa
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_empresa ON public.empresa;
CREATE POLICY authenticated_update_empresa ON public.empresa
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_insert_navio ON public.navio;
CREATE POLICY authenticated_insert_navio ON public.navio
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_navio ON public.navio;
CREATE POLICY authenticated_update_navio ON public.navio
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_insert_fichafin ON public.fichafin;
CREATE POLICY authenticated_insert_fichafin ON public.fichafin
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_fichafin ON public.fichafin;
CREATE POLICY authenticated_update_fichafin ON public.fichafin
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_insert_fichadeb ON public.fichadeb;
CREATE POLICY authenticated_insert_fichadeb ON public.fichadeb
  FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS authenticated_update_fichadeb ON public.fichadeb;
CREATE POLICY authenticated_update_fichadeb ON public.fichadeb
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
