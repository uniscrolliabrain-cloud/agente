# Registro forense MT01–04

Base: https://github.com/uniscrolliabrain-cloud/agente/tree/e6cdee4ae6f335c2f9a47755b59e2fd0f821a04b. H01–11 consolidados retrospectivamente por tema (no transcripción literal de numeración inicial). H12–33 conservan IDs. Patrones estáticos no son duraciones medidas; prioridades provisionales.

| ID | Hallazgo y evidencia | Prioridad |
|---|---|---|
| H01 | Arranque frío API históricamente ~20 s hasta health 200; fly.toml, fab668e91158b1a2fa65b0996c926c35f4746bce (6 nov). No prueba situación actual. | P0 |
| H02 | API Frankfurt; comentario histórico Neon Ohio ~100 ms/consulta; fly.toml, 1ddc5867814afc355271553f2031d4a087181f79. Región DB actual desconocida. | P0 hipótesis |
| H03 | fly.toml auto_stop stop, auto_start true, min 1, shared CPU1x, 1GB; configuración efectiva desconocida. | P1 |
| H04 | apps/server/src/index.ts L16–58 y 271: createStore, recoverInterruptedActions, createApp y listeners antes de serve. | P0 |
| H05 | index.ts: verificación de auditoría por tenant secuencial cuando activada. | P0 escalabilidad |
| H06 | app.ts L162–197: personas instaladas y runtime cognitivo antes de disponibilidad. | P0 condicionado |
| H07 | app.ts L273–283,391–392,514: imports, kernel, instalación capacidades antes de devolver app. | P1 |
| H08 | app.ts L715–749: health escribe y lee ping y emite evento; no es sonda inocua. | P0 |
| H09 | db.ts L651–856: DDL, índices, ANALYZE, HNSW, posible backfill en rama general; RLS tiene rama distinta. | P0 |
| H10 | main.tsx y App.tsx L218–234: importación estática superficies públicas/privadas; auth.booting bloquea shell con sesión. | P1 |
| H11 | Observatorio 18 dic: prod NO_DATA, scrape CONFIG_MISSING, Grafana/Sentry/OTLP no verificados. rama observatorio docs/observabilidad/2026-12-18. | P0 medición |
| H12 | api/client.ts L188–193 y useAuth.ts: sin timeout explícito en camino me, fallo confundido con sesión cerrada. | P0 |
| H13 | me sesión duradera: estimación estática 16–17 lecturas lógicas para una empresa, 22–23 para cuatro; fallback primario puede añadir otra; no incluye viajes RLS. app.ts L820–954, tenant-principal.ts, human-authority.ts, auth-routes.ts L272–288. | P0 |
| H14 | engine/tenant.ts L236–249 companiesFor lee estado y registro secuencial por membresía. | P1 |
| H15 | db.ts L620–648 pool max5; posible contención y timeout adquisición no explícito en tramo observado. | P0 hipótesis |
| H16 | cognition/v2 runtime.ts L173–183 espera instalación, ontología, longitudinal condicional. | P0 condicionado |
| H17 | cognition/v2 storage.ts L31–93 >40 DDL await individuales; a RTT hipotético 100 ms >4 s, no medido. | P0 condicionado |
| H18 | db.ts L54–88 binding RLS autónomo BEGIN/set_config/query/COMMIT; app.ts L134–145 rechaza full cognition + shared RLS y desactiva personas en ese modo. No sumar indiscriminadamente H16–18. | P0 condicionado |
| H19 | apps/web/src/api/client.ts importa demo/router.ts estáticamente (612 líneas ~25 KB fuente más fixtures); tree shaking pendiente. | P1 |
| H20 | components/CommandCenterEditorialView.tsx L7,26 importa legacy aun con composición espacial. | P1 |
| H21 | SidebarChat.tsx L7–21 y ChatPanelUX.tsx arrastran CodeWork, voz, llamadas, inbox y mensajes. | P1 |
| H22 | index.css 4595 líneas ~184 KB fuente; vite.config.ts cssCodeSplit false. | P1 |
| H23 | App.tsx L112–125,173–207, useChat.ts L64–120: lista hilos, selección/creación, historial y revisiones incluso en today; revisiones no bloquean lectura. | P1 |
| H24 | useTasks.ts L15–37, useNotifications.ts L14–42: sondeos globales 3 y 8 s sin single-flight; centro mando 30 s sí aborta anterior. Total nominal 1770/h por pestaña today. | P1 |
| H25 | company-routes.ts L245–268: users.list global y membershipsFor secuencial por usuario; coste depende población ajena. | P0 escalabilidad |
| H26 | App.tsx L20 importa Landing.jsx estática, 1098 líneas ~43 KB fuente más CSS y ProductScene. | P1 |
| H27 | index.css L1 e index.html L13–18: Inter e Instrument Sans externos, cinco pesos cada familia; no implica diez descargas. | P2 |
| H28 | company-routes.ts L270–314: hasta 500 roles y 501 tareas; reduce a 500 y devuelve 20 recientes; contadores son muestra acotada, no totales globales. | P1 |
| H29 | Vercel/Fly fallos de publicación; main no equivale a prod. Ver 02. | P0 |
| H30 | Revalidaciones autoridad incorporadas 13 dic de01b41c y 59846d14. | P0 |
| H31 | Build PR163: JS 613.70 KB, CSS 639.77 KB, gzip combinado 299.91 KB. | P1 |
| H32 | Fly agotó 5 min esperando health tras iniciar máquina. | P0 |
| H33 | PR163 build y browser gate pasan; smoke 503, promoción omitida. | P0 |

## Matices
React.lazy de Code, Mi Empresa, Observabilidad y workspaces sí produce chunks separados; no sumar automáticamente a arranque. Cámara/voz no se activan al importar. Ajustes consulta Google al abrir; buscador condicionado a interacción. Listado de hilos puede ser útil para navegación; historial y revisiones diferibles conservando versionado y fail-closed. H25 no prueba fuga de información: pertenencia filtrada antes de devolver. No hay evidencia de inferencia LLM obligatoria al arrancar; no culpar IAMotion/UI Lab sin medición. Priorizar backend/disponibilidad antes de optimizar a ciegas.