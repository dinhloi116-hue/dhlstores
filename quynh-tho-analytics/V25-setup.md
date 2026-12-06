# V25 persistence (staging only)
Production remains on V24 to avoid resetting the current in-memory counters. Before promoting this branch:
1. Choose a Supabase Free project (separate qt_* tables, no changes to other shops).
2. Execute migration-v25.sql in its SQL editor. Confirm RPC functions and permissions.
3. In Render analytics service only, configure QT_DB_URL and QT_DB_SERVICE_KEY (service-role key) securely; do not paste secrets into public repo or chat. Set deploy=false until branch promotion.
4. Export the current V24 /stats aggregate snapshot separately, if accessible, before any restart. V24 did not persist deduplication IDs, so aggregate snapshot cannot be exactly merged with V25 unique-browser counts; archive separately and document cutover.
5. Run node quynh-tho-analytics/server.cjs --test, test RPC with isolated test day/project as appropriate, then promote after database verification and check /health and /stats; confirm restart retains totals.
6. Free Supabase projects may pause after inactivity. Back up historical aggregates as needed. No paid service authorized.
