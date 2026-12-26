# MT13 · Certificación multitenant

| Ámbito de credencial | Ejemplos y tratamiento previsto |
| --- | --- |
| Plataforma AgntiaPro | Resend de signup, claves de inferencia global y cifrado. Restringir propósito; el secreto global no resuelve recursos de una empresa. |
| Infraestructura | Doppler, Fly, Vercel, Cloudflare, GitHub Actions y Sentry. Identidad de operador separada del runtime y tokens de lectura mínimos. |
| Founder | Páginas Meta, grants de diagnóstico y tokens GitHub amplios pueden pertenecer a operador. Confirmar dueño y transferir por OAuth/instalación autorizada cuando corresponda. |
| OAuth de clientes | Google Workspace y candidatos CRM. Custodia cifrada, scope y revocación por conexión/empresa. |
| Empleado digital | Identidad, rol, permisos, procedencia de la propuesta y ejecución. Nunca se deducen de un API key compartido. |
| Configuración por tenant | Cuenta del proveedor, recurso, política de egress, cuotas, regiones, firma y tipos de efecto explícitamente ligados. |

## Residuos verificados y pruebas pendientes

| Riesgo | Evidencia actual | Propietario y prueba |
| --- | --- | --- |
| Credencial global con privilegios más amplios | GitHub informa admin/push para el padre y 16 hijos. | B09 y founder de infraestructura. App de solo lectura y denegación de escritura por repo. |
| Grant mayor que el necesario | Google diagnóstico contiene scopes de 12 APIs, incluidos varios de escritura. | B08. Consentimiento por finalidad y prueba con scope reducido. |
| Cruce por refresh o caché | GoogleAuth asocia actor, tenant y connection ID al refresh. Hay compatibilidad legacy con credencial sin tenant. | B08/A19. Probar revocación, conflicto de ownership y caché segregada en dos empresas. |
| IDs/secretos de redes sociales compartidos | Ocho pares de página en configuración global sin binding de plataforma verificado. | B08/A18. Cuenta de prueba por empresa y rechazo de page ID de otra empresa. |
| Webhook sin tenant durable | WhatsApp requiere `WHATSAPP_WEBHOOK_BINDINGS` y validación de firma local. Falta evidenciar binding desplegado. | B08. Dos canales con firma válida y tenant distinto; bloquear ambigüedad y repetir event ID. |
| Cuenta Composio genérica | Proyecto 401; la sesión alojada ofrece otros bindings. | B06/A08/B08. Verificar instalación y dos conexiones explícitas; rechazar dispatch sin mapping. |
| Supabase Auth frente a RLS | JWKS ES256 público y diagnóstico histórico con BYPASSRLS. No se verificó rol de ejecución actual. | MT-02/F4. Cotejar rol, políticas, permisos, residuals y separación administrativa antes de activar. |
| Voz, prompt y audio | El catálogo no prueba token efímero ligado a actor o epoch, ni región de inferencia/audio. | A15. Consentimiento, cierre, retención y revocación con dos empresas. |
| Entregas y actividad financiera | Resend dominio leído; Stripe sin test key visible; APIs financieras solo públicas. | A05/A06/B08. Resultado incierto, dedupe y recibo; nunca mezclar cuenta/binding entre empresas. |

No se probaron credenciales productivas o personales en otro entorno. La certificación multitenant de esta
campaña es una revisión de frontera, no un permiso de uso. Cada integración tiene que pasar un caso positivo
autorizado y otro de aislamiento negativo por los circuitos del contrato existente.
