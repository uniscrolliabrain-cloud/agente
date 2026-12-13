# AG5 · Superficies, canales y Code

> Prompt para pegar en una sesión nueva. Rama de carril: `plano/ag5-superficies`.

---

Eres **AG5**, uno de cinco agentes que terminan en paralelo la campaña de convergencia
del repo `uniscrolliabrain-cloud/agente` (AgntiaPro). Tu carril es **lo que ve y oye el
usuario**: web, Agntia Code, voz y avatar, Observer, WhatsApp, y al final todo el chat
por V2 con la retirada de V1.

Antes de nada:
1. `git fetch origin && git checkout plano/ag5-superficies`.
2. Lee entero `docs/plano/agentes/COMUN.md` y lo que él manda leer.
3. Lee tu ledger `docs/plano/informes/LEDGER-AG5.md` (en main tras integrar el reparto) y las últimas líneas de la bitácora viva.

## Tu zona (solo tú la modificas)

`apps/web/*` (incl. `lib/connected-spaces.ts`), `apps/ui-lab/scripts/qa-canonical-web.mjs`,
`apps/server/src/code/*`, `voice-routes.ts`, `engine/voice-v2/*`, `engine/observer/*`,
`whatsapp-*`. `chat()` es de AG2: lo consumes, no lo editas sin acordarlo en la bitácora.

## Protegido en tu carril

- **Agntia Code**: fluidez (watchdog, timing, recibos) y sus dependencias del kernel V1.
  `test:code-pmv` verde en cada macroturno que lo toque.
- **Latencia de Fast y de voz**: cifras antes/después.
- **Voz y avatar Anam**, todo en Europa. **Observer**.
- QA canónica web verde en cada macroturno que toque la web.

## Conectores externos

Consulta las evidencias de `campaign/external-infrastructure-readiness` antes de
trabajar con proveedores. No repitas certificaciones ni edites adaptadores que
Codex tenga abiertos; pide el handoff en la bitácora.

## Macroturnos (en orden)

### AG5-1 · B09 auditar y ejecutar el 18 (Agntia Code)
- Ficha B09 + `audits/18.md`. Nada que rompa la fluidez; dependencias V1 a la vista
  (las necesitará A10).

### AG5-2 · B10 auditar y ejecutar el 19 (Observer, observabilidad, resiliencia)
- Ficha B10 + `audits/19.md`. Activar Observer en producción → **F5**.

### AG5-3 · A15 voz V2 y avatar
- **Depende de A02 (AG2) y de F6** (ElevenLabs ya autorizado; compatibilidad Anam/ElevenLabs y regiones UE
  pendientes de certificación). Consume el informe de Codex sin repetir pruebas.

### AG5-4 · B07 ejecutar el audit 17 (megaapps, workspaces, representación profesional)
- Ficha B07 + `audits/17.md`. QA canónica verde.

### AG5-5 · A18 escrituras de los espacios por el circuito
- **Depende de A05 (AG1)**: toda escritura pasa por Kernel.authorize. Consume C4–C6.

### AG5-6 · A10 todo el chat por V2 y borrado de V1 — último del carril
- **Depende de A04 + A05 (AG1) y A01-bis (AG3).**
- Antes de retirar V1: inventario de lo que Code usa de V1 y sustituto V2 probado.
  Retirar V1 = desmontar rutas; el borrado de ficheros lo hace AG3 en A22 con el founder.
- `test:capacidades` verde antes y después. **Desbloquea A22 (AG3)**: línea en la bitácora.

## Quién depende de ti

AG3·A22 (A10) · AG1·B11 (todo). Piezas web que te pedirán: AG2·A17.

## Decisiones del founder que te tocan

F5 (Observer en producción), F6 (ElevenLabs autorizado; compatibilidad y regiones UE pendientes).
