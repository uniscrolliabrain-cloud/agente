# AG05 — MT2
- Constructor funcional: 1405cb73180bfb64ff41503af42f8635fa939019.
- Adaptador HumanTurnJournal/RLS: cdde4abd6dee278c781b481eadfb6731d55f6913.
- Activación de siete pruebas: 902350c63d1045a45f347a0503cbb47af0351c70.
- Pruebas propias, contrato, typecheck y ownership automático: NOT_RUN; excepción del fundador. Dos escenarios de fuente real siguen TODO.
- No se ha cableado el runtime ni modificado contratos congelados.
- MT3: verificar con pruebas del adaptador el aislamiento, revocaciones, origen incompleto, recibo durable y cambios concurrentes; revisar coste de lectura de hasta 100 filas, representación del texto citado y priorización del último humano cuando excede presupuesto. El escape de delimitadores no demuestra inmunidad del modelo a inyección.
- MT4: conectar verificador durable AG04, constructor y composición Fast bajo flags, sin aplicar cambios fuera del carril.
- Estado: implementación principal entregada sin certificación; no declarar PASS de integración.
