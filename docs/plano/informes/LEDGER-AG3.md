# Ledger AG3 — entrega para convergencia
Base observada: d5cb375cac2804f620bc09340081599b6a0c8298. Rama de entrega: plano/ag3-mt07-consolidacion.
El founder autoriza diferir certificación conjunta a la siguiente fase; no equivale a certificar ni activar producción.

| MT | Incremento | SHA de origen | Estado |
|---|---|---|---|
|01|Registro y matriz 103 entradas|5f102e4b|Consolidado; arqueología residual|
|02|8 casos SOP adicionales|e8dd618c|Consolidado; 24 SOP y Chat V1 pendientes|
|03|Cargador C8|281e0a0c|Consolidado; composición pendiente|
|04|3 lecturas cyber|e2d387d|Consolidado; resolver autoridad y versión SDK|
|05|8 adaptadores VM|ebf24525|Consolidado; sandbox protegido y pruebas pendientes|
|06|2 lecturas Drive|9f0874e7|Consolidado; resolver cuenta y permiso de recurso|
|07|Convergencia de archivos|483de126|Candidato para convergencia conjunta|

## Handoff obligatorio
- AG1: montar ejecutores C8 únicamente bajo C5/C7, claim durable, outcome y recibo. No inferir éxito por retorno ni por externalRef. Resolver identidad y conexiones confiables; ningún dato de autoridad desde input. Definir adaptación de cancelación y resultados inciertos.
- AG4: publicar contratos efectivos por empresa y versión, sin otorgar autoridad por instalación; reconciliar selección y bindings de hijos.
- AG5: resolver sandbox existente sin activarlo en producción. Verificar bytes inmutables de scripts (los blobs Git no son por sí solos atestación del workspace); impedir modificación entre verificación y ejecución. El adaptador VM no se debe montar hasta resolver esto.
- AG2: propuestas nominadas, nunca ejecución directa.
- Codex infraestructura: consumir pruebas externas y bindings sin copiar secretos.
- C8: validar artefacto binario además del manifiesto, fijar pins confiables; comprobar colisiones y compatibilidad. Verificar contratos de entrada/salida reales del runner y permisos específicos antes de publicar.
- Cyber: alpha.2 existente; migración alpha.3 solo tras pruebas del SDK. Contrastar delegación, revocación y recibo; no activar relé por defecto.
- Google: resolver autorización granular por recurso y cuenta, no permitir selección de conexión por modelo; validar compatibilidad con operaciones Chat V1 existentes.
- VM: 8 skills, falta business-intel/kpis.py; factura es borrador con IVA fijo y no emisión fiscal, WhatsApp contiene horarios fijos y referencias Evolution; revisar antes de uso real.
- Cobertura: 24 SOPs residuales, 20 operaciones Chat V1 (dos tienen adaptador candidato), reacciones positivas condicionadas a A05/A07. Matriz MT01 es documental y no inventario deduplicado de efectos.
- A22: prohibido eliminar capacidades, rutas o ejecutores históricos antes de A10, reemplazos certificados y aprobación del founder.
- Gates: repetir typecheck, suites C1/C8, arquitectura, suite completa, auditorías y smoke sobre SHA conjunto. Los cinco runs verdes observados en ramas separadas no certifican esta rama ni que cada nueva prueba haya sido descubierta. Revisar resultados efectivos y corregir fixtures, schemas y errores de integración.
- No se ha modificado main ni desplegado; no se han usado credenciales ni escrito repos hijos.
