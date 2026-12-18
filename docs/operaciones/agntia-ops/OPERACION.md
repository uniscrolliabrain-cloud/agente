# Agntia Ops — procedimiento compartido

## Sesión Codex / Claude Code
1. Confirmar repo y SHA. Diagnóstico local: `node --experimental-strip-types scripts/ops-doctor.mjs --env=dev`. Elegir explícitamente dev/stg/prd. No ejecutar `doppler secrets` sin --only-names, no `env`/dumps, no guardar tokens en chat.
2. En un runner de operador aislado, con token de servicio limitado a config, `DOPPLER_PROJECT=agntiapro`, `DOPPLER_CONFIG` explícito, ejecutar `node --experimental-strip-types scripts/ops-doctor.mjs --env=dev --probe` con el entorno ya inyectado por el operador. NO hacer doppler run indiscriminado en sandbox de modelo, y no cargar credenciales de producción en ramas arbitrarias.
3. El Doctor reutiliza las sondas de `trans-provider-readiness.mjs`: Fly, Vercel, Grafana, Sentry, JWKS Supabase. Separa versión CLI, selección config, lectura de nombres Doppler y respuesta de recurso. Las lecturas no acreditan permisos de escritura ni autenticación de usuarios. Cloudflare, Neon, GitHub exacto, Google Cloud, Supabase Management y worker separado quedan NOT_CERTIFIED. No hay un runner compartido desplegado aún.
4. Si hay un error, emitir solo servicio/entorno/clase; usar workflows autorizados desde SHA certificado para deploy y rollback, no ejecutar shell libre con secretos. Preview exige apps preview y config stg; producción usa prd. La ausencia de una CLI no autoriza instalar herramientas fuera de la imagen acordada.
5. Auth: comprobar URL pública /?acceso=1, POST login con usuario sintético en entorno aislado, OAuth start/callback con proveedor real y cuenta de prueba, y /api/auth/me + tenant después de cada sesión. Repetir desde www canónico; nunca compartir bearer/cookies ni OAuth state. No declarar acceso restaurado hasta que usuario autorizado llegue al panel.

## MT02 — cambios en rama
- Middleware público antes de JWT; las sesiones opacas emitidas por los tres métodos se verifican en store y por el resolvedor de tenant; JWT inválido no cae a otro método.
- Callback vuelve a la pantalla de acceso si el panel rechaza la sesión; evita retorno automático a landing cuando no se pudo guardar sesión. UI informa error de verificación.
- Gateway Fly API y worker con IDs nuevos, deny-by-default; ID viejo retirado sin heredar su permiso.
- Doctor y pruebas offline: 3 PASS ejecutadas con Node en entorno aislado. Regresiones Hono/JWT añadidas pero NOT_RUN aquí hasta CI; no se ha desplegado ni certificado producción.
- El modo Supabase en producción no se ha comprobado; el defecto encontrado es condicional a esa configuración. La pantalla de acceso pública en www sí fue visible en navegador. No se ha autenticado una cuenta real ni iniciado consentimientos OAuth.
- Pendiente MT03: ejecutar gates de repo y publicar únicamente SHA certificado, habilitar runner de confianza y probar con cada agente, verificar scopes/recursos y corregir los bloqueos concretos sin ampliar autorización silenciosamente.
