# MT15 · Matriz de certificación

Base `761686a8`. 123 integraciones inventariadas y 75 de 75 nombres Doppler visibles clasificados.
Hay 12 proveedores certificados para al menos una lectura real o una operación sintética indicadas.
La certificación describe una operación y su evidencia. El estado de producción requiere prueba del circuito
gobernado, su entorno, binding por empresa, validación de efectos y recibo.

| Estado | Filas | Criterio |
| --- | ---: | --- |
| CERTIFICADO_REAL | 25 | Lectura real o resultado sintético válido con API autenticada. |
| CERTIFICADO_SANDBOX | 0 | Operación efectuada en un sandbox identificado. |
| CONECTIVIDAD_VERIFICADA | 11 | Catálogo, transporte o consulta pública sin la operación objetivo completa. |
| ADAPTADOR_PREPARADO | 4 | Adaptador en código con prueba funcional externa pendiente. |
| CREDENCIALES_INCOMPLETAS | 8 | Identidad, companion, grant o binding sin verificar o rechazado. |
| PERMISOS_INSUFICIENTES | 8 | La operación probada recibió 403 o un rechazo de scope identificado. |
| CONFIGURACION_CADUCADA | 1 | El proveedor informó caducidad para un recurso o credencial. |
| PENDIENTE_CORE | 8 | El contrato existente necesita un carril propietario para entrar en ejecución. |
| PENDIENTE_FOUNDER | 49 | Se requiere cuenta, presupuesto, recurso o autorización específica. |
| NO_DISPONIBLE | 0 | La oferta oficial no permite la operación dentro del alcance documentado. |
| NO_VERIFICADO | 9 | Sin evidencia suficiente para elevar el estado. |

[Inventario estructurado](inventario.json) con variables, adaptador, capacidad, permisos y evidencias.

## [Proveedores Llm](02-PROVEEDORES-LLM.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `gemini-embedding` | CERTIFICADO_REAL | embeddings |
| `gemini-generation` | CONECTIVIDAD_VERIFICADA | inferencia |
| `openai` | CONECTIVIDAD_VERIFICADA | inferencia |
| `anthropic` | CONECTIVIDAD_VERIFICADA | inferencia |
| `groq` | CONECTIVIDAD_VERIFICADA | inferencia |
| `openrouter-key` | CREDENCIALES_INCOMPLETAS | inferencia |
| `openrouter-catalog` | CONECTIVIDAD_VERIFICADA | lectura |
| `deepseek` | PENDIENTE_FOUNDER | inferencia |
| `qwen` | PENDIENTE_FOUNDER | inferencia |
| `nvidia-nemotron` | PENDIENTE_FOUNDER | inferencia |
| `aws-bedrock` | PENDIENTE_FOUNDER | inferencia |
| `meta-muse` | CONECTIVIDAD_VERIFICADA | inferencia |

## [Voz Y Avatares](03-VOZ-Y-AVATARES.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `elevenlabs-voice` | CERTIFICADO_REAL | lectura de catálogo |
| `elevenlabs-media` | PENDIENTE_CORE | sesión multimedia |
| `anam-catalog` | CERTIFICADO_REAL | lectura de catálogo |
| `anam-session` | CREDENCIALES_INCOMPLETAS | sesión multimedia |
| `vapi-catalog` | CERTIFICADO_REAL | lectura de catálogo |
| `vapi-calls` | CREDENCIALES_INCOMPLETAS | llamada externa |

