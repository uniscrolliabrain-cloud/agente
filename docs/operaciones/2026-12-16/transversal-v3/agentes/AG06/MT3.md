# AG06 — MT3

- Endurecido evento CUSTOM: invariantes de revisión, destino, motivo y opciones; se usa EventType.CUSTOM de AG-UI. Opciones duplicadas rechazadas. Denegaciones no exponen perfil.
- Activados todos los tests de denegación y añadidos casos de evidencias cruzadas, revisiones incoherentes, privacidad, duplicados y serialización inválida.
- Commits: 5beaa818, 76123d26.
- Revisión de AG11 real: su orquestador emite directamente clarify/denied para resolución fallida, indisponibilidad humana y recibo stale; el contrato no permite entregar esas evidencias al Presenter. También puede llamar connected con receipt duplicate, que este Presenter rechaza por misión. Debe evitarse anunciar una conexión nueva en replay, y no emitir resolving sin evidencia JEV. No se toca el carril AG11.
- El Presenter no acredita autorización ni publicación del perfil por sí solo: confía en puertos gobernados. RLS, revocación, cancelación, disponibilidad, presupuesto y emisión temporal real deben certificarse en circuito integrado; no se simulan.
- Tests, typecheck, contrato, latencia y script de propiedad: NOT_RUN por limitación de ejecución y exención founder. No PASS ficticio.
- Pendiente MT4: cableado, contrato solicitado y cierre explícito.
