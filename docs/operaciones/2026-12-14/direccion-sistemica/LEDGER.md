# Ledger de arranque

La base de código es `8b1d8aed5457879526d3078f4cc875864daf03d2` sobre `main` en `5c6e9cb0d05a123bac63a6e737e7148fed228c42`. [CI de main](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/49289025477).

| Agente | Entrega que recibe convergencia | Estado inicial |
| --- | --- | --- |
| ag1 | Chat disponible y recuperable | Misión lista |
| ag2 | Contexto de navegación fijado al turno de LAIA | Misión lista |
| ag3 | Cuaderno completo con documentos versionados | Misión lista |
| ag4 | Composición de prompts y contexto transversal | Misión lista |
| ag5 | RAG empresarial autorizado y citado | Misión lista |
| ag6 | Correcciones humanas como método versionado | Misión lista |
| ag7 | Vista previa de empresa compilada | Misión lista |
| ag8 | Catálogo e inspección de operaciones hasta el punto de parada | Misión lista |
| ag9 | Documentos, conocimiento y equipo con fuentes reales | Misión lista |
| ag10 | Procesos y trabajo manual enlazado desde los workspaces | Misión lista |
| ag11 | Correcciones de infraestructura e invariantes aplicables | Misión lista |
| ag12 | Composición compartida y casos de aceptación del circuito | Misión lista |

Cada agente deposita `recepcion/agN.md` en la rama común al último MT. La validación funcional, los tests, el typecheck y la CI de la campaña están NOT_RUN al arrancar.
