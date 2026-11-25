-- Create the legacy table when it is not present and enable authenticated CRUD
-- without allowing row deletion.
CREATE TABLE IF NOT EXISTS public."Estiva01" (
  "COD_CARGA" varchar(5),
  "DATA_CARGA" date,
  "AGENCIADO" varchar(3),
  "FOLHADE" varchar(15),
  "CONT_MEST" varchar(5),
  "OPERACAO" varchar(15),
  "TRANSACAO" varchar(15),
  "TRANSFER" varchar(15),
  "EMBARCACAO" varchar(3),
  "LOC_ATRAC" varchar(20),
  "PORTO" varchar(20),
  "CLASSIFIC" numeric(1, 0),
  "PERIODO" varchar(5),
  "AOLARGO" boolean
);

ALTER TABLE public."Estiva01"
  ADD COLUMN IF NOT EXISTS sca_id bigint GENERATED ALWAYS AS IDENTITY;

CREATE UNIQUE INDEX IF NOT EXISTS estiva01_sca_id_uidx
  ON public."Estiva01" (sca_id);

GRANT SELECT ON TABLE public."Estiva01" TO authenticated;
GRANT INSERT ("COD_CARGA", "DATA_CARGA", "AGENCIADO", "FOLHADE", "CONT_MEST", "OPERACAO", "TRANSACAO", "TRANSFER", "EMBARCACAO", "LOC_ATRAC", "PORTO", "CLASSIFIC", "PERIODO", "AOLARGO")
  ON TABLE public."Estiva01" TO authenticated;
GRANT UPDATE ("COD_CARGA", "DATA_CARGA", "AGENCIADO", "FOLHADE", "CONT_MEST", "OPERACAO", "TRANSACAO", "TRANSFER", "EMBARCACAO", "LOC_ATRAC", "PORTO", "CLASSIFIC", "PERIODO", "AOLARGO")
  ON TABLE public."Estiva01" TO authenticated;

REVOKE DELETE ON TABLE public."Estiva01" FROM PUBLIC, anon, authenticated;

ALTER TABLE public."Estiva01" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS authenticated_select_estiva01 ON public."Estiva01";
CREATE POLICY authenticated_select_estiva01 ON public."Estiva01"
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS authenticated_insert_estiva01 ON public."Estiva01";
CREATE POLICY authenticated_insert_estiva01 ON public."Estiva01"
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_update_estiva01 ON public."Estiva01";
CREATE POLICY authenticated_update_estiva01 ON public."Estiva01"
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

NOTIFY pgrst, 'reload schema';
