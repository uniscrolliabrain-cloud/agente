# AG5 — Representación, workspaces y circuitos de producto

Rama exclusiva: plano/ag5-cierre-final-superficies. Lee ../../README.md, ../../00-CONTEXTO.md, ../../01-PROMPT-COMUN.md, ../../02-PROPIEDAD.md, ../../03-CONVERGENCIA.md, ../../04-INFORMES.md y ../../05-TRAZABILIDAD.md.

Misión: A17 consumidor, A18/B07, vistas empresariales, UX, dogfooding funcional y QA; no recrear backend de autoridad.
Fuentes: lo_que_falta.md §§10,16,17; AG5-MT04-AUDITORIA-CABLEADO-DIFERIDO, AG5-MT05-ESCRITURAS-DIFERIDAS, ESTADO-AG5, B11.
Propiedad: apps/web/src excepto Code/chat/voz de AG4; workspaces, componentes Equipo/Hoy/Programación/Evolución, connected-spaces, visual-composition, engine/workspaces, engine/views y pruebas UI. Backend cognitivo de representación AG2; App.tsx y app.ts compartidos reservados.

## Secuencia obligatoria
- [MT01](MT01.md): Inventario de superficies y lectura real
- [MT02](MT02.md): Representación por intención
- [MT03](MT03.md): Equipo y organización
- [MT04](MT04.md): Hoy, Programación, Evolución y tareas
- [MT05](MT05.md): Escrituras gobernadas y revisión
- [MT06](MT06.md): Documentos, conocimiento y dogfooding
- [MT07](MT07.md): QA canónica y preparación B11

Lee ../../UPDATE-KERNEL.md, ledger y commits. Continúa MT en curso o siguiente pendiente; no reinicies entregas. En cada «sigue» ejecuta el siguiente. Mantén LEDGER.md. No repitas auditorías ni hagas merge main. Dependencia no resuelta: anota, prueba por puerto y sigue. MT07 entrega a AG1 para integración.

## Actualización vinculante del kernel (12 diciembre)
- MT01: Conectar lectura real sin esperar C4/C5. Listado de revisiones no publicado: unavailable, no vacío ficticio. Conservar login Maitreya.
- MT02: Consumir representación AG2 y evidencia autorizada; selección visual no es autorización ni resultado.
- MT03: Consumir C9 AG3 y resolver executorRoleId desde fuente autorizada, sin permiso por etiqueta; conservar Maitreya.
- MT04: Representar task operation y SOP; accepted/receiptId identifica admisión, no éxito. Terminal, pendiente, omitido, incierto y pausa según fuentes reales.
- MT05: POST /api/operations {schemaVersion:2,id,target,input,rationale,evidence,idempotencyKey,executorRoleId,surface}; servidor fija tenant/proponente/authority/createdAt. POST /api/operations/reviews/:reviewId/decide {revision,decision}. Mostrar contenido exacto, hash, caducidad; no recomputar. GET pendientes falta; solicitar Claude K-REV01, unavailable/fixture explícito, no API Google legacy ni leer actions global; revalidar contexto y tratar 404/409/403.
- MT06: Consumir recibos y C9/C10, dogfooding tres empresas fixture sin envíos ni 100 SOPs; regresión Maitreya.
- MT07: QA de propuesta→pending_approval→decide→task terminal→resultado; si lista falta, bloquear solo bandeja; no inventar endpoint.
