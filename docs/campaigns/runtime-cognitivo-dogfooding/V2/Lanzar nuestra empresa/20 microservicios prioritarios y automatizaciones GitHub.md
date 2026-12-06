# 20 microservicios prioritarios y automatizaciones GitHub

Fecha: 2026-12-06. Estado: mandato comercial y diseño de implementación; no acredita workflows creados ni servicios desplegados.
Complementa [Estrategia comercial](Estrategia%20comercial%20-%20Auditor%20e%20implementador%20IA.md) y [Crear auditorías personalizadas](Crear%20auditorías%20personalizadas.md).
Fuente de IDs: [catálogo referido por el fundador](https://chatgpt.com/c/6b107a09-b698-83ea-acdb-8e77798e456f). Conservar IDs; reconciliarlos con catálogo canónico antes de implementar.

## Mandato comercial

Empezar por recuperar ventas que la pyme ya pierde: formularios que no llegan, presupuestos sin seguimiento y citas a las que nadie se presenta. No depender de que AgntiaPro esté terminado. Cuatro filtros: dolor visible, impacto medible, entrega acotada y poca dependencia técnica. Orden orientado a pymes de servicios con demanda existente, no promesa de ROI.

## 1–5: vender primero

| Nº / ID | Oferta y entrega | Medición |
|---|---|---|
| 1 · 03.29.19 | Arreglar formularios que fallan. Si hay tráfico y solicitudes no llegan, comprobar recorrido móvil hasta bandeja con permiso. | Solicitudes válidas recibidas, no clics. |
| 2 · 14.13.22 | Recuperar presupuestos pendientes: tanda acotada, dos seguimientos aprobados y responsable; sin cambiar CRM. | Aceptaciones y margen de trabajos cerrados. |
| 3 · 06.14.20 | Reducir ausencias: recordatorios y cancelación/reprogramación en sistema existente. | Ausencias y huecos liberados con tiempo para rellenarlos. |
| 4 · 06.14.01 | Reservar desde WhatsApp: enlace a huecos reales, un servicio y calendario; no requiere envío por API. | Reservas completadas y minutos de gestión por cita. |
| 5 · 07.03.30 | Corregir ficha Google verificada: datos, horarios, categorías, servicios; mostrar errores antes de pedir acceso. | Clics de llamada, web e indicaciones; no equivalen a ventas. |

## 6–12: cuando exista señal

| Nº / ID | Oferta y entrega | Medición |
|---|---|---|
| 6 · 06.16.22 | Reactivar clientes autorizados: un segmento y oferta, comprobar legitimación y bajas; tener números no basta. | Citas o ventas reactivadas. |
| 7 · 14.27.26 | Avisar de nuevas consultas: conectar un canal a un responsable con aviso comprobado. | Tiempo hasta primera respuesta y consultas sin atender. |
| 8 · 03.19.06 | WhatsApp directo desde web: botón contextual en páginas de decisión, número correcto; no vender solo si no hay tráfico. | Conversaciones iniciadas, no pulsaciones. |
| 9 · 07.13.02 | Pedir reseñas con QR: enlace y paso al terminar servicio; sin incentivos ni selección de clientes satisfechos. | Reseñas auténticas nuevas. |
| 10 · 06.01.14 | Diez respuestas rápidas en WhatsApp Business; sin bot nuevo. | Minutos ahorrados por conversación. |
| 11 · 06.19.12 | Cobrar anticipos con enlace de pago para un servicio y regla de confirmación de cita; útil si bloquea tiempo/materiales. | Anticipos y cancelaciones tardías. |
| 12 · 03.02.03 | Página comercial: una página, servicio y acción; si existe tráfico, anuncios o ficha que lleva a portada genérica. | Consultas cualificadas, no visitas. |

## 13–20: complementos

| Nº / ID | Oferta y entrega | Medición |
|---|---|---|
| 13 · 03.05.01 | Arreglar contacto móvil: menú, botón o pantalla; prueba antes/después en dos tamaños, no rediseño completo. | Recorrido de contacto correcto. |
| 14 · 14.28.07 | Medir qué canal vende: etiquetar origen hasta presupuesto/venta y verificar formulario; si ya pagan captación. | Ventas y presupuestos por origen, con límites de atribución. |
| 15 · 14.07.24 | Ordenar oportunidades: tablero existente, estado, responsable y próxima acción; sin migración completa. | Oportunidades sin seguimiento. |
| 16 · 06.01.13 | Atención fuera de horario: mensaje de ausencia, plazo real y vía para reservar o dejar consulta. | Consultas atendidas al abrir. |
| 17 · 06.19.18 | Recordar cobros pendientes: facturas emitidas, importe, vencimiento y canal de pago. | Días hasta cobrar y tiempo administrativo; factura no es ingreso nuevo. |
| 18 · 03.25.30 | Acelerar página clave: cuello de botella medible y comparación en mismas condiciones. | Velocidad verificada; incremento de ventas es hipótesis. |
| 19 · 07.18.01 | Reservar desde Google Maps: añadir y probar enlace en ficha compatible si agenda funciona; extra de 4 o 5. | Reservas atribuibles cuando sea posible. |
| 20 · 14.13.08 | Presupuestos reutilizables: plantillas para tres trabajos frecuentes con alcance y opciones. | Tiempo desde consulta hasta presupuesto. |

## Comercialización

LAIA enlaza a una auditoría personalizada de tres hallazgos y recomienda un arreglo de precio cerrado, no una portada con veinte ofertas. Si el formulario falla, #1; si por fuera todo funciona, preguntar por presupuestos abiertos y huecos perdidos el mes anterior (#2 y #3). Separar observaciones de hipótesis y datos privados pendientes. Ejemplo no contractual: piloto de 360 EUR / 120 EUR de margen incremental por trabajo = tres trabajos adicionales para cubrir el precio; no vender si volumen o capacidad no lo hacen plausible. Fijar una sede, canal, flujo y prueba de entrega; excluir inicialmente chatbot a medida, web completa y reels genéricos por dificultad de aislar retorno y horas. Incluir costes recurrentes, tiempo y margen real cuando se calcule rentabilidad.

## Diseño GitHub-first (propuesta, no implementación)

Separar auditoría, preparación, ejecución autorizada y verificación. GitHub Actions es un vehículo inicial de desarrollo, pruebas y trabajos acotados, no un sustituto de runtime durable ni una base de datos de clientes. Un workflow reutilizable con workflow_dispatch, inputs service_id, tenant_ref, mode=observe/plan/test/apply; modo por defecto observe. Scripts versionados por ID, fixtures sintéticas, contratos JSON validados, adaptadores de proveedor, resultados y pruebas. apply deshabilitado hasta verificar autorización, aislamiento y aprobación; nunca autorizar por texto de LLM. No almacenar credenciales, contactos, facturas, tokens ni evidencia privada en Git; referencias opacas a almacenamiento autorizado, secretos de entorno y permisos mínimos. Separar repos/entornos por tenant según política. No activar cron ni comunicaciones reales por defecto. Los schedules de Actions requieren workflow en rama por defecto; no modificar main desde esta campaña. Eventos en tiempo real y recordatorios con SLA requieren webhook/cola o proveedor adecuado.

| ID | Automatización candidata (no certificada) |
|---|---|
| 03.29.19 | Crawler no intrusivo de formularios; detectar estructura, enlaces, errores observables; prueba de entrega solo en sandbox o con permiso. |
| 14.13.22 | Leer presupuestos autorizados, detectar abiertos, preparar borradores, aprobación humana y reconciliar respuesta. |
| 06.14.20 | Leer citas autorizadas, planificar recordatorios idempotentes, enlaces de cambio y registro de ausencias. |
| 06.14.01 | Verificar enlace y disponibilidad, simular reserva sin bloquear agenda real. |
| 07.03.30 | Auditar datos públicos, preparar diff; cambios solo con acceso verificado y aprobación. |
| 06.16.22 | Filtrar elegibilidad, supresión y segmentos; preparar oferta; enviar solo tras aprobación y comprobación de canal. |
| 14.27.26 | Probar evento de consulta y recepción del aviso; deduplicar y escalar fallos. |
| 03.19.06 | Detectar CTA ausente, validar destino y preparar parche reversible. |
| 07.13.02 | Generar QR a enlace oficial y verificar destino; solicitud neutral. |
| 06.01.14 | Generar borradores de respuestas desde FAQ aprobada; instalación manual si no existe API compatible. |
| 06.19.12 | Crear propuesta de enlace en sandbox, probar estado de pago; publicación con aprobación. |
| 03.02.03 | Generar landing en preview, probar CTA y conversión, publicar solo con permiso. |
| 03.05.01 | Playwright con dos viewports; capturas comparables y parche propuesto. |
| 14.28.07 | Validar etiquetas y eventos, reconciliar origen y venta con datos autorizados. |
| 14.07.24 | Detectar oportunidades sin responsable o próxima acción; proponer actualización. |
| 06.01.13 | Probar horario/zona y respuesta de ausencia; configurar mediante canal compatible o manualmente. |
| 06.19.18 | Detectar facturas vencidas autorizadas, excluir pagadas/disputadas, preparar recordatorio y reconciliar. |
| 03.25.30 | Medir rendimiento comparable, identificar cuello de botella y probar parche. |
| 07.18.01 | Validar enlace de agenda y compatibilidad ficha; publicar con aprobación. |
| 14.13.08 | Generar tres plantillas aprobables con alcance, variables y validación. |

## Gates y evidencia

Cada ejecución: run_id, tenant_ref, service_id, versión, timestamps, modo, autorización, hallazgos, hipótesis, estado, costes, receipts o referencias a evidencia, KPI baseline y posterior, límites y errores. Estados planned/blocked/tested/approved/applied/verified/failed; no confundir workflow verde con resultado comercial. Fail-closed si faltan permisos, legitimación o datos. Idempotencia por operación y tenant, exclusión de duplicados, reintentos limitados, reconciliación de efectos ambiguos, rollback cuando sea posible. Logs redactados. No sondear vulnerabilidades ni enviar formularios ficticios a terceros. Evitar scraping contrario a permisos/términos. No mensajería masiva no autorizada. Pruebas unitarias, fixtures, integración sandbox, aceptación humana y medición posterior. Slow propone → Kernel valida → Runtime ejecuta → Fast comunica al integrar en AgntiaPro; ningún workflow podrá eludir ese gobierno. Prioridad de implementación propuesta: 1, 2, 3, 4 y 5; primero observación y dry-run.

## Referencias aportadas

- [Google Calendar](https://support.google.com/calendar/answer/11608416)
- [Google Business Profile métricas](https://support.google.com/business/answer/9918094)
- [AEPD publicidad](https://www.aepd.es/en/activities/spam)
- [Google reseñas](https://support.google.com/business/answer/16816815)
- [WhatsApp respuestas rápidas](https://faq.whatsapp.com/1791149784551042/)
- [Stripe Payment Links](https://stripe.com/payments/payment-links)
- [Google Analytics](https://support.google.com/analytics/answer/9267735?hl=es)
- [WhatsApp ausencia](https://faq.whatsapp.com/2565868990219715/)
- [Google enlaces de reserva](https://support.google.com/business/answer/6218037)

Referencias conservadas del texto del fundador, no revalidadas en esta edición. Compatibilidad, permisos y términos vigentes a verificar antes de construir.
