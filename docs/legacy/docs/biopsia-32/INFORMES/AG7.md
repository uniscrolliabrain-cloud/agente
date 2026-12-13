# AG7 — Propuestas Slow
Estado: implementación parcial, integración pendiente. Base asignada 25d5cf5673161941278c7a62c391652e1790cdd2.
Rama biopsia-32-ag7.
## Commits
- 51e699050f37dcc74fbc8a477da7f0724587938b: valida identidad del job, entrada JSON, lote completo antes de llamar al puerto.
- 0cfd2a3808c8933536ff9f334773bc03ea254600: evidencia exacta por tenant, kind, id y revision, mediante contexto autorizado del worker; fail closed sin binding.
## Garantías y compatibilidad
Se conserva formato de clave desplegado, autoridad none, destino SOP versionado o capacidad con digest, schema v2 y puerto único. No se toca gate ni archivos ajenos. El cuarto argumento es opcional a nivel TS para compatibilidad de compilación, pero obligatorio en ejecución para lotes no vacíos. No hay atomicidad de efectos si el gate falla a mitad de lote; solo prevalidación completa.
## Integración reservada
En consumidor worker, sustituir `proposeFromSlow(gate, job, drafts)` por `proposeFromSlow(gate, job, drafts, { authorizedEvidence })`, donde authorizedEvidence son referencias de contexto autorizado del job, nunca las referencias producidas por el modelo. Si no existen, denegar propuesta; no inferirlas. El coordinador debe comprobar todos los consumidores y revalidación de evidencia al aprobar. Gate debe comprobar identidad antes de replay, binding causal y destino resuelto; pertenece a otro agente. La clave heredada incluye destino: mutar destino produce otra clave, no se cambia sin migración coordinada. No se afirma binding integral de aprobación ni recibos de efecto.
## Pruebas y fuentes
API GitHub solamente; no se ejecutaron tests ni typecheck. Revisados README/AG7 de B32, README/ADDENDUM/ARQUEOLOGIA/PROPIEDAD/AG3 PROMPT y MT02 de B31 y código de gate, cognitive-reference y archivos propios. Las rutas directas BIO-02/03/04/07/16/21.md devolvieron 404; no se declara lectura completa. CAS de archivos mediante SHA; informe previo 91eebb70505ab15963450779904890d905b38041. No merge ni despliegue. 
