# Campaña de integración

Diseño original. Lo que de verdad se hizo está en el [README](README.md#cómo-ha-quedado-29-12-2026). Cada gate se une por separado y necesita su propio «sí» de Alfonso, porque **unir a `main` publica en producción**.

Los números 2 a 12 son los de Muse y Freebuff, para seguir el rastro. INT-0 y INT-1 son nuevos.

## Orden

```mermaid
flowchart LR
  I0[INT-0 Congelar] --> A[INT-1A Repaso]
  I0 --> B[INT-1B Aislamiento]
  I0 --> C[INT-2 Identidad y bus]
  C --> D[INT-3 Causa]
  C --> E[INT-7A Inventario del bus]
  B --> F[INT-4 Procedimientos]
  D --> F
  A --> G[INT-5 Recibos]
  D --> G
  G --> H[INT-7B Avisos duraderos]
  E --> H
  H --> I[INT-6 Memoria]
  F --> J[INT-8 Prueba dura]
  I --> J
  J --> K[INT-9 y INT-12, lo mínimo]
  K --> L[INT-10, INT-11, INT-T, si hacen falta]
```

| Gate | Tamaño | ¿Imprescindible? |
|---|---|---|
| INT-0, 1A, 1B, 2, 3, 4, 5, 6, 7A, 7B, 8 | Pequeño o medio cada uno | Sí |
| INT-9 mínimo, INT-12 mínimo | Medio | Sí, antes de contar con otra empresa |
| INT-10 | Por canal | Solo con un canal real decidido |
| INT-11 | Depende | Solo antes de cobrar o de datos sensibles nuevos |
| INT-T | Piloto pequeño; completo, grande | Solo con clientes en otro idioma |

INT-1A, INT-1B e INT-2 pueden avanzar a la vez en ramas distintas. INT-1B e INT-4 tocan `authority/adapters.ts`: nunca a la vez.

**Reglas comunes.** Rama nueva desde `main` del día. De Freebuff se traen los trozos del gate, citando su commit. Campos nuevos, siempre opcionales. Ninguna migración que borre o reescriba. Volver atrás es revertir la unión del gate. Las pruebas citadas como T-… están en el [plan de pruebas](PLAN-DE-PRUEBAS.md).

---

## INT-0 · Congelar y reproducir

- **Objetivo.** Que quien ejecute parta de lo mismo que esta auditoría.
- **Estado demostrado.** Commits fijados y pruebas de Freebuff repetidas (HECHO).
- **Archivos.** Ninguno de producto.
- **Dependencias.** El «sí» a la campaña.
- **Cambios.** Anotar los commits del día, repetir las pruebas de partida y pasar las sondas a pruebas que fallen por el motivo correcto. Averiguar la causa de H19, sin cambiar la prueba para que pase.
- **Compatibilidad y datos.** No se toca nada.
- **Pruebas.** T-0.
- **Aceptación.** Mismos resultados; si `main` ha cambiado, la diferencia está explicada.
- **Riesgo y vuelta atrás.** Trabajar sobre una base vieja. Sin nada que revertir.
- **Evidencia.** Salida de las pruebas con su commit.

## INT-1A · Que un «sí» no se pierda

- **Avance, 29-12-2026.** Hecho en la rama `integracion/int-1a-aprobacion-viva`, **sin unir ni publicar**. Más pequeño que lo previsto: si la tarea vive, el permiso se respeta; si no, queda incierto como antes. Decir «no se hizo» en vez de «incierto» cuando una tarea falla sin salir pasa a INT-5, que es quien lo sabe. Con la tarea viva protegida, el cierre a `succeeded` ya no choca con el repaso y no se ha tocado.
- **Objetivo.** El repaso automático no toca operaciones vivas (H01).
- **Estado demostrado.** Reproducido en `main` y en Freebuff (HECHO).
- **Archivos y símbolos.** `apps/server/src/db.ts`: `recoverInterruptedActions`. `engine/authority/gate.ts`: paso a `executing`. `engine/authority/operations.ts`: cierre a `succeeded`. `actions.ts`: `reconcileDispatchIntents`.
- **Dependencias.** INT-0.
- **Cambios.** El repaso se salta la acción que es revisión de una operación (`operationDecisionId`) y deja su suerte a su tarea: en cola, en marcha o en pausa, se respeta; fallida o cancelada, se cierra con ese resultado; con reserva incierta, `outcome_unknown`. Si la tarea no existe, incierta como hoy. El cierre comprueba si el cambio se aplicó y, si no, lo deja anotado.
- **Compatibilidad.** Las acciones de correo, calendario y Drive siguen igual, con su `action-dispatch`.
- **Datos y capacidades.** Lo ya marcado como incierto no se cambia solo: se lista para que lo mire una persona.
- **Pruebas.** T-1A.
- **Aceptación.** Con el repaso en cualquier punto, la operación sale una vez. Una acción realmente colgada sigue acabando incierta.
- **Riesgo y vuelta atrás.** Dejar algo colgado para siempre; lo cubre la prueba con tarea inexistente. Revertir la unión.
- **Evidencia.** La sonda de barrido, antes y después.

## INT-1B · Empresa explícita en la puerta

- **Objetivo.** Pedir algo de una empresa con el ámbito de otra se para siempre (H02).
- **Estado demostrado.** Fuga interna reproducida en los dos; el catálogo, solo en Freebuff. RLS no lo tapa (HECHO).
- **Archivos y símbolos.** `engine/authority/adapters.ts`: `createGatePorts` con `slowTargets`, `resolveTarget`, `rules`, `trigger`, `executorRole` y los accesos a decisiones. `tenant-scope.ts`: `currentTenantScope`.
- **Dependencias.** INT-0.
- **Cambios.** Una comprobación única al entrar en cada puerto. Comprobar `tenantId` en reglas y disparadores leídos. Un error de lectura sube, no se vuelve lista vacía.
- **Compatibilidad.** Antes de activarla, buscar llamadas sin ámbito y dárselo donde nacen. No añadir un repuesto.
- **Datos y capacidades.** Ninguna escritura.
- **Pruebas.** T-1B, también con RLS y en los tres modos de capacidades.
- **Aceptación.** Todos los cruces dan `TENANT_SCOPE_MISMATCH`; el camino normal no cambia; cada empresa sigue ejecutando lo suyo con el mismo identificador.
- **Riesgo y vuelta atrás.** Cortar una tarea de fondo sin ámbito: por eso va primero el inventario. Revertir la unión.
- **Evidencia.** Tabla de cruces, antes y después.

## INT-2 · Identidad y bus sin adivinar

- **Objetivo.** Nadie se inventa una empresa, y ningún aviso se pierde en silencio (H09, H18).
- **Estado demostrado.** El bus estricto de Freebuff no guarda avisos de fondo sin ámbito (HECHO). 43 emisores en 21 archivos (HECHO el recuento).
- **Archivos y símbolos.** De Freebuff: `kernel/graph/views.ts`, `media-routes.ts`, `engine/routes.ts`, `engine/events/bus.ts`. Repuestos restantes en `engine/service.ts`, `actions.ts`, `engine/conversation.ts`, `notification-prefs.ts`, `engine/audit-trail/service.ts`, `engine/model.ts`.
- **Dependencias.** INT-0.
- **Cambios.** Por este orden: (1) tomar los tres archivos sanos; (2) clasificar los 43 emisores: con ámbito, con empresa explícita, de la instalación o desconocido; (3) dar empresa a los que la saben; (4) bandeja de avisos sin empresa; (5) solo entonces, bus estricto; (6) repuestos, uno a uno.
- **Compatibilidad.** `system` y la demostración siguen. En modo no estricto nada cambia.
- **Datos y capacidades.** Los eventos antiguos no se reasignan: se marcan como desconocidos al leer.
- **Pruebas.** T-2.
- **Aceptación.** Ningún emisor sin clasificar. Un aviso sin empresa aparece en la bandeja y no en una empresa.
- **Riesgo y vuelta atrás.** Perder avisos de fondo. El paso 5 va en una unión propia, para poder revertirlo solo.
- **Evidencia.** Tabla de emisores y prueba por clase.

## INT-3 · Quién lo pidió y por qué

- **Objetivo.** De una acción se llega a la conversación, a quien la aprobó y a quien la ejecutó.
- **Estado demostrado.** Freebuff guarda causa y `approvedBy`. Rompe propuestas ya en marcha (H07, HECHO).
- **Archivos y símbolos.** `packages/domain/src/operation-proposal.ts`: `operationCauseSchema`. `authority/slow-proposals.ts`: `proposeFromSlow`, `matchesSlowDraft`. `authority/gate.ts`: `DecisionRecord`. Zona: `elia.ts`, `gift.ts`, `mail/service.ts`, `modelos-chat.ts`.
- **Dependencias.** INT-2.
- **Cambios.** La causa se guarda pero **no entra en la comparación de repetidos**; se compara aparte. Si antes no había causa y ahora sí, es la misma propuesta. Si hay dos causas distintas, conflicto. Si la causa falta, se dice «sin dato»; no se rellena suponiendo.
- **Compatibilidad.** Campo opcional. En Elia solo cambia la hora que usa.
- **Datos y capacidades.** Decisiones antiguas intactas.
- **Pruebas.** T-3.
- **Aceptación.** La cadena se puede seguir en los dos sentidos. Una causa de otra conversación o de otra empresa se rechaza.
- **Riesgo y vuelta atrás.** Que quitar la causa de la comparación esconda un cambio real: lo cubre la prueba de dos causas. Revertir la unión; los campos sobrantes se ignoran.
- **Evidencia.** La sonda 10 en verde y una cadena completa de ejemplo.

## INT-7A · Inventario del bus

- **Objetivo.** Saber de cada consumidor si puede perderse algo (H14).
- **Estado demostrado.** Cuatro proyectores duraderos, dos recuperables y el resto en vivo (OBSERVADO).
- **Archivos y símbolos.** Lectura de `engine/events/bus.ts`, `engine/events/consumers/*`, `engine/cognition/v2/runtime.ts`, `workers.ts`, `engine/reactions/engine.ts`.
- **Dependencias.** INT-2.
- **Cambios.** Ninguno de producto. Una tabla: consumidor, dueño, clase, posición, repetición segura, qué pasa si cae. Se comprueba con una prueba que falla si aparece uno sin clasificar.
- **Compatibilidad y datos.** No se toca nada.
- **Pruebas.** T-7A.
- **Aceptación.** 100 % clasificados. Los que cambien de clase tienen motivo.
- **Riesgo y vuelta atrás.** Pasar por alto uno suscrito de forma indirecta; por eso la prueba cuenta suscripciones reales.
- **Evidencia.** La tabla y su prueba.

## INT-4 · Procedimientos para Slow

- **Objetivo.** Slow propone un procedimiento publicado, vigente y de su empresa. Una persona lo aprueba.
- **Estado demostrado.** El catálogo de Freebuff funciona en su prueba. Fallan cargador, tope e historia (H04, H05, H06, HECHO). Apagado en producción (H13, OBSERVADO).
- **Archivos y símbolos.** `authority/adapters.ts`, `authority/gate.ts`: `slowCatalog`. `cognition/v2/slow.ts`: `splitSlowCatalog`. `cognition/v2/provider.ts`. `response-edit-admission.ts`. `app.ts`. `scripts/cargar-procedimientos.ts`. `packages/domain/src/kernel-contracts.ts`: solo la envoltura nueva.
- **Dependencias.** INT-1B e INT-3.
- **Cambios.**
  1. Envoltura con empresa, estado, versión y huella. `procedureSchema` queda igual.
  2. Las versiones no se pisan. Publicar y retirar son actos separados, con autor.
  3. `version` y `name` se enseñan sin entrar en la huella (H08).
  4. Cupo separado para procedimientos y aviso cuando algo se quede fuera.
  5. Un único lector del paquete, compartido por servicio y cargador. En modo `legacy`, el cargador usa el catálogo que use el servicio.
  6. El cargador enseña lo que haría y no escribe sin confirmación.
- **Compatibilidad.** Lo antiguo se ejecuta como hoy. Los SOP v1 siguen vetados para Slow y disponibles donde ya lo estaban.
- **Datos y capacidades.** Ninguna carga en producción. No se borra ningún procedimiento.
- **Pruebas.** T-4.
- **Aceptación.** Borrador, retirado, de otra empresa, con capacidad ausente o con huella cambiada: ninguno se propone ni se ejecuta. Con 100 capacidades el procedimiento sigue saliendo. Todo lo de Slow espera a una persona.
- **Riesgo y vuelta atrás.** Que el puntero de vigente quede mal: se escribe junto con la versión, en la misma operación. Revertir la unión; la envoltura sobrante no estorba.
- **Evidencia.** Recorrido completo con un procedimiento interno, sin gasto.

> Encender Slow es otra decisión y no forma parte de este gate.

## INT-5 · Un solo recibo de lo que pasó

- **Objetivo.** «¿Se hizo?» tiene una única respuesta, y viene de una prueba (H10, H11, H12, H17).
- **Estado demostrado.** Dos contratos con el mismo nombre; el nuevo nadie lo lee y confirma de más (HECHO y OBSERVADO).
- **Archivos y símbolos.** `engine/execution/outcome.ts`, `engine/execution/capability-runner.ts`, `engine/cognition/v2/business-receipts.ts`: `businessEffectState`. `authority/operations.ts`. `authority/adapters.ts`: `audit`. `packages/domain/src/execution-context.ts`. Pantalla: la vía de `ApprovalModal`.
- **Dependencias.** INT-1A e INT-3.
- **Cambios.**
  1. Tomar el recibo de aceptación y añadir `receiptId` y la causa al evento de decisión.
  2. Una función de lectura, `operationEffectView`, que reúne reserva y evidencia. No guarda otra verdad.
  3. No usar el nombre `effectReceipt` para otra forma. No traer `effect-receipt.ts`; sus casos útiles pasan a pruebas de la función.
  4. Aceptado no es confirmado. Pruebas que se contradicen: incierto. Interno y externo, separados.
  5. Los fallos y las dudas también se ven, porque salen de la reserva.
  6. Una operación incierta se puede cerrar con la vía de reconciliación que ya existe. **Cualquier cambio visible va con capturas y su «sí».**
- **Compatibilidad.** `ActionProposal.effectReceipt` no se toca. Las tareas antiguas se muestran «sin confirmar».
- **Datos y capacidades.** Las reservas no cambian de forma.
- **Pruebas.** T-5.
- **Aceptación.** Los tres casos de la sonda 13 no dan `confirmed`. Ningún resultado tiene dos estados. Nada incierto se repite solo.
- **Riesgo y vuelta atrás.** Contar como incierto algo que antes salía «hecho»: es la verdad, pero hay que explicarlo en pantalla. Revertir la unión.
- **Evidencia.** Tabla estado a estado, con prueba.

## INT-7B · Avisos que no se pierden

- **Objetivo.** Lo clasificado como duradero lo es, y su retraso se ve (H15).
- **Estado demostrado.** `DurableProjector` tiene posición, relevo, bandeja y detección de huecos, probados en PostgreSQL (HECHO).
- **Archivos y símbolos.** `engine/cognition/v2/projector.ts`, `workers.ts`, `estado.ts`, y solo los consumidores que INT-7A señale.
- **Dependencias.** INT-7A e INT-5.
- **Cambios.** Reusar `DurableProjector` o `recoverListener`; no crear otro. Enseñar retraso y apartados en el estado que ya existe. Escribir cómo se reintenta uno apartado, sin saltarlo solo.
- **Compatibilidad.** Empresas sin cognición siguen como hoy.
- **Datos y capacidades.** Ningún evento se borra ni se vuelve a emitir hacia fuera.
- **Pruebas.** T-7B, en PostgreSQL.
- **Aceptación.** Cortar antes, durante y después de confirmar: no falta nada y repetir no duplica. Repasar nunca manda un correo.
- **Riesgo y vuelta atrás.** Un consumidor lento frena a otros: colas separadas por consumidor. Revertir la unión.
- **Evidencia.** Prueba de corte y medida del retraso.

## INT-6 · Que lo recuerden bien

- **Objetivo.** Fast sabe lo que se hizo y con qué certeza (H16).
- **Estado demostrado.** `ReceiptMemoryProjector` ya crea recuerdos de acciones y tareas. Decidir no crea ninguno (OBSERVADO).
- **Archivos y símbolos.** `engine/cognition/v2/receipt-kinds.ts`: `receiptMemoryKinds`, `toldAs`. `memory.ts`. `lo-hizo.ts`.
- **Dependencias.** INT-7B.
- **Cambios.** Un mapa de cada memoria: quién escribe, dónde, quién lee, alcance y revocación. La frase del recuerdo usa el estado de INT-5. «Se aprobó» y «se hizo» son recuerdos distintos. Si la memoria falla, se dice.
- **Compatibilidad.** No se unen memorias. Elia, Agntia Code y Gonzo siguen aparte.
- **Datos y capacidades.** Los recuerdos antiguos no se reescriben. «Borrar y olvidar» sigue cortando también lo derivado.
- **Pruebas.** T-6.
- **Aceptación.** Un correo aceptado nunca se cuenta como entregado. Lo olvidado no vuelve al repasar eventos.
- **Riesgo y vuelta atrás.** Frases más prudentes que antes. Revertir la unión.
- **Evidencia.** Las mismas preguntas, antes y después, con un modelo simulado.

## INT-8 · Prueba dura del circuito entero

- **Objetivo.** Demostrar que todo aguanta junto.
- **Estado demostrado.** Hay pruebas sueltas, y una mata un proceso con una tarea. Once con nombre de punta a punta están vacías (H20, HECHO).
- **Archivos.** Solo pruebas, y arreglos pequeños devueltos a su gate.
- **Dependencias.** Todos los anteriores.
- **Cambios.** Las doce situaciones de T-8 sobre PostgreSQL y con proveedor de mentira.
- **Compatibilidad y datos.** Base desechable. Nunca la de producción.
- **Pruebas.** T-8.
- **Aceptación.** Las doce pasan dos veces seguidas. Una tercera persona o agente las repite.
- **Riesgo y vuelta atrás.** Pruebas inestables: se corrige la causa, no se añade espera ni se desactivan.
- **Evidencia.** Salida completa con commit y versión de PostgreSQL.

## INT-9 · Empresa de verdad

- **Objetivo.** Que entrar, cambiar de papel y marcharse sean seguros.
- **Estado demostrado.** Sesiones, roles, altas y bajas existen. RLS pasa sus pruebas y está apagado (HECHO y OBSERVADO).
- **Imprescindible.** Baja que corta sesión, enlaces y tareas pendientes. Copia y restauración de una sola empresa. Lista de claves y cómo cambiarlas. Mapa de quién puede publicar procedimientos.
- **Condicionado.** RLS en producción y convivencia con cognición: solo si va a haber varias empresas en la misma instalación. Segundo factor: decisión de Alfonso.
- **Archivos y símbolos.** `auth.ts`, `engine/tenant.ts`, `tenant-principal.ts`, `db-rls.ts`, `backup-tenant.ts`, y los dos cierres `COGNITION_V2_SHARED_RLS_NOT_CERTIFIED`.
- **Dependencias.** INT-8.
- **Cambios.** Probar primero; corregir solo lo que falle. El cierre de RLS no se quita sin su prueba.
- **Compatibilidad y datos.** La forma de entrar no cambia. No se rotan claves en el gate.
- **Pruebas.** T-9.
- **Aceptación.** Una persona dada de baja no lee, no aprueba y no deja nada ejecutándose.
- **Riesgo y vuelta atrás.** Dejar fuera a Alfonso: siempre con una vía de entrada probada. Revertir la unión.
- **Evidencia.** Recorrido alta, cambio y baja; restauración en base vacía.

## INT-12 · Operación y escala

- **Objetivo.** Que un problema se vea antes de que lo cuente un cliente.
- **Estado demostrado.** Copia diaria, tope de uso y censo de efectos existen (OBSERVADO).
- **Imprescindible.** Restaurar una copia de verdad en una base aparte. Copia fuera del servidor. Ver lo incierto y lo apartado. Parada ordenada, sin cortar efectos.
- **Condicionado.** Reserva de gasto por adelantado, más máquinas, y aprobar solo por nivel de riesgo. Esto último, nunca antes de INT-5 e INT-7B y con un «sí» expreso.
- **Archivos y símbolos.** `backup-postgres.ts`, `backup-restore.ts`, `engine/observation/*`, `engine/observation/provider-usage.ts`: `topeDelDia`; `workers.ts`.
- **Dependencias.** INT-8. La copia fuera espera el permiso de Google de Alfonso.
- **Cambios.** Usar el censo y los avisos existentes. Nada de otro panel.
- **Compatibilidad y datos.** La copia solo se lee; se restaura en un sitio vacío.
- **Pruebas.** T-12.
- **Aceptación.** Restauración cronometrada y con recuento igual. Una parada no deja un efecto sin estado.
- **Riesgo y vuelta atrás.** Restaurar encima de lo vivo: el destino se comprueba antes. Revertir la unión.
- **Evidencia.** Tiempo, recuento y pasos escritos.

## INT-10 · Canales reales — condicionado

- **Se abre si** Alfonso elige un canal y una cuenta para probar.
- **Objetivo.** «Enviado», «entregado» y «rebotado» salen del proveedor.
- **Estado demostrado.** El correo ya recibe esos avisos; WhatsApp los omite (OBSERVADO).
- **Archivos.** `resend-delivery.ts`, `engine/whatsapp-inbound.ts`, `engine/whatsapp-outbound.ts`.
- **Dependencias.** INT-5, INT-7B e INT-9.
- **Cambios.** Un canal cada vez. Los avisos de entrega actualizan la misma evidencia, aunque lleguen repetidos o desordenados.
- **Compatibilidad y datos.** Los mensajes entrantes siguen igual. Nada sale sin aprobarlo.
- **Pruebas.** T-10, con proveedor simulado. Un solo envío real, si Alfonso lo autoriza.
- **Aceptación.** Aviso falso rechazado, repetido sin efecto y desordenado sin retroceso.
- **Riesgo y vuelta atrás.** Coste y mensajes no queridos: canal apagado de fábrica.
- **Evidencia.** El recorrido y, si se autoriza, un identificador real.

## INT-11 · Dinero y legal — condicionado

- **Se abre si** se va a cobrar o a tratar datos sensibles nuevos.
- **Objetivo.** Ningún cobro duplicado; permisos y borrados demostrables.
- **Estado demostrado.** Avisos de Stripe firmados; «borrar y olvidar» y anonimizador existen (OBSERVADO).
- **Archivos.** `billing-routes.ts`, `olvido.ts`, `backup-tenant.ts`.
- **Dependencias.** INT-9 y revisión de un profesional.
- **Cambios.** Cobro ligado a la misma reserva y al mismo recibo. Plazos de conservación por escrito.
- **Compatibilidad y datos.** Facturas y apuntes no se borran con un chat.
- **Pruebas.** T-11, en modo de prueba del proveedor.
- **Aceptación.** Cobro, devolución y duda tienen estado. El borrado enseña qué queda y por qué.
- **Riesgo y vuelta atrás.** Obligaciones legales: **un agente no las certifica.**
- **Evidencia.** Pruebas y el visto bueno firmado del profesional.

## INT-T · Traducción — condicionado

- **Se abre si** hay una persona o cliente que lo necesite.
- **Objetivo.** Probar un idioma sin romper el español.
- **Estado demostrado.** No hay nada montado (HECHO el recuento).
- **Imprescindible desde ya, sin traducir.** No meter textos traducidos en eventos, huellas ni recibos. Guardar códigos y datos.
- **Piloto.** Marco de la app y Agenda, en inglés. Español como fuente. Orden del idioma: persona, perfil, empresa, navegador, español. Idioma, zona horaria, moneda y empresa son cosas distintas.
- **Después.** Web, servidor y plantillas, contenido, y voz al final. Más idiomas solo tras leer el piloto.
- **Archivos.** `apps/web/index.html`, los textos del marco y de Agenda, `zona.ts`.
- **Dependencias.** INT-8. No bloquea nada anterior.
- **Compatibilidad y datos.** Sin elección, todo sigue en español e idéntico. No se traduce lo que ha escrito una persona.
- **Pruebas.** T-T, con capturas en móvil.
- **Aceptación.** Texto que falta sale en español, nunca un código. Ninguna pantalla se descuadra.
- **Riesgo y vuelta atrás.** Textos legales mal traducidos: los revisa una persona. Interruptor apagado.
- **Evidencia.** Capturas de antes y después, y su «sí».

---

## Fin de la campaña

Se cierra el circuito cuando INT-0 a INT-8 tienen su evidencia y una segunda revisión independiente no encuentra fallos graves. INT-9 e INT-12 mínimos cierran la instalación. Los condicionados no bloquean ese cierre: se anotan como no abiertos, no como hechos.
