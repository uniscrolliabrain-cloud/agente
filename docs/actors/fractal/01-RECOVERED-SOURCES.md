# F01 recuperación de fuentes
Base e78c758ad5af6b5a19ea4e4ab29a19a03a58c5cc. Los 12 persona.json se leyeron directamente, hashes coinciden con 04-CATALOG. Todos reportsTo laia, domains all, crossTenant false. No trasladar grants ni metadata automáticamente. Metadata con mojibake en respuesta del conector: recuperar bytes originales antes de normalizar. SOPs históricos son referencias no verificadas.
## Squad histórico
Commit f1a037858cc21e918d99a4c633d567c4ad525208, apps/web/src/components/agents/types.ts, blob 32ae28a2af5c466e3fb4c6bfe0da485074ec0a04. Siete mock AgentUI, no actividad real. 
- OpenMuse: orchestrator, Agente principal, padre candidato pendiente
- LAIA: assistant, Supervisora, padre candidato pendiente
- Lorenzo: guardian, Portero / Ciberseg, padre candidato pedro
- Juan: hunter, Finanzas, padre candidato antonio
- Manu: architect, Operaciones, padre candidato marcos
- Marta: strategist, RRHH, padre candidato ana
- Ana: hunter, Ventas, padre candidato laia
Manu operaciones/logística, Marta RRHH/cultura. OpenMuse no orquestador real; preservar identidad sin autoridad. Juan finanzas y Ana ventas separados de homónimos actuales. LAIA histórica revisión candidata, no duplicar. Nora/Diego/Lucía y fixtures pendientes. Búsqueda histórica no exhaustiva.
## Gates
G1 parcial: 12 fuentes y 7 mock recuperados, falta resto ramas/historia. G2 pendiente reconciliación. G3 propuesta sin validación. G4 documental: no activación ni grants. G5 no ejecutado. G6 verificar diff y CAS. 
