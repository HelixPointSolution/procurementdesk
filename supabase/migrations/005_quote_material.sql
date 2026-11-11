-- The material each supplier actually quoted, per line (client, 22 Oct 2026:
-- a supplier quoted a different grade and the comparison did not notice).
-- The Compare tab checks it ✓ / ✗ against the RFQ's material.
-- Additive only. Safe on a live database. Run with Ctrl+A in the SQL editor.

alter table quote_items add column if not exists material_raw text not null default '';

-- Proof of migration
select count(*) as material_raw_column   -- expect 1
from information_schema.columns
where table_name = 'quote_items' and column_name = 'material_raw';
