DELETE FROM planned_payments p
WHERE p.status = 'PLANNED'
  AND p.source_type = 'EXPENSE'
  AND EXISTS (
      SELECT 1
      FROM recurring_expenses r
      WHERE r.id = p.source_id
        AND p.year_month < SUBSTRING(CAST(CAST(r.created_at AS DATE) AS VARCHAR(10)) FROM 1 FOR 7)
  );

DELETE FROM planned_payments p
WHERE p.status = 'PLANNED'
  AND p.source_type = 'INCOME'
  AND EXISTS (
      SELECT 1
      FROM income_sources i
      WHERE i.id = p.source_id
        AND p.year_month < SUBSTRING(CAST(CAST(i.created_at AS DATE) AS VARCHAR(10)) FROM 1 FOR 7)
  );
