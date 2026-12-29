# Gate 4 — Slow propone SOPs

Campaña: cerrar el circuito entero. Simulado, nada construido. 2026-12-28.
Depende de Gates 2-3: propuesta con identidad y atribución ciertas.

## Diagnóstico

- Slow solo propone capabilities: catálogo filtrado `kind === "capability"` en `app.ts:617`, ahora comentado como decisión consciente. Los 104 SOPs de `clientes/agntia/sops/` (9 áreas) existen, están definidos con patrón redactar → revisar → propuesta y `FALTA_DATO`, pero **no se pueden proponer conversando**. La conversación no puede poner en marcha el trabajo real de la empresa; solo piezas sueltas.
- Slow sí es buen oficio cognitivo: catálogo congelado con digest verificado, criterio de parada, candidato con fuentes o unknown, no ejecuta ni autoriza, evidencia fabricada rechazada (`FABRICATED_EVIDENCE`), presupuesto 16.000 bytes, salida ≤3 propuestas. La máquina de proponer es sólida; el catálogo que ve está amputado.
- Aprobación humana siempre para propuestas Slow (`gate.ts:189`). Con bandeja informada (hoy) aprobar ya es aprobar viendo; pero aprobar todo siempre convierte a Alfonso en cuello de botella y contradice el diseño: agentes proponen, kernel dispone.
- Salidas SOP `prepare_email/event` esperan al fundador; publicación strict no verificada; paso legacy sin claim puede duplicar tras reinicio; dos semánticas de aprobación v1/v2; sin trigger SOP por evento.

## La decisión

No es "meter SOPs en el filtro y ya". Es decidir qué es una propuesta SOP: una capability es una acción; un SOP es un procedimiento con pasos, datos que faltan y salidas. Slow debe proponer el procedimiento con sus huecos declarados (`FALTA_DATO`), no fingir que está completo.

## Contrato

1. **Catálogo único tipado.** Capabilities y SOPs en el mismo catálogo congelado con digest; cada entrada declara tipo, entradas requeridas, salidas, riesgo y coste. Slow ve todo; el filtro por kind desaparece.
2. **Propuesta SOP honesta.** Proponer un SOP incluye: pasos que ejecutaría, datos presentes, `FALTA_DATO` explícitos y qué salida espera aprobación. Una propuesta con huecos se aprueba como plan, no como ejecución ciega.
3. **Aprobación por riesgo, no por origen.** Fuera "Slow siempre review": el kernel dispone según riesgo declarado y verificado — lectura y borrador pasan, envío externo, dinero y borrado esperan a Alfonso. La bandeja informada sigue para lo que espera.
4. **Una semántica de aprobación.** v1 muere; v2 con digest es la única. Paso legacy sin claim muere o gana claim CAS como el resto.
5. **Trigger por evento.** Un evento del bus puede proponer un SOP (con causa del Gate 3), no solo la conversación: correo entrante → SOP de respuesta como propuesta, nunca envío automático.

## Patchset simulado

- `app.ts`: fuera filtro kind; catálogo unificado con digest.
- `prompts.ts` Slow: catálogo con SOPs, formato de propuesta con huecos, mismo presupuesto y criterio de parada.
- `gate.ts`: política por riesgo; fuera review forzado por origen.
- SOP runtime: claim en paso legacy, publicación strict verificada con test, salidas `prepare_*` como propuestas atribuidas.
- Bandeja: propuesta SOP se ve como plan con pasos y huecos, aprobar viendo.

## Puertas que pueden fallar

- Test: conversando, Laia propone el SOP de captación con un dato que falta; la bandeja lo muestra como `FALTA_DATO`, no como listo.
- Test: SOP de solo lectura/borrador pasa sin Alfonso; SOP con envío externo espera siempre.
- Test: reinicio a mitad de paso legacy no duplica el efecto.
- Test: correo entrante genera propuesta SOP atribuida al correo, cero envíos automáticos.

## Riesgos si se hace mal

- Catálogo de 104 SOPs + capabilities en 16.000 bytes: Slow elegirá peor si todo entra crudo. Catálogo por área con selección previa determinista (la conversación declara área, el runtime filtra), no volcar la empresa entera en el prompt.
- Aprobación por riesgo mal calibrada = envíos sin ver. Empezar conservador: todo lo externo espera; bajar el listón con evidencia, no con fe.

## Criterio de cierre del gate

Conversando se propone trabajo real de empresa como plan honesto con huecos; el kernel dispone por riesgo; una sola semántica de aprobación; ningún SOP se ejecuta duplicado tras reinicio.

Siguiente: Gate 5, receipt de efecto.
