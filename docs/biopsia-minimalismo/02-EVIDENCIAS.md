# Evidencias reproducibles

| SHA | JS min KB | JS gzip KB | CSS min KB | CSS gzip KB | Estado |
|---|---:|---:|---:|---:|---|
| a836ea4b | 611.91 | 182.05 | 639.77 | 117.35 | Vercel promoción correcta |
| e6cdee4a | 613.70 | 182.56 | 639.77 | 117.35 | Vercel promoción omitida |
| aa1e398e (Docker Fly, configuración distinta) | 632.54 | 187.45 | 639.77 | 117.35 | deploy fallido |

PR163 añade 1.79 KB JS min y 0.51 KB gzip frente a build Vercel previo. No explica por sí mismo 19 s. Chunks PR163: AppsLauncher 181.92 KB; Observabilidad 87.40; Code 55.78; Mi Empresa 45.64; Knowledge 44.18; centro espacial 43.44; Formación 39.09; Comunicaciones 37.92; Documentos 34.09. Vite advierte chunk >500 KB.

- [Vercel previo](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50343486429/job/155301903623): 18 dic 16:57:17 UTC promoción, dominio público verificado, proxy health OK.
- [PR163](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50402276372/job/155507523180): 22:32 build y browser gate OK, smoke 503 a 22:34:37 UTC, promoción skipped.
- [Fly](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50320915519/job/155223313773): 14:57:49 fra started con check crítico; 15:00:14 started tras actualización; 15:01:00 comprobación; 15:06:00 timeout de 5 min.
- [Diagnóstico Fly](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50360131205): 18:25 API/worker fra y computer ams, started en snapshot, paso health exitoso; no disponibilidad continua.
- [Vercel posterior](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50406241946): 3c2a86c7 fallido.

## Historial para bisect futuro
- 5 dic 3cbcab2a753cdb2758734ede175add681fb9dcc2 real sign-in.
- 7 dic 4dcaa5b5efee8bba91a0df02713dd5c38c8cf3af personas gobernadas v2.
- 9 dic 4d987967f8f31cc8463ca3254c9c7a92b391241d workspaces.
- 10 dic 57d01ac9ca9bb83b96f2083321d2c8d9079dbf82 binding RLS, rama arranque abreviada.
- 12 dic 5d7e5fabaede34c5fe22e1a63bf2613abca7c6dd company/chat.
- 13 dic 1b5d10381441238620655950ee298ddb26da59d8 pinned capabilities; de01b41ceeae52ffab796d0bdf1e072e25064856 proyección humana PDP; 59846d14dadb4b57cc54fac8d43e64429e36db21 recheck.
- 14 dic d8659c3cd0d0c800886275e3ad367275f5cf8e24 observabilidad.
- 16 dic a3ddce223bf9215f3794c1d2301eee610d264ed8 spatial shell.
- 17 dic 03395121cf79cb9a37d99d1501768824a97d5856 code-chat.
- 18 dic ffdae0b3c2ae882cf1b558761e95654eccc8d5c6 revisiones y transversal.
- PR163 34 archivos; no modifica directamente index/app/App/useAuth/fly/vite. Recibo cierre 2328 tests: 2294 pass, 0 fail, 29 skip, 5 todo; browser manual no ejecutado en ese recibo.

Builds anteriores: [15 dic observatorio](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49668911793), [15 dic circuito](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49675448201), [16 dic mañana](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49763816376), [16 dic tarde](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49872978593), [17 dic](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50144577616). No se ha identificado versión de 1 s ni comparado experimentalmente.

## Límites
Sin TTFB/FCP/LCP, tiempo a shell/chat, RTT SQL, versión efectiva API, región DB actual, profiling autenticado, waterfall, cobertura JS ni bisect experimental. No se invocaron endpoints productivos ni se ejecutaron nuevos workflows durante biopsia. Logs históricos no son estado actual.