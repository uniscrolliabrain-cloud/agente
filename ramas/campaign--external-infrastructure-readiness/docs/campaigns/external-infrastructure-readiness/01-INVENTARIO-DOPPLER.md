# MT01 · Inventario de Doppler

La API autenticada enumera un proyecto visible, `agntiapro`, y una configuración visible. El inventario
clasifica los 75 nombres que devolvió esa configuración. La cobertura se calcula sobre esos 75 nombres.

| Configuración solicitada | API de nombres | Alcance |
| --- | --- | --- |
| `dev_campaign_transversal_leads_ia` | 200, 75 nombres | Inventario completo dentro del scope observado |
| `dev` | 400 | Inventario inaccesible con este token |
| `dev_personal` | 400 | Inventario inaccesible con este token |
| `stg` | 400 | Inventario inaccesible con este token |
| `prd` | 400 | Inventario inaccesible con este token |

La identidad de desarrollo procede de la configuración consultada. El nombre de un secreto ni el alcance
del token permiten inferir que el recurso remoto sea sandbox. Se registran por separado el entorno Doppler
y el entorno del recurso. La comparación entre configuraciones requiere lectura autorizada de cada una.

[inventario.json](inventario.json) relaciona cada nombre con su proveedor, configuración observada y rutas
con referencias literales. `runtimeReferences` cubre rutas de aplicaciones y paquetes. `toolingReferences`
cubre scripts, tests y workflows. Una referencia textual requiere revisión semántica antes de tratarla
como consumidor efectivo. `consumer-not-located` señala huecos para revisión, nunca para borrado automático.

## Hallazgos y dependencias

| Nombres o grupo | Resultado y acción de la campaña propietaria |
| --- | --- |
| `DATABASE_URL`, `SUPABASE_DATABASE_URL` | Igualdad comprobada en memoria. Ambos usan Supavisor sesión. MT-02 conserva `DATABASE_URL` como consumidor real. |
| `GEMINI_API_KEY`, `GEMINI_API_KEY_2` | Credenciales distintas con catálogos 200. La segunda carece de consumidor literal. AG2 debe elegir una asignación explícita. |
| `OPENROUTER_API_KEY` | HTTP 401 en API oficial. `OPEN_ROUTER_API_KEY` es el nombre distinto del carril Slow y no figura en esta configuración. |
| `COMPOSIO_API_KEY` | HTTP 401 en dos endpoints v3 con `x-api-key`. Confirmar proyecto y emitir una credencial de lectura autorizada si procede. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Forman una pareja OAuth más grant. El refresh de diagnóstico tiene 12 scopes. El runtime conserva cuentas por owner/tenant. |
| `GITHUB_TOKEN`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Token de infraestructura con escritura y admin en el repo. El par OAuth de login es un circuito separado. |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Alias reconocidos como `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`. Aún falta acreditar el binding de canal por tenant. |
| `RESEND_API_KEY` | Dominios 200. `EMAIL_FROM` es necesario en el adaptador y no aparece en la configuración visible. |
| `ANAM_AVATAR_ID_2`, `ELEVENLABS_VOICE_ID` | Identificadores de configuración y sus claves de proveedor. Anam no verificó el avatar. ElevenLabs verificó la voz. |
| `GROQ_API_KEY`, `OPENMUSE_ACCESS_KEY`, `JEV_API_KEY` | Revisar wiring exacto. Groq autentica catálogo. JEV aparece en diagnósticos; su secreto efectivo requiere el binding publicado. |
| `*_PAGE_ID`, `*_PAGE_TOKEN` | Ocho pares legibles en Meta. Se necesita vínculo autorizado tenant → página antes de incorporarlos al runtime. |
| `ADMIN_*`, `AGENTE_ACCESS_KEY`, `TOKEN_ENCRYPTION_KEY` | Credenciales y configuración de plataforma. Vínculos, cifrado y operador se validan en su circuito, no mediante APIs SaaS. |

Los 401 solo prueban rechazo del token en el endpoint observado. WhatsApp sí devolvió `EXPIRED` para la
verificación del número, que es un estado del número y no la fecha de caducidad del token. Los 403 de Workspace probados indican scopes insuficientes; Geocoding devolvió 403 sin causa certificada. Un 429 de inferencia requiere distinguir cuota y ritmo
en la consola antes de cambiar nada.

Se compararon en memoria 16 nombres agrupados por proveedor o pareja. Los únicos valores idénticos
fueron los dos DSN. Las ocho páginas usan tokens distintos. El acceso disponible impide confirmar duplicados entre
entornos, la cuenta personal, la configuración productiva y todos los tiempos de rotación.
