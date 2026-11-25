CREATE OR REPLACE FUNCTION public.member_period_balance(
  p_branch_code text,
  p_membership text,
  p_start_date date,
  p_end_date date
)
RETURNS TABLE (
  month_start date,
  financial_total numeric,
  debit_total numeric,
  balance numeric
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  v_branch_code text;
  v_membership text;
BEGIN
  IF p_branch_code IS NULL OR pg_catalog.btrim(p_branch_code) = ''
     OR p_membership IS NULL OR pg_catalog.btrim(p_membership) = '' THEN
    RAISE EXCEPTION 'Filial e matrícula são obrigatórias'
      USING ERRCODE = '22004';
  END IF;

  IF p_start_date IS NULL OR p_end_date IS NULL THEN
    RAISE EXCEPTION 'As datas inicial e final são obrigatórias'
      USING ERRCODE = '22004';
  END IF;

  IF p_start_date > p_end_date THEN
    RAISE EXCEPTION 'A data inicial deve ser anterior ou igual à data final'
      USING ERRCODE = '22023';
  END IF;

  v_branch_code := CASE
    WHEN pg_catalog.btrim(p_branch_code) ~ '^[0-9]+$'
      THEN COALESCE(NULLIF(pg_catalog.ltrim(pg_catalog.btrim(p_branch_code), '0'), ''), '0')
    ELSE pg_catalog.btrim(p_branch_code)
  END;
  v_membership := CASE
    WHEN pg_catalog.btrim(p_membership) ~ '^[0-9]+$'
      THEN COALESCE(NULLIF(pg_catalog.ltrim(pg_catalog.btrim(p_membership), '0'), ''), '0')
    ELSE pg_catalog.btrim(p_membership)
  END;

  RETURN QUERY
  WITH financial_by_month AS (
    SELECT
      pg_catalog.to_date(finance.anomes_fin, 'YYYYMM') AS period_month,
      COALESCE(pg_catalog.sum(finance.geral_fin), 0)::numeric AS amount
    FROM public.fichafin AS finance
    WHERE finance.anomes_fin ~ '^[0-9]{6}$'
      AND finance.anomes_fin >= pg_catalog.to_char(p_start_date, 'YYYYMM')
      AND finance.anomes_fin <= pg_catalog.to_char(p_end_date, 'YYYYMM')
      AND (
        CASE
          WHEN pg_catalog.btrim(finance.cod_fil) ~ '^[0-9]+$'
            THEN COALESCE(NULLIF(pg_catalog.ltrim(pg_catalog.btrim(finance.cod_fil), '0'), ''), '0')
          ELSE pg_catalog.btrim(finance.cod_fil)
        END
      ) = v_branch_code
      AND (
        CASE
          WHEN pg_catalog.btrim(finance.mat_ass) ~ '^[0-9]+$'
            THEN COALESCE(NULLIF(pg_catalog.ltrim(pg_catalog.btrim(finance.mat_ass), '0'), ''), '0')
          ELSE pg_catalog.btrim(finance.mat_ass)
        END
      ) = v_membership
    GROUP BY 1
  ),
  debit_by_month AS (
    SELECT
      pg_catalog.to_date(debit.anomes_fin, 'YYYYMM') AS period_month,
      COALESCE(pg_catalog.sum(debit.vlr_fin), 0)::numeric AS amount
    FROM public.fichadeb AS debit
    WHERE debit.anomes_fin ~ '^[0-9]{6}$'
      AND debit.anomes_fin >= pg_catalog.to_char(p_start_date, 'YYYYMM')
      AND debit.anomes_fin <= pg_catalog.to_char(p_end_date, 'YYYYMM')
      AND (
        CASE
          WHEN pg_catalog.btrim(debit.cod_fil) ~ '^[0-9]+$'
            THEN COALESCE(NULLIF(pg_catalog.ltrim(pg_catalog.btrim(debit.cod_fil), '0'), ''), '0')
          ELSE pg_catalog.btrim(debit.cod_fil)
        END
      ) = v_branch_code
      AND (
        CASE
          WHEN pg_catalog.btrim(debit.mat_ass) ~ '^[0-9]+$'
            THEN COALESCE(NULLIF(pg_catalog.ltrim(pg_catalog.btrim(debit.mat_ass), '0'), ''), '0')
          ELSE pg_catalog.btrim(debit.mat_ass)
        END
      ) = v_membership
    GROUP BY 1
  )
  SELECT
    COALESCE(finance.period_month, debit.period_month),
    COALESCE(finance.amount, 0)::numeric,
    COALESCE(debit.amount, 0)::numeric,
    (COALESCE(finance.amount, 0) - COALESCE(debit.amount, 0))::numeric
  FROM financial_by_month AS finance
  FULL OUTER JOIN debit_by_month AS debit USING (period_month)
  ORDER BY 1;
END;
$function$;

REVOKE ALL ON FUNCTION public.member_period_balance(text, text, date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.member_period_balance(text, text, date, date) TO authenticated;

NOTIFY pgrst, 'reload schema';
