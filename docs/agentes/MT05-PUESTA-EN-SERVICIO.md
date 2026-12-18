# MT05 — Puesta en servicio del equipo AgntiaPro
Estado: procedimiento preparado, no ejecutado. Alcance exclusivo tenant agntia. No usar credenciales en commits ni logs.
## 1. Identificar base efectiva
fly.toml incluye agntia en COGNITION_V2_PERSONA_TENANTS. .github/workflows/configure-prod-db.yml selecciona DSN entre candidatos Supabase, Neon y otros, prueba conexión e importa DATABASE_URL en API y worker. Por tanto el comentario histórico Neon de fly.toml no prueba el proveedor actual. Confirmar destino de DATABASE_URL en entorno autorizado mediante metadatos de conexión sin imprimir DSN, contraseña ni secretos. No ejecutar el workflow de cambio de DB para dar de alta empleados. Supabase consultado: 5/7 identidades habilitadas; Neon no consultado.
## 2. Preparar checkout de convergencia
Integrar las ramas individuales y los commits de Carla de roster, selector y recuperación de activación en una rama de convergencia revisada. No fusionar a main por defecto. pnpm install --frozen-lockfile y ejecutar pruebas de compilación/identidades, selector y activación; pnpm pmv:agentes probar en entorno aislado con PMV_DATA_DIR nuevo, sin usar datos de producción. Revisar cambios de esquemas y comprobar que el roster contiene exactamente siete identidades. El PMV simulado no certifica calidad del modelo.
## 3. Alta exclusiva de dos empleados
En entorno autorizado con DATABASE_URL verificada, usar los emails de owners/admins vigentes del tenant (no inferir, no registrar en documentación). Ejecutar desde commit limpio y revisado:
```sh
pnpm pmv:agentes publicar --empresa=agntia --tenant agntia --email "$AGNTIA_OWNER_ADMIN_EMAILS" --solo ana-publicista,carla --confirmo
```
Conservar recibos y SHA; no ejecutar INSERT manual. Si existe activación anterior revocada, abortar y revisar. No republicar los cinco existentes; actualización versionada es otro circuito.
## 4. Comprobación read-only posterior
```sql
SELECT data->'persona'->'metadata'->>'identityId' AS identity_id,
       data->'activation'->>'enabled' AS enabled,
       jsonb_array_length(data->'activation'->'owners') AS owners
FROM public.records
WHERE kind='persona-instances'
AND data->>'tenantId'='agntia'
AND data->'persona'->'metadata'->>'identityId' IS NOT NULL
ORDER BY 1;
```
Esperado: exactamente agntia-laia, agntia-marcos, agntia-pedro, agntia-antonio, agntia-juan-gestoria, agntia-ana-publicista, agntia-carla; enabled true, owners autorizados. Cruzar cada identidad con publicación, contexto profesional, activation head y receipt; comprobar digest, tenant, revisión y estado coherentes. No borrar registros operativos legacy por nombre.
## 5. Arranque y certificación
Reiniciar/desplegar API con configuración de personas vigente solo tras gate. Verificar selector de chat, un turno por identidad con recibo, perfil servido y contexto, prueba negativa cross-tenant, nueva sesión y reinicio. Registrar resultados individuales. Si falla, conservar evidencia y usar revocación gobernada solo con aprobación; no eliminar filas ni sustituir permisos.
## Bloqueos actuales
Sin terminal conectada al backend ni ejecución del publicador; no certificación, no alta efectiva, no cambio de DSN. No asumir que las pruebas unitarias anteriores sustituyen pruebas del circuito. No afirmar que las configuraciones nuevas de los cinco existentes se han publicado.
