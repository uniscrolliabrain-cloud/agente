# F01 — primera pasada de fuentes
Autorización del fundador recibida. Revisión fijada a 869d75c84fce4b5e7b2f4ee3b602f40c28610988. Alcance parcial: nueve fuentes inspeccionadas, no auditoría exhaustiva de consumidores.
- apps/ui-lab/src/company-v2/company-data.ts — presentation — Hoy, Perfil, Evolución — blob d8c521d3062bc600a28a69732edbdba6a9a5fbf0
- apps/ui-lab/src/knowledge-v1/model.ts — presentation — Inteligencia — blob pendiente de registrar
- apps/ui-lab/src/documents-explorer/model.ts — presentation — Inteligencia, Hoy — blob 2038dd4db5934f084912cc9ffc9e5ce97fbef378
- packages/domain/src/agent-persona.ts — schema — Perfil, Evolución — blob 28b7468e2447a214c259e6400a93645bbad6266a
- apps/server/src/engine/agents/personas/types.ts — type — Perfil, Inteligencia — blob 13f4961573ad030c8f5945ed58a085715897c8da
- packages/domain/src/capability.ts — schema — Inteligencia, Programación — blob cc0069a323519a25da0490b41ae92d0ba24dd026
- apps/ui-lab/src/team-v1/TeamCard.tsx — consumer — Hoy, Perfil — blob 60c75f546402965c37142700904aa7973a1e2fe3
- apps/ui-lab/docs/agntia-demo/03-compilacion-y-dataset/DATASET-SINTETICO.md — design — all — blob b169287f5c27f7f68ffd03e39317a0345368b8ec
- apps/ui-lab/docs/agntia-demo/03-compilacion-y-dataset/BLUEPRINT-ONTOLOGICO-OPERACIONAL.md — design — all — blob 47f23d31700abe9110294512458e18e0d8d3c051
## Hallazgos
- Company data declara 8 clientes, 16 asignaciones demo, 8000 EUR MRR, 3500 EUR coste hipotético, facturación acumulada 27000 EUR; meses 5000/9500/12500. Cuadran aritméticamente con 2+3+3 altas y mensualidades completas, pero no hay libro de facturas inspeccionado. Mes 3: 11500 cobrado y 1000 pendiente C08. No equiparar diferencia recurrente a beneficio neto.
- Documentos: 6 iniciales + 15 áreas por 2 = 36; cuerpos ficticios, fechas sin offset, autor por nombre. No equivalen a archivos reales ni a 160 documentos de objetivo.
- Knowledge: páginas y bloques con enlaces locales; ACME ficticia, onboarding, investigación y notas incompletas. No prueban recuperación RAG ni aprendizaje.
- TeamCard consume TeamMember, work, load, status; load no es porcentaje de objetivos completados. Portrait solo LAIA, Antonio, Pedro, resto iniciales. No inferir presencia real.
- AgentPersona es estático; AgentStats contiene level, totalTasks, precision, avgTimeMs, uptime, status y currentTask. Defaults no son evidencia; dominios all no son autorización.
- AgentSkin efímero por turno; AgentNode incluye tenantId y owner. No exponer thoughts ni estado interno como telemetría profesional; verificar proyección autorizada.
- CapabilityContract declara efectos, riesgo, permisos, aprobación, coste, idempotencia y versión; no prueba ejecución ni habilitación.
- Blueprint 18 taxonomías y seis ejes conceptuales; no migración. Dataset exige ocho historias causales antes de densificar, IDs estables, reloj fijo y separación de simulación.
## Semilla de contraste (propuesta, no fixture operativo)
Día 90: ocho clientes, ocho suscripciones de 1000 EUR/mes, 16 servicios asignados, 8000 EUR MRR. Mes 1: 2 altas, 3000 instalación + 2000 recurrente. Mes 2: 3 altas, 4500 + 5000. Mes 3: 3 altas, 4500 + 8000. Total 27000 antes de impuestos/descuentos, que aún deben modelarse. Mantener C08 pendiente de 1000 en mes 3. No generar transacciones reales.
## Gates
G1 parcial: fuentes fijadas, falta registrar hash knowledge y revisar contratos task/event/approval/calendar/memory.
G2 parcial: faltan consumidores y categorías atómicas.
G3 parcial: correspondencias preliminares, sin reconciliación de identidades FRACTAL.
G4 parcial: fechas sin offset detectadas, reloj pendiente F03.
G5 parcial: contraste aritmético, sin dataset relacional ni pruebas.
G6: publicar únicamente documentos y registro de fuentes, verificar diff y CAS.
## Continuidad
Completar inventario de contratos y consumidores antes de declarar F01 cerrado; después F02 matriz por categoría y F03 temporalidad. No tocar runtime, UI, ni ramas ajenas.