## [Google Cloud Workspace](04-GOOGLE-CLOUD-WORKSPACE.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `vertex-ai` | PENDIENTE_FOUNDER | inferencia |
| `google-oauth` | CERTIFICADO_REAL | intercambio de token |
| `gmail-read` | CERTIFICADO_REAL | lectura |
| `drive` | CERTIFICADO_REAL | lectura |
| `google-docs` | ADAPTADOR_PREPARADO | lectura y escritura preparada |
| `google-sheets` | ADAPTADOR_PREPARADO | lectura y escritura preparada |
| `google-slides` | ADAPTADOR_PREPARADO | lectura y escritura preparada |
| `calendar` | CERTIFICADO_REAL | lectura |
| `meet` | CERTIFICADO_REAL | lectura |
| `people` | CERTIFICADO_REAL | lectura |
| `tasks` | CONECTIVIDAD_VERIFICADA | lectura |
| `classroom` | PERMISOS_INSUFICIENTES | lectura |
| `google-maps` | PERMISOS_INSUFICIENTES | consulta facturable |
| `google-places` | CERTIFICADO_REAL | consulta facturable |
| `bigquery` | PERMISOS_INSUFICIENTES | lectura facturable |
| `cloud-logging` | PENDIENTE_FOUNDER | lectura |
| `cloud-monitoring` | PENDIENTE_FOUNDER | lectura |
| `cloud-trace` | PENDIENTE_FOUNDER | lectura |
| `secret-manager` | PENDIENTE_FOUNDER | metadatos |
| `pubsub` | PENDIENTE_FOUNDER | metadatos |
| `datastore` | PENDIENTE_FOUNDER | lectura |

## [Comunicaciones](05-COMUNICACIONES.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `gmail-write` | PENDIENTE_CORE | envío |
| `resend-domains` | CERTIFICADO_REAL | lectura |
| `resend-delivery` | CREDENCIALES_INCOMPLETAS | envío y recepción |
| `whatsapp-account` | CERTIFICADO_REAL | lectura |
| `whatsapp-number` | CONFIGURACION_CADUCADA | envío |
| `whatsapp-webhook` | CREDENCIALES_INCOMPLETAS | recepción |
| `evolution` | CREDENCIALES_INCOMPLETAS | mensajería |
| `slack` | PENDIENTE_FOUNDER | lectura y envío |
| `outlook` | PENDIENTE_FOUNDER | lectura y envío |
| `teams` | PENDIENTE_FOUNDER | lectura y envío |
| `zoom` | PENDIENTE_FOUNDER | lectura y creación |
| `telegram` | PENDIENTE_FOUNDER | lectura y envío |
| `discord` | PENDIENTE_FOUNDER | lectura y envío |

## [Marketing Seo Social](06-MARKETING-SEO-SOCIAL.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `business-profile` | PERMISOS_INSUFICIENTES | lectura |
| `analytics` | PERMISOS_INSUFICIENTES | lectura |
| `search-console` | PERMISOS_INSUFICIENTES | lectura |
| `youtube` | PERMISOS_INSUFICIENTES | lectura |
| `meta-pages` | CERTIFICADO_REAL | lectura |
| `instagram-business` | CERTIFICADO_REAL | lectura |
| `meta-marketing` | PENDIENTE_FOUNDER | métricas y publicación |
| `linkedin` | PENDIENTE_FOUNDER | lectura y publicación |
| `tiktok` | PENDIENTE_FOUNDER | lectura y publicación |
| `substack` | NO_VERIFICADO | lectura pública |
| `wordpress` | PENDIENTE_FOUNDER | lectura y publicación |
| `seo-data` | PENDIENTE_FOUNDER | consulta facturable |

## [Infraestructura Coding](07-INFRAESTRUCTURA-CODING.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `github` | CERTIFICADO_REAL | lectura de repos |
| `github-actions` | CERTIFICADO_REAL | lectura de workflows |
| `github-children` | CERTIFICADO_REAL | lectura de metadatos |
| `fly` | CERTIFICADO_REAL | lectura de infraestructura |
| `vercel` | CERTIFICADO_REAL | lectura de proyectos |
| `cloudflare-zone` | CERTIFICADO_REAL | lectura de infraestructura |
| `cloudflare-dns` | CERTIFICADO_REAL | lectura de DNS |
| `cloudflare-workers` | CERTIFICADO_REAL | lectura de inventario |
| `doppler` | CERTIFICADO_REAL | nombres de secretos |
| `supabase-jwks` | CONECTIVIDAD_VERIFICADA | metadatos JWKS |
| `supabase-postgres` | NO_VERIFICADO | lectura PostgreSQL |
| `supabase-storage` | PENDIENTE_FOUNDER | lectura de storage |
| `neon` | NO_VERIFICADO | metadatos |
| `registry` | PENDIENTE_FOUNDER | pull de manifiestos |
| `computer` | PENDIENTE_CORE | ejecución gobernada |
| `grafana` | NO_VERIFICADO | lectura de organización |
| `sentry` | PERMISOS_INSUFICIENTES | lectura de proyecto |

