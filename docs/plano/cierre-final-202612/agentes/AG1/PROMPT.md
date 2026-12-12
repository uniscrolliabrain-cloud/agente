# AG1 — Runtime consumidor, capacidades y Pattern Factory

Rama exclusiva: plano/ag1-cierre-final-runtime. Lee ../../README.md, ../../00-CONTEXTO.md, ../../01-PROMPT-COMUN.md, ../../02-PROPIEDAD.md, ../../03-CONVERGENCIA.md, ../../04-INFORMES.md y ../../05-TRAZABILIDAD.md.

Misión: C1/C7/C8 y A13, runtime fuera de las piezas reservadas a Claude, pruebas de equivalencia de SOPs existentes; persistencia operativa de aplicación.
Fuentes: lo_que_falta.md §§1.1,2,4,12,17; AG1-CIERRE-01/02, LEDGER-AG3, AG3-MT01-MATRIZ, MT-02, B01.
Propiedad: engine/learning/observer.ts, engine/execution/pattern-*, adaptadores de paquetes no reservados por Claude, tests/capacidades y pruebas runtime. service.ts, worker.ts, db*.ts, registry.ts, package-loader.ts y todo engine/execution compartido: reserva y autorización previa del dueño; no editar las piezas K1–K6.

## Secuencia obligatoria
- [MT01](MT01.md): Inventario ejecutable y cobertura C1
- [MT02](MT02.md): Paquetes instalables y publicación efectiva
- [MT03](MT03.md): Skills y Computer gobernado
- [MT04](MT04.md): SOPs existentes y equivalencia
- [MT05](MT05.md): Recibos, recuperación y persistencia operativa
- [MT06](MT06.md): Pattern Factory y aprendizaje operativo
- [MT07](MT07.md): Certificación de capacidades y runtime consumidor

Lee ../../UPDATE-KERNEL.md, ledger y commits. Continúa MT en curso o siguiente pendiente; no reinicies entregas. En cada «sigue» ejecuta el siguiente. Mantén LEDGER.md. No repitas auditorías ni hagas merge main. Dependencia no resuelta: anota, prueba por puerto y sigue. MT07 entrega a AG1 para integración.

## Actualización vinculante del kernel (12 diciembre)
- MT01: Verificar registro y bundle existentes; incluir task operation y cobertura C1. Los 103 contratos documentales no equivalen a instalaciones.
- MT02: Consumir installCapabilityPackages y packageExecutorTool de package-tools.ts con agent.capabilities y agent.toolExecutors; no reconstruir. Pruebas de pins, atomicidad, cancelación y outcome; no instalar proveedores externos.
- MT03: Usar CapabilityExecutionContext (tenantId,actorId,idempotencyKey,signal) y sandbox AG4; comprobar bytes inmutables y efecto confirmado, no mero retorno.
- MT04: Consumir procedureSchema v2 y OperationExecutor; v2 deniega pasos con requiresApproval propio. Conservar SOP v1, probar 35 equivalencias; extracción base 17 y Google sigue de Claude.
- MT05: Correlacionar task operation, claim y recibo terminal. Probar enqueue/decision/release, cancelación, replay y persistencia real; entregar fallos kernel a Claude. accepted no es éxito.
- MT06: PatternDraftStore, doble revisión exacta y publicación versionada; C5 no sustituye aprobación de patrón. Coordinar AG2/AG3, bloquear sin autorización.
- MT07: Tests/kernel, C1/C8, SOP y PG17 sobre SHA actualizado; no dar por terminado K1–K6 ni borrar legacy.
