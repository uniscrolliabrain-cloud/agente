# Gate 3 — Atribución y cadena causal completa

Campaña: cerrar el circuito. Simulación documental en `Muse`; nada construido.
Depende del Gate 2: sin identidad resuelta, la atribución debe quedar unknown, nunca inventarse.

## Diagnóstico

La auditoría señaló pérdida de persona/conversación en `OperationProposal`, colisión de recuerdos por hash de texto, eventos de entidad sin antes/después y correlación que no atraviesa workers. Revalidar cada punto en el commit de ejecución: no asumir que las líneas o contratos siguen iguales.

## Contrato

1. **Causa tipada:** cada frontera conserva tenant, actor iniciador, persona/avatar si aplica, conversación/origen, correlation ID, actor aprobador, ejecutor Runtime y destinatario/asignado. No todos los campos son intercambiables ni todos deben ser obligatorios en eventos de sistema; el schema declara explícitamente cuándo son null y por qué.
2. **Cadena causal:** propuesta → decisión → intento → receipt → evento → proyección debe poder recorrerse con IDs estables y referencias verificables. El actor iniciador no se sobrescribe con el ejecutor ni con el owner.
3. **Delegación:** separar `proposedBy`, `approvedBy`, `executedBy` y `assignedTo`. `assigneePersonaId` no concede permisos ni convierte a la persona asignada en ejecutora automáticamente.
4. **Tiempo:** “mañana” se resuelve en la frontera conversacional usando zona horaria IANA configurada del usuario/empresa, guardando instante UTC + timezone original + expresión original si es útil. No fijar Atlantic/Canary como literal para todos.
5. **Memoria:** autor y procedencia forman parte de la identidad del recuerdo; mismo texto de actores distintos no colapsa. Los recuerdos históricos sin autor recuperable permanecen unknown.
6. **Eventos de entidad:** antes/después solo para campos permitidos y con límites de tamaño/redacción de secretos. Usar outbox/transacción existente si la hay; no crear otro mecanismo sin inspección.
7. **Correlation:** se propaga por HTTP, jobs, bus, workers y proyecciones. Los procesos autónomos crean causa de sistema explícita, no simulan una conversación humana.

## Patchset a estudiar

- Revisar `OperationProposal` y todos sus productores/consumidores antes de ampliar schema.
- Añadir compatibilidad/versionado para nuevas referencias de causa.
- Revisar `remember()` y sus claves de deduplicación sin reescribir históricos.
- Revisar `entity.updated` y su transacción/outbox real.
- Hacer visible en bandejas/dossiers la diferencia entre iniciador, aprobador, ejecutor y asignado.

## Puertas

- Reconstruir cadena completa por correlation/cause ID.
- Dos actores recuerdan mismo texto: no se pierde autoría.
- Delegación muestra asignado y vencimiento correctamente localizado, sin conceder permiso implícito.
- Caída entre cambio de entidad y publicación no deja estado inconsistente.
- Los datos históricos ambiguos aparecen como unknown; ningún test permite rellenarlos con owner/Laia por defecto.

## No hacer

No imponer un único `Cause` gigante a todos los eventos si los dominios requieren subtipos; no inventar persona; no hacer obligatorios campos que no aplican; no usar zona horaria fija; no cambiar autoridad del Kernel.

**Cierre:** se conoce quién inició, quién decidió, quién ejecutó y quién puede recibir el encargo; los huecos históricos siguen honestamente desconocidos.
