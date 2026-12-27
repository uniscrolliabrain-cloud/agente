# Pedro — contratos compartidos y handoff UX

Diseño inicial, no implementación. Base técnica 8243716370a6adecf5f785b7cc504035a37f0d28. Reutilizar kernel, runtime, registro, Files, PG y workers; una empresa agntia, sin nuevo motor ni aprovisionamiento SaaS. Los nombres de verticales son familias candidatas, no IDs ejecutables certificados.

## Circuitos
1. Demostración privada: oportunidad referenciada → diagnóstico público autorizado → selección de patrón → datos sintéticos → prueba → artefacto con limitaciones → Marcos. Nunca modificar sistema ajeno ni simular resultados reales.
2. Encargo: aceptación explícita + anticipo confirmado por Antonio + autorización de intervención + alcance versionado → plan-implementacion-piloto (nativo, genera plan, no ejecuta intervención) → accesos delegados → baseline y reversión → ejecución por capacidad nativa validada → pruebas → paquete de entrega → aceptación cliente → Antonio gestiona saldo. No confundir prueba técnica, aceptación ni impacto económico. Sin anticipo, demos internas.
3. Fallo: registrar paso y recibo, aislar elemento, reconciliar efecto incierto, reintentar solo seguro, revertir únicamente con autorización y contrato; seguir otros trabajos.
4. Patrimonio: extraer patrón genérico de experiencia acreditada, retirar datos privados, conservar procedencia y versión, Juan revisa; fundador decide publicación y automatización. No convertir una demo en SOP activo.

## Cinco servicios iniciales: pruebas mínimas propuestas
- 03.29.19 formulario: envío de prueba autorizado a destino controlado, recepción, error visible, repetición y reversión; no enviar a terceros de prueba sin permiso.
- 14.13.22 presupuestos: selección por fecha y estado determinista, respuesta excluye seguimiento, oposición, duplicado, respuesta concurrente antes de envío, recibo incierto reconciliado.
- 06.14.20 recordatorios: cita vigente, zona Canarias cuando corresponda, cancelación y reprogramación invalidan recordatorio anterior, deduplicación y permiso de canal.
- 06.14.01 reserva: disponibilidad real, exclusión concurrente, confirmación/cancelación/reprogramación, no confirmar sin recibo. Capacidad de reserva atómica pendiente de verificar.
- 07.03.30 ficha Google: evidencia inicial, autorización del propietario, propuesta de cambio, confirmación del proveedor, distinguir enviado de publicado; no inventar reseñas.

## Patrimonio técnico
WebStudio para inspección y demos; Ventas y Clientes para contexto; IAMotion, Video, Branding para activos; Ciberseguridad solo dentro de alcance autorizado, sin sondeo intrusivo; Marketing y Redes para colaboración. Skills Python audit-web, propuesta, gmb-post-prepare, whatsapp-reply-prepare son fuentes candidatas, no prueba de ejecución local. Computer y worker requieren comprobar disponibilidad; si no existen, mantener trabajo privado compatible, no fingir ejecución. Gmail, Calendar, WhatsApp, Composio y Resend requieren conexiones y contratos verificados. Files conserva originales y derivados; no asumir extracción de archivos ni snapshots completos ya implementados.

## Datos y UX
Agenda 8 ventanas, múltiples ejecuciones por ventana; vista producción con oportunidades/demos/encargos, alcance, permisos, baseline, cambios, pruebas por caso, incidencias, entrega, aceptación, evidencia y próxima acción. Progreso por unidades reales, no porcentaje inventado. Estados conceptuales a mapear a contratos existentes: exploración, demo, plan, bloqueado, autorizado, ejecución, prueba, listo para revisión, entregado, aceptado, incierto. No estado paralelo en frontend. Handoff a Marcos: viabilidad y material; Antonio: costes y aceptación acreditada; Juan: originales, instrucciones y aprendizajes; Ana/Carla: activos autorizados; LAIA: capacidad y dependencias. Lecturas tipadas read-only; efectos por kernel/runtime. Medir latencia y throughput, no imponer espera de 50 minutos.

## Implementación posterior
Verificar IDs, contratos y puertos reales, entradas/salidas, pruebas PG y recuperación, concurrencia, idempotencia, autorización, regresiones por servicio y proyección UX. Tests NOT_RUN. No cambios de código, datos, producción ni permisos.
