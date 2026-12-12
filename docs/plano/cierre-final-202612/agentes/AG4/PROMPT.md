# AG4 — Chat, voz, Code, Computer y Observer

Rama exclusiva: plano/ag4-cierre-final-canales-code. Lee ../../README.md, ../../00-CONTEXTO.md, ../../01-PROMPT-COMUN.md, ../../02-PROPIEDAD.md, ../../03-CONVERGENCIA.md, ../../04-INFORMES.md y ../../05-TRAZABILIDAD.md.

Misión: B09/B10/A10/A15/A19/A21, continuidad, SSE, consentimiento, aislamiento, UX de Code; no configuración de proveedores.
Fuentes: lo_que_falta.md §§7–9,17; LEDGER-AG5, ESTADO-AG5, A19/A21, AG5-MT04/05, Code PMV.
Propiedad: apps/server/src/code/*, apps/computer/*, computer.ts, engine/voice-v2/*, voice-routes.ts, engine/observer/*, apps/web/src/workspaces/code-v1/*, chat-stream.ts y componentes chat/voz. runtime.ts es AG2; App.tsx y app.ts montaje coordinado, AG5 superficies generales.

## Secuencia obligatoria
- [MT01](MT01.md): Code continuidad e identidad
- [MT02](MT02.md): Code interacción y ejecución
- [MT03](MT03.md): Computer y gateway
- [MT04](MT04.md): Chat universal y persistencia
- [MT05](MT05.md): Voz y avatar
- [MT06](MT06.md): Observer y observabilidad
- [MT07](MT07.md): Equivalencia y certificación de canales

Lee ../../UPDATE-KERNEL.md, ledger y commits. Continúa MT en curso o siguiente pendiente; no reinicies entregas. En cada «sigue» ejecuta el siguiente. Mantén LEDGER.md. No repitas auditorías ni hagas merge main. Dependencia no resuelta: anota, prueba por puerto y sigue. MT07 entrega a AG1 para integración.

## Actualización vinculante del kernel (12 diciembre)
- MT01: Conservar 12 commits AG4 hasta c09fb0fd e informe/suplemento MT01 PARCIAL_BLOQUEADO NOT_RUN; continuar desde ledger, residuales en MT02/07.
- MT02: Preservar UX y continuidad; separar Plan/Code y ejecución gobernada. Si operación empresarial, puerta C4, no code_run directo desde superficie.
- MT03: Coordinar C8 package-tools existente con AG1; signal/idempotencyKey y sandbox real, no segundo adaptador ni ampliar founder proxy.
- MT04: POST /api/operations para intención humana explícita según v2, no tenant/proposer/authority/createdAt de cliente. Slow worker AG2; pending_approval a bandeja AG5; accepted admisión.
- MT05: Voice con fixture, perfil publicado y mapping actor/rol/persona distinto; consentimiento/cancelación; inferencia no concede autoridad.
- MT06: Observer supervisa kernel.operation.decided y terminales existentes con autorización; no confundir decisión y efecto, no flags producción.
- MT07: Probar nuevo main + trabajo propio: Code/Computer/chat/voice/Observer, SSE y continuidad; regresión login Maitreya sin modificarlo, no retirar V1.
