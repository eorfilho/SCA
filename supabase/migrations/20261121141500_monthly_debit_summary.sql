CREATE OR REPLACE FUNCTION public.monthly_debit_summary(
  p_start_date date,
  p_end_date date
)
RETURNS TABLE (
  month_start date,
  movement_count bigint,
  total_amount numeric
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $function$
BEGIN
  IF p_start_date IS NULL OR p_end_date IS NULL THEN
    RAISE EXCEPTION 'As datas inicial e final são obrigatórias'
      USING ERRCODE = '22004';
  END IF;

  IF p_start_date > p_end_date THEN
    RAISE EXCEPTION 'A data inicial deve ser anterior ou igual à data final'
      USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  SELECT
    pg_catalog.date_trunc('month', movement.dat_deb)::date,
    pg_catalog.count(*)::bigint,
    COALESCE(pg_catalog.sum(movement.vlr_deb), 0)::numeric
  FROM public.movdeb AS movement
  WHERE movement.dat_deb >= p_start_date
    AND movement.dat_deb <= p_end_date
  GROUP BY 1
  ORDER BY 1;
END;
$function$;

REVOKE ALL ON FUNCTION public.monthly_debit_summary(date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.monthly_debit_summary(date, date) TO authenticated;

NOTIFY pgrst, 'reload schema';
