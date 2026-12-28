# Auditoría Muse — Tests y garantías reales

2026-12-28. Solo lectura, sin ejecutar tests (NOT RUN).

762 archivos `*.test.ts`, ~2.850 bloques, runner node:test vía tsx, sharding, c8. Solo 17 skip/todo explícitos: suite viva. Tipos: contrato, unitario (mayoría, store real en memoria), integración, e2e nominal, recuperación, aislamiento. Sin e2e de navegador real en la suite principal.

Garantías reales leídas: replay durable del bus (`trans01-replay-durable`, inserción tardía y timestamps iguales sin pérdidas); aislamiento tenant en store (`viva-tenant-boundary`, de lo mejor); examen de memoria conversacional en un camino; receipt→memoria privada una sola vez con revocación; alarma que suena y avisa si se cortó; reglas de arquitectura por escaneo de texto.

Hallazgos:
- **T-01 Alta CONFIRMED**: ningún test simula caída entre commit del evento y consumo. Se prueba que el log se puede releer, no que alguien lo relea. EB-01 sin test que lo exponga.
- **T-02 Alta CONFIRMED**: no hay test de receipt de efecto ligado a decisión ni cadena propuesta→efecto→memoria de otro actor.
- **T-03 Media CONFIRMED**: memoria entre actores probada solo en un camino; sin test cruzado V2↔MemoryService↔professional-memories.
- **T-04 Media PARTIAL**: fallback tenant probado en el resolver, no en consumidores `service.ts/files.ts`.
- **T-05 Media CONFIRMED**: alarma reinicio probado como aviso ("se cortó a medias"), no reconciliación.
- **T-06 Baja**: e2e de nombre, unitario de hecho; sin e2e de los cinco escenarios.
- **T-07 Baja SUSPECTED**: garantía dependiente de store en memoria; cobertura Postgres/CI no verificada.

Síntesis: suite grande y seria en piezas y contratos; su punto ciego es el circuito transversal y sus caídas. Los cinco huecos de la auditoría principal no tienen test que falle por ellos hoy; por eso pueden seguir existiendo con la suite en verde.
