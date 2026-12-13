# Configuración y entornos

La referencia de variables es `.env.example`; la interpretación efectiva está en `apps/server/src/config.ts`, `llm-config.ts` y los entrypoints de procesos. No introducir valores secretos en el repositorio ni en este documento.

| Variable | Función |
|---|---|
| WORKSPACE_MODE | sample o live; por defecto sample |
| AGENT_BACKEND | sample, model o agui; live no admite sample |
| PORT / HOST | Escucha HTTP; defaults 8787 y 127.0.0.1 |
| PUBLIC_API_URL | URL pública del servidor |
| DATA_DIR | Directorio de datos |
| DATABASE_URL | Conexión de persistencia configurada |
| BUSINESS_DATABASE_URL | Conexión empresarial independiente cuando corresponde |
| AUTH_PROVIDER | Proveedor de autenticación |
| FAST_LLM_PROVIDER / FAST_LLM_MODEL | Configuración Fast |
| SLOW_LLM_PROVIDER / SLOW_LLM_MODEL | Configuración Slow |
| EMBEDDINGS_LLM_PROVIDER / EMBEDDINGS_LLM_MODEL | Embeddings |
| COMPUTER_ENABLED / BROWSER_WORKER_URL | Servicios auxiliares |

No asumir que una variable declarada habilita un recorrido certificado. Los flags cognitivos y permisos de tenant se administran explícitamente. Los pins de paquetes se fijan en configuración de confianza, no en peticiones de usuario.

## Entornos

Separar desarrollo, pruebas aisladas y producción. Utilizar credenciales de menor privilegio, configuración específica por servicio y rotación autorizada. Mantener secretos fuera de logs, prompts y artefactos. `pnpm secrets:check` y `pnpm infra:readiness` ayudan a comprobar el entorno; revisar sus contratos antes de usar sondas de red. `pnpm connections:probe` puede contactar proveedores: requiere autorización y cuenta adecuada.

Una configuración válida no demuestra disponibilidad ni seguridad de un proveedor. Validar identidad, aislamiento, revocación, permisos y recuperación antes de habilitar efectos.
