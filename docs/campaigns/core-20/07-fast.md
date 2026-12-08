# Aspecto 07 — Fast, conversación y experiencia LAIA
Base core-06 @ 438cfbdeeffd0ee82b77a3b53b1c8d902f77ad69. Rama campaign/core-07-fast. Base 06 aún no certificada.
Fuente: audit/product-completion-20:docs/audit-product-completion-20/07.md.
Estado: implementación parcial, no fusionar.

| PS | Hallazgo verificado estáticamente | Cambio | Commit |
|---|---|---|---|
| 01 | F28/F29: parser ignoraba errores y EOF sin terminal | lector SSE con UTF-8 incremental, correlación terminal, propagación de errores | 7b9401db |
| 02 | F18: prompt serializaba contenido estructurado que proveedor descartaba | rechazo antes de admisión, mismo filtro textual para despacho y registro | 57000461 |
| 03 | F29: error con texto parcial y respuesta vacía se consolidaban | no persistir respuesta fallida/vacía; limpiar buffer y tools al finalizar | f8a76a2a |
| 04 | F34/F35: panel no mostraba error ni propagaba sendDisabled | alerta accesible y bloqueo de envío mientras carga hilo; conservar borrador en ese caso | 5043da11, 06100093 |

## Pruebas y límites
tests/core-07/chat-sse.test.ts (2 casos agrupados), fast-envelope.test.ts (1). No ejecutadas. El primer test importa una función nueva: en base no compila; para demostrar rojo conductual, probar streamChat con fetch y sesión simulados o extraer lector antiguo con misma firma en sandbox. PS02 test previo f8a5d9b7. PS03/04 sin test de hook/browser todavía; no declarar verificación rojo/verde. Commits separados por archivo. No typecheck ni suite ejecutados.

## Handoff
Ejecutar npx tsx --import ./tests/setup.ts --test --test-timeout=120000 --test-force-exit tests/core-07/*.test.ts y tests/core-06/*.test.ts. Typecheck npx tsc --noEmit -p .; build web; suite completa según README.
Verificar consumidores streamChat, AGUI remoto y legacy: terminal debe incluir threadId/runId; demo usa su ruta separada. Probar SSE real con encoder instalado, error después de delta, EOF, CRLF, UTF-8, cancelación, cambio de sesión y callback que falla. El lector no implementa reconexión ni valida toda la máquina de estados AGUI. Confirmar que no rompe flujos legacy con terminal diferente; adaptar contrato sin aceptar EOF como éxito. Añadir límite de buffer si procede.
Browser: cargar hilo lentamente, escribir y pulsar Enter o enviar, adjunto listo, error tras deltas, respuesta vacía, cancelación; borrador no se pierde mientras sendDisabled. PS04 no resuelve carrera de doble envío ni contrato accepted/rejected; no cambia diseño general. Validar alerta con CSS y mensajes seguros. No activar producción sintética.
Regresiones cognition-v2-runtime, voice, faults, durability, HTTP y tests web localizados por símbolos. No cambiar expectativas sin justificar.

## Residuales
F03 readiness Fast, F02 matriz backend; F07 ownership hilo; F08/F10 selección profesional autorizada; F11/F12/F16 historial canónico y ventana; F14/F26/F27/F30/F31 recuperación durable, CAS y cancelación; F19 retención; F22/F23 revocación y backpressure; F25 entrega; F32/F33 borrado y cambio sesión; F35 contrato de admisión completo; F36/F37 adjuntos/SOP; F38–F45 puente operativo, recibos, representación y dossier; F46 voz. F05 demo es protección deliberada. Preservar Fast sin tools y no ampliar tenants. Dependencias 01–06, 08–14, 16–20.
La campaña no completa LAIA empresarial: falta puente de intención a propuesta/admisión, proyección factual y continuidad canónica. No confundir correcciones de transporte con inteligencia empresarial. Sin despliegues ni efectos externos.
