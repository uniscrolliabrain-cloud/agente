-- Execute only after the offline migrator created records and the chosen
-- cognition tables. Exact inventory, no grants on identity/membership tables.
\set ON_ERROR_STOP on
DO $guard$
BEGIN
  IF current_database() <> 'agntia_core12_rls_fixture'
     OR inet_server_addr() IS NULL
     OR NOT (inet_server_addr() << inet '127.0.0.0/8' OR inet_server_addr() = inet '::1')
     OR current_user <> 'core12_fixture_migrator'
  THEN RAISE EXCEPTION 'CORE12_FIXTURE_MIGRATOR_REQUIRED'; END IF;
END
$guard$;
BEGIN;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.records TO core12_fixture_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.cognition_v2_egress_quotas, public.cognition_v2_egress_receipts,
  public.cognition_v2_rag_refs, public.cognition_v2_import_plans,
  public.cognition_v2_import_receipts, public.cognition_v2_attention,
  public.cognition_v2_chat_runs, public.cognition_v2_lane_locks,
  public.cognition_v2_lane_slots, public.cognition_v2_lane_usage,
  public.cognition_v2_slow_jobs, public.cognition_v2_sequences,
  public.cognition_v2_events, public.cognition_v2_cursors,
  public.cognition_v2_inbox, public.cognition_v2_objects,
  public.cognition_v2_edges, public.cognition_v2_revocations,
  public.cognition_v2_deliveries, public.cognition_v2_delivery_recoveries,
  public.cognition_v2_snapshots, public.cognition_v2_prompts
TO core12_fixture_runtime;
-- Optional modules: grant only when present and owned by this migrator.
DO $optional$
DECLARE name text;
BEGIN
  FOREACH name IN ARRAY ARRAY[
    'cognition_v2_longitudinal_segments','cognition_v2_voice_consents',
    'cognition_v2_voice_locks','cognition_v2_voice_sessions',
    'cognition_v2_voice_turns','cognition_v2_voice_receipts',
    'cognition_v2_cyber_cursors','cognition_v2_cyber_inbox']
  LOOP
    IF to_regclass(format('public.%I', name)) IS NOT NULL THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO core12_fixture_runtime',name);
    END IF;
  END LOOP;
END
$optional$;
COMMIT;
