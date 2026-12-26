# AG09 — Entrega final provisional
Rama campaign/transversal-v3/ag09.
## Evidencias
- c91da030: SqlDeliveryInbox, esquema, render, adaptador.
- ea6054e7: pruebas de contrato y render.
- 0b9a9d71: pruebas Store, aislamiento, lotes.
- 10489fb6: riesgos MT3.
## Estado
Implementación escrita, no certificada. NOT_RUN: typecheck, propiedad, contrato, pruebas unitarias e integración Store. Excepción de ejecución autorizada por founder. TODO: Postgres restringido, recuperación tras reinicio real, pruebas de revocación, caída de bus, SSE, ACK y E09. No hay PASS atribuido a pruebas no ejecutadas.
## Límites
- El puerto no tiene cursor: lotes con ACK, no paginación sin lectura.
- El adaptador solo prepara avisos, no está montado.
- No hay Web Push nativo demostrado con app cerrada.
- La emisión postcommit puede fallar sin reemisión automática; polling durable necesario.
- WIRING.md describe integración pendiente; cableado.patch parcial y no validado.
- No se ha modificado ningún archivo compartido.
## Decisión de convergencia
Integrar como código provisional, revisar y ejecutar controles antes de activar. No desplegar ni certificar E09 aún.
