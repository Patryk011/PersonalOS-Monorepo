DELETE FROM planned_payments p
WHERE p.status = 'PLANNED'
  AND p.source_type = 'EXPENSE'
  AND EXISTS (
      SELECT 1
      FROM recurring_expenses r
      WHERE r.id = p.source_id
        AND p.due_date < CAST(r.created_at AS DATE)
  );

DELETE FROM planned_payments p
WHERE p.status = 'PLANNED'
  AND p.source_type = 'INCOME'
  AND EXISTS (
      SELECT 1
      FROM income_sources i
      WHERE i.id = p.source_id
        AND p.due_date < CAST(i.created_at AS DATE)
  );
