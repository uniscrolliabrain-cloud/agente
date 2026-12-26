# AutoWeb UX — primera implementación
Autorización founder 2026-12-10: WebStudio implementa UX; Claude Code revisará/mejorará.
Rama campaign/autoweb-ux, padre baseline a3def598a81fa249099e3dd7b7308de00fd20ca3, hijo 6dc5d6e2.
Scope: sólo superficie React; sin cambios a kernel, bridge, permisos, C8 o rutas server.
Reutiliza CodeComposer, CodeMessage, CodeBrand, useCodePreview (demo explícita) y useAuth.
No monta useCodeLive: el proxy actual es founder-only y B09/A19 no certificados.
Los usuarios reales pueden explorar, escribir draft local y preferencias; no enviar.
La demo sólo registra mensajes locales, no inventa respuesta IA. Sin upload, capture ni build.
Catálogo snapshot generado de listTemplates/listProfiles de WebStudio, no autoridad.
Host exacto autoweb.agntiapro.com (selector de raíz); localhost ?autoweb=1 sólo DEV.
Stage dedicado: VITE_AUTOWEB_PREVIEW_HOST exacto *.vercel.app si configurado por founder.
Legal conserva prioridad. No se cambia Vercel project, DNS, backend, flags ni workflow.
La URL anotada es texto local, no solicitud de red, no validación SSRF.
El UX actual no es E2E live ni está publicado en dominio. Ver D12 y MT14 del hijo.
Claude: revisar estética, scroll, móvil, foco, dialog y regresión de Code; no abrir founder proxy.
