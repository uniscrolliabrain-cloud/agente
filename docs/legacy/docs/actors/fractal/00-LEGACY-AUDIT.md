# Primer audit fractal
Base 01934e3bc778be1f98d27ef0073bf95f5c234344. Catálogo 04-CATALOG.md: doce personas default, candidatos no activados.
- Alex — clientes/default/personas/direccion/persona.json → laia (propuesta)
- Leo — clientes/default/personas/comercial/persona.json → laia (propuesta)
- Sofia — clientes/default/personas/atencion/persona.json → laia (propuesta)
- Omar — clientes/default/personas/operaciones/persona.json → marcos (propuesta)
- Raul — clientes/default/personas/compras/persona.json → marcos (propuesta)
- Victor — clientes/default/personas/finanzas/persona.json → antonio (propuesta)
- Martin — clientes/default/personas/legal/persona.json → juan (propuesta)
- Carmen — clientes/default/personas/administrativo/persona.json → juan (propuesta)
- Elena — clientes/default/personas/rrhh/persona.json → ana (propuesta)
- Bruno — clientes/default/personas/marketing/persona.json → pedro (propuesta)
- Lola — clientes/default/personas/contenido/persona.json → pedro (propuesta)
- Clara — clientes/default/personas/compliance/persona.json → pedro (propuesta)
Leo contrastado directamente: reportsTo laia, traits Directo/Insistente/Conciso, metadata sops revisar-pipeline, primer-contacto, propuesta-comercial no grants; texto con mojibake requiere recuperar bytes. Los otros once requieren relectura individual. docs/agentes/LOG.md confirma Laia Lorenzo Juan Manu Marta Ana como mock; types.ts devuelve 404 en base, recuperar historia. _example Laia peers Juan Manu Marta. OpenMuse no confirmado. Launcher fixture Marta conciliación, Bruno margen/propuesta, Nora correo, Diego compras, Lucía memoria trimestral: no fusionar con identidades por nombre; Diego/Lucía no clasificados como IA sin evidencia. Juan financiero dossier separado, Ana comercial histórica separada de Ana RRHH. Humanos no convertir. 35 launcher vs 34 contratos requiere reconciliación.
## Principio
Subagente es especialización comunicativa, no proceso autónomo. Owner puede consultar especialista directamente; LAIA resume transversalmente. reportsTo descriptivo, no grants ni delegación de ejecución. Un padre principal por instancia, relaciones secundarias tipadas, sin ciclos. Runtime único.
## Ocho macroturnos
1 recuperar fuentes y git histórico; 2 reconciliar identidad y colisiones; 3 mapear dominios y árbol; 4 fichas identidad/personalidad/narrativa; 5 fichas profesionales y capacidades; 6 proyecciones RAG y comunicación owner; 7 compilación offline y tests; 8 integración propuesta y cierre. 
## Seis gates por macroturno
G1 procedencia y cobertura; G2 identidad y no colisión; G3 jerarquía acíclica y especialización; G4 autoridad none y aislamiento; G5 compatibilidad contratos y pruebas; G6 diff, revisión y publicación CAS. No marcar PASS sin evidencia. 
Estado: audit preliminar, no exhaustivo. No cambios activos ni tests.
