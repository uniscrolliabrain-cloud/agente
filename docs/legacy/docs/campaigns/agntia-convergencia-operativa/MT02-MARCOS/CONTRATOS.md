# Contratos compartidos — Marcos

Diseño, no nuevos contratos instalados. Base técnica 8243716370a6adecf5f785b7cc504035a37f0d28. Fuente empresarial fc55e715d0f11f070132b95a6c4eba41114456f4. Una empresa agntia, PG local; preservar autoridad, atomicidad y recuperación; retirar aprovisionamiento SaaS innecesario durante implementación, no ahora.

## Composición
- Nativos en clientes/agntia/sops.ts: investigar-leads (ruta tipada worker), auditar-web-lead, primer-contacto, verificar-base-contacto, agendar-discovery-call, preparar-propuesta-piloto, follow-up-3-dias, revisar-pipeline, plan-implementacion-piloto. Reutilizar, no clonar. Los filtros temporales, cálculos, deduplicación y transiciones deben ser deterministas; LLM redacta o propone. Los actuales borradores no prueban envío. Corregir zona Canarias al implementar agenda.
- Capacidades candidatas de paquetes Clientes, Ventas, WebStudio y fuentes territoriales; existencia de instalador no prueba instalación OPPO. Gmail, WhatsApp, Calendar, Drive, Resend y Composio: lectura autorizada tipada y efectos separados. No asumir disponibilidad. Files preserva originales y referencias; RAG descriptivo, no autoridad.
- Dependencias pendientes: búsqueda territorial conectada, lectura operativa por agente, deduplicación estable, CRM transaccional, disponibilidad y reserva, verificación de canal, aprobación/envío/recibo, aceptación explícita, anticipo y saldo acreditados, proyección UX. No crear motores nuevos. Verificar contratos reales antes de implementar.

## Ejecución y datos
Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. Identidad y permisos confiables. Selección de candidatos con snapshot/revisión; fan-out limitado por recursos y proveedor, checkpoints por elemento, reintentos solo seguros, idempotencia por operación y revisión, efectos inciertos reconciliados. No detener lotes independientes por un fallo individual. No cuotas comerciales artificiales. Objetivo de referencia del fundador: investigar 50 empresas, cualificar 15 y preparar 10 propuestas en hasta 7 minutos cuando las fuentes y capacidad lo permitan; medir, no declarar logrado.

## UX para Claude
Agenda de 8 ventanas por día; cada sprint admite múltiples ejecuciones y trabajo simultáneo. Mostrar objetivo, actividad, subtareas, progreso basado en elementos reales, bloqueos, resultados, enlaces a evidencia, aprobaciones y continuidad. No fabricar porcentajes ni cifras. Proyectar desde registros y recibos existentes, no estado paralelo de frontend. Estados conceptuales (adaptar al contrato nativo): planificado, en curso, bloqueado, pendiente aprobación, terminado, fallido, incierto. CRM: descubierto, cualificado, diagnóstico, contacto autorizado, propuesta, aceptación, anticipo confirmado, entrega, aceptación de entrega, saldo confirmado; no forzar secuencia si el contrato real admite otras rutas. Separar previsión, factura y caja. Acciones de usuario mediante rutas existentes. La historia profesional se reconstruye de hechos y fuentes, no de objetivos narrativos.

## Validación posterior
Pruebas de lectura autorizada, entradas ausentes, concurrencia, replay, duplicados, fallos parciales, aprobación, recibos, permisos de contacto, recuperación PG y proyección real. Tests NOT_RUN: entrega documental. No envío, despliegue, activación ni cambios de datos.