## [Composio Mcp](08-COMPOSIO-MCP.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `composio` | CREDENCIALES_INCOMPLETAS | metadatos de proyecto |
| `composio-hosted` | CONECTIVIDAD_VERIFICADA | descubrimiento |
| `mcp` | PENDIENTE_CORE | descubrimiento y ejecución gobernada |
| `n8n` | PENDIENTE_FOUNDER | lectura de workflows |
| `make` | PENDIENTE_FOUNDER | lectura de escenarios |
| `webhooks` | PENDIENTE_CORE | recepción de eventos |

## [Gestion Empresarial](09-GESTION-EMPRESARIAL.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `gohighlevel` | PENDIENTE_FOUNDER | lectura y escritura de CRM |
| `hubspot` | PENDIENTE_FOUNDER | lectura y escritura de CRM |
| `airtable` | PENDIENTE_FOUNDER | lectura y escritura de tablas |
| `notion` | PENDIENTE_FOUNDER | lectura y edición de documentos |
| `microsoft365` | PENDIENTE_FOUNDER | lectura |
| `stripe` | CREDENCIALES_INCOMPLETAS | lectura financiera y efectos aislados |
| `shopify` | PENDIENTE_FOUNDER | lectura de catálogo y pedidos |
| `woocommerce` | PENDIENTE_FOUNDER | lectura de catálogo y pedidos |
| `calendly` | PENDIENTE_FOUNDER | lectura de disponibilidad |
| `holded` | PENDIENTE_FOUNDER | lectura contable |
| `odoo` | PENDIENTE_FOUNDER | lectura de ERP |
| `factorial` | PENDIENTE_FOUNDER | lectura de RR. HH. |
| `personio` | PENDIENTE_FOUNDER | lectura de RR. HH. |
| `linear` | PENDIENTE_FOUNDER | lectura de proyectos |
| `trello` | PENDIENTE_FOUNDER | lectura de proyectos |
| `docusign` | PENDIENTE_FOUNDER | lectura de documentos |

## [Finanzas](10-FINANZAS.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `coinbase-public` | CONECTIVIDAD_VERIFICADA | datos públicos |
| `coinbase-account` | PENDIENTE_FOUNDER | lectura de cartera |
| `binance-public` | CONECTIVIDAD_VERIFICADA | datos públicos |
| `binance-account` | PENDIENTE_FOUNDER | lectura de cuenta |
| `etoro` | NO_VERIFICADO | consulta o enlace |
| `sego` | NO_VERIFICADO | enlace externo |
| `alpha-vantage` | PENDIENTE_FOUNDER | datos de mercado |
| `fred` | PENDIENTE_FOUNDER | datos económicos |

## [Multimedia Y Conocimiento](11-MULTIMEDIA-Y-CONOCIMIENTO.md)

| Integración | Estado | Operación evaluada |
| --- | --- | --- |
| `jev` | PENDIENTE_CORE | procesamiento de conocimiento |
| `apify` | CERTIFICADO_REAL | lectura de cuenta |
| `openai-images` | NO_VERIFICADO | generación de imagen |
| `runway` | PENDIENTE_FOUNDER | generación de vídeo |
| `fal` | PENDIENTE_FOUNDER | generación de imagen y vídeo |
| `google-document-ai` | PENDIENTE_FOUNDER | procesamiento de documentos |
| `pdf` | ADAPTADOR_PREPARADO | conversión local |
| `music` | NO_VERIFICADO | generación multimedia |
| `search` | PENDIENTE_FOUNDER | lectura |
| `vector-store` | NO_VERIFICADO | persistencia vectorial |
| `web-design` | PENDIENTE_CORE | paquete de capacidades |
| `video-results` | PENDIENTE_CORE | procesamiento multimedia |
