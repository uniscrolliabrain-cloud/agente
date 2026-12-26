# Campaña de persistencia y coste en Fly

Se preparan doce ramas de ejecución para certificar el Store y cada circuito contra PostgreSQL limpio. Se define el coste junto al comportamiento y se ensaya la migración por dominio con una sola fuente escritora en cada fase.

Base de código `c783baed391d7df8bb1568dbeaee0a914629a8f6`. Fuente forense fijada en `26c02d6c42276d393ecd8e0d47b2a2c78eaa4901`. El censo asigna 166 referencias documentales, con solapamientos, a un responsable principal. Son 143 entradas de arranque y persistencia más 8 de UX, 11 de observabilidad y 4 ampliaciones de coste. [Biopsia y política](https://github.com/uniscrolliabrain-cloud/agente/tree/26c02d6c42276d393ecd8e0d47b2a2c78eaa4901/docs/biopsia-minimalismo)

## Lanzamiento serial

Este tablero define el recorrido AG de 120 fichas. El plan concurrente [GRANULAR](GRANULAR.md) conserva la propuesta de base vacía y sus unidades U. Cuando se distribuya este tablero, usa la secuencia AG para implementación y certificación. Antes de preparar el corte, el founder confirma si el destino arrancará vacío o recibirá datos seleccionados. AG10 y AG12 ensayan con fixtures hasta que esa decisión y su autorización estén registradas.

Cada fila tiene diez microcampañas, una rama de ejecución y una rama de certificación para **otro agente**. Abre la fila 01. Envía al ejecutor solo su rama y su ficha. Tras diez commits con sus recibos, envía al certificador el SHA entregado y la rama de certificación de esa fila. El siguiente ejecutor recibe el `main` que dejó verde el certificador anterior.

> Ejecuta MC01–MC10 del prompt de esta rama. Lee PROMPT.md y CIERRE.md. Deja un commit y un recibo por microcampaña. Devuélveme el SHA final para el otro agente.

> Certifica el SHA entregado usando CERTIFICAR.md en tu rama cert. Ejecuta CI, typecheck, pruebas y gates de coste. Converge y lleva el candidato verde a main. Entrega el SHA y CI de main antes de abrir el siguiente turno.

| Turno | ID | Campaña | Diez microcampañas | Agente de ejecución | Otro agente |
| --- | --- | --- | --- | --- | --- |
| 01 | AG11 | Medición, fixtures y gates | [AG11.md](AG11.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 02 | AG02 | Store, conexiones y RLS | [AG02.md](AG02.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 03 | AG04 | Eventos, secuencias y auditoría | [AG04.md](AG04.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 04 | AG01 | Arranque y probes | [AG01.md](AG01.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 05 | AG03 | Identidad, membresías y sesiones | [AG03.md](AG03.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 06 | AG05 | Workers, colas, leases y SOP | [AG05.md](AG05.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 07 | AG06 | Chat, hilos e historial | [AG06.md](AG06.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 08 | AG07 | Cognición, memoria, RAG y grafo | [AG07.md](AG07.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 09 | AG08 | Proyecciones y carga de workspaces | [AG08.md](AG08.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 10 | AG09 | Observación y coste en reposo | [AG09.md](AG09.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 11 | AG10 | Inventario, exportación y restauración | [AG10.md](AG10.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |
| 12 | AG12 | Reauditoría integral y ensayo del corte | [AG12.md](AG12.md) | [Implementación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) | [Certificación](https://github.com/uniscrolliabrain-cloud/agente/tree/d107f3f0396abfe297bf04847e402d6988e20980) |

La rama común `campaign/persistencia-fly/cierre` contiene el tablero y los contratos. El cierre de cada turno vive en su rama `cert-...`. AG12 reaudita la composición completa y también pasa por su certificador independiente.

[Encargo de ejecución](PROMPT.md) · [Certificar e integrar](CERTIFICAR.md) · [Condiciones de cierre](CIERRE.md) · [Auditoría de partida](AUDITORIA-BASE.md) · [Censo](CENSO.json) · [Infraestructura](INFRA.md)
