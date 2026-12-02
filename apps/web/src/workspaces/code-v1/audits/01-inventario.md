# Auditoría 01 — Inventario de workspaces Code

Fuente: CodeApp.tsx de campaign/code-ux-redesign. Alcance exclusivo Code; fixtures, sin ejecución. Inventario estático, no renderizado.

## Home
- Paneles explícitos: Proyectos recientes; Actividad real.
- Instancias JSX estáticas: Panel 2, Row 1, Tag 2.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Projects
- Paneles explícitos: sin títulos literales detectados.
- Instancias JSX estáticas: Tag 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Chats
- Paneles explícitos: CODE · Computer privado; Contexto de la conversación.
- Instancias JSX estáticas: Panel 2, Tag 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Agent
- Paneles explícitos: Cambios de la sesión.
- Instancias JSX estáticas: Panel 1, Tag 2, Empty 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Editor
- Paneles explícitos: sin títulos literales detectados.
- Instancias JSX estáticas: sin primitivas detectadas.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## TerminalView
- Paneles explícitos: Comandos del repo; Estado verificado.
- Instancias JSX estáticas: Panel 2, Tag 1, Progress 3, Empty 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Repos
- Paneles explícitos: Conexión; Actividad.
- Instancias JSX estáticas: Panel 3, Table 1, Row 1, Tag 2.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Pulls
- Paneles explícitos: sin títulos literales detectados.
- Instancias JSX estáticas: Panel 1, Table 1, Empty 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Review
- Paneles explícitos: Revisión; Comprobaciones.
- Instancias JSX estáticas: Panel 2, Tag 2, Progress 2, Empty 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Deploys
- Paneles explícitos: Último despliegue; Lo que sí corre; Vercel; Cloudflare.
- Instancias JSX estáticas: Panel 4, Table 1, Tag 3, Empty 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Infra
- Paneles explícitos: Almacén por repo.
- Instancias JSX estáticas: Panel 1, Table 1, Tag 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Domains
- Paneles explícitos: Hosts conocidos; Registros DNS; Certificados.
- Instancias JSX estáticas: Panel 3, Table 2, Tag 1, Empty 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## DataView
- Paneles explícitos: Almacén declarado; Repos con persistencia.
- Instancias JSX estáticas: Panel 2, Table 1, Tag 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Env
- Paneles explícitos: Buenas prácticas; Últimos cambios.
- Instancias JSX estáticas: Panel 3, Table 1, Row 1, Tag 1, Empty 2.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Tests
- Paneles explícitos: Evidencia por repo; Ejecuciones; Suites.
- Instancias JSX estáticas: Panel 3, Table 1, Bars 1, Progress 1.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Logs
- Paneles explícitos: Sin runtime desplegado; Salud; Flujo de la última verificación.
- Instancias JSX estáticas: Panel 3, Bars 1, Progress 3.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Academy
- Paneles explícitos: Rutas.
- Instancias JSX estáticas: Panel 1, Tag 2.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Journal
- Paneles explícitos: Entradas recientes; Decisiones abiertas; Qué ha cambiado.
- Instancias JSX estáticas: Panel 3, Tag 2.
- Revisar jerarquía, acciones sin handler, duplicación de estado y adaptación móvil; conservar información operativa.

## Decisiones transversales
- Mantener las 18 rutas y cuatro grupos Construir, Integrar, Publicar, Aprender.
- Sustituir paneles anidados por secciones abiertas, tablas/listas con detalle bajo demanda.
- Panel.action y Row actuales no reciben callbacks: no presentar navegación o ejecución ficticia como real.
- Bars usa valores fijos: retirar gráficos ornamentales o etiquetar como ejemplo. Progress solo cuando exista significado.
- Home: reutilizar entrada conversacional nueva; mover estadísticas globales a detalle, no duplicar composer.
- Terminal y editor: simulaciones independientes, no introducirlos en el chat.
- Preservar el legado hasta validar la simulación; no tocar otras metaapps ni backend.
