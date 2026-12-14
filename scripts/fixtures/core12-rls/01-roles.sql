-- CORE12 AG05: disposable PG17 fixture only. Run through psql with ON_ERROR_STOP.
-- No production credentials, no membership grants, no activation of Cognition V2.
-- The harness must first create database agntia_core12_rls_fixture locally.
\set ON_ERROR_STOP on
DO $guard$
BEGIN
  IF current_database() <> 'agntia_core12_rls_fixture'
     OR inet_server_addr() IS NULL
     OR NOT (inet_server_addr() << inet '127.0.0.0/8' OR inet_server_addr() = inet '::1')
  THEN RAISE EXCEPTION 'CORE12_FIXTURE_DATABASE_REQUIRED'; END IF;
END
$guard$;
-- Fresh cluster only: duplicate roles fail instead of modifying existing ones.
CREATE ROLE core12_fixture_migrator LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEROLE NOCREATEDB NOREPLICATION;
CREATE ROLE core12_fixture_runtime LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEROLE NOCREATEDB NOREPLICATION;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO core12_fixture_migrator;
GRANT USAGE ON SCHEMA public TO core12_fixture_runtime;
-- Harness supplies ephemeral login authentication externally. Connect as migrator
-- using createProvisioningStore, MULTI_TENANT_SHARED=true, enableRls and
-- migrateCognitionStorage with selected modules. Then grant exactly the tables
-- in the companion grant script; do not grant any role membership.
