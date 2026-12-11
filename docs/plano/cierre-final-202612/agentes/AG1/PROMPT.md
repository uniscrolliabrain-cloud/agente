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

Empieza MT01 de inmediato; en cada «sigue» ejecuta el siguiente. Mantén LEDGER.md. No repitas auditorías ni hagas merge main. Dependencia no resuelta: anota, prueba por puerto y sigue. MT07 entrega a AG1 para integración.
