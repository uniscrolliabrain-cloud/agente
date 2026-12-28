# Auditoría Muse — Observabilidad, recuperación, migraciones, conectores, gaming/Elia, formación

2026-12-28. Solo lectura, sin ejecutar nada.

Bien cerrado: log JSON con correlationId y redacción de secretos; alertas con cooldown CAS en DB (pero único handler = log, nadie las recibe fuera); health liveness/deep; backup con staging atómico y restore serio a base de ensayo; conectores con timeout siempre, 4xx definitivo, 5xx en escritura = outcome desconocido sin reintento ciego, Resend con Idempotency-Key usada, vault AES-256-GCM versionado; Elia exige empresa, sin herramientas, memoria privada borrable.

Hallazgos:
- **OBS-01 Media**: correlationId solo nace en HTTP; workers/despertador/bus sin traza salvo contexto manual.
- **OBS-02 Media**: métricas volátiles en memoria, 32 emisiones en todo el server; sin métrica de atraso de consumidores ni outcome desconocido: los riesgos principales son invisibles.
- **REC-01 Alta CONFIRMED**: backup en el mismo disco que el dato; sin copia fuera de la máquina ni verificación periódica de restore.
- **REC-02 Media**: manifiesto sin hashes; copia corrupta se descubre al restaurar. Backup vacío no alerta.
- **MIG-01 Alta CONFIRMED**: sin sistema de migraciones; DDL idempotente al arrancar sobre tabla records jsonb, sin versiones ni rollback de esquema, scripts sueltos sin registro.
- **MIG-02 Media**: fallos de DDL/pgvector tragados en silencio; degradación invisible.
- **CON-01/02 Media**: Composio solo sirve a GitHub, revocación fallida silenciosa; outcome desconocido bien clasificado pero sin reconciliador que pregunte al proveedor.
- **GAM-01 Media CONFIRMED**: personajes del mundo sin memoria durable en servidor; personalidad/historial llegan en la petición desde el cliente, quien llama puede reescribir quién es el personaje. Mundos sí protegidos con RLS y versión.
- **ELIA-02 Media**: memoria de Elia es la cuarta memoria paralela; lo que aprende no lo sabe Laia y viceversa.
- **FOR-01 Media CONFIRMED**: formación no existe como capacidad del runtime; solo superficie demo y campaña externa de reels. Documentada/simulada, no implementada.

Síntesis: conectores y backup/restore por encima del nivel medio. Débil lo que rodea: observabilidad que no llega al segundo plano, backup sin salida de la máquina, esquema sin migraciones, identidad del habitante puesta por el cliente.
