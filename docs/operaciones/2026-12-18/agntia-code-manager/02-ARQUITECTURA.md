# Arquitectura

No se construye otro runtime. Se añade un conector y se unen piezas que ya existen.

```mermaid
flowchart TD
  U[Tú] <--> M[Manager: chat lateral]
  M --> D[Doc de campaña]
  D --> F[Fichas revisadas]
  F -->|apruebas| R[Repartidor]
  R --> A1[Chat A01]
  R --> A12[Chat A12]
  A1 --> T[Tarea gobernada: code_run y code_await]
  A12 --> T
  T --> G[GitHub Actions: máquina temporal]
  G --> B[Rama code/campaña/ficha]
  G --> P[Pruebas y recibo]
  P --> I[Informe al manager]
  I --> M
  B --> C[Rama de integración]
  C --> PR[Un PR: tú fusionas]
```

## Qué se reutiliza

| Pieza | Dónde está | Uso |
|---|---|---|
| Motor gobernado | `apps/server/src/engine/execution/code-run.ts` | `CodeBridgePort` es el enchufe del conector de GitHub |
| Espera, plazos y reintentos | `apps/server/src/engine/sop-executor.ts` | Sin cambios, salvo F2-01 |
| Campañas | `apps/server/src/engine/code-campaign-store.ts` | Se amplían con doc y asignaciones |
| Añadir mensajes sin duplicar | `POST /api/threads/:id/messages` | Entrega de prompts y resultados |
| Chat lateral | `apps/web/src/components/SidebarChat.tsx` | Panel del manager |
| Pantalla de ejecuciones | `apps/web/src/workspaces/code-v1/components/CanonicalCodeExecution.tsx` | Terminal |

## «Sin instalar los repos»

Tu servidor no clona nada. GitHub crea una máquina para cada encargo, carga el repo, trabaja y la borra. Las pruebas necesitan los archivos en algún sitio; ese sitio es temporal y no lo mantienes tú.

- Al lanzar, GitHub devuelve el identificador de la ejecución. [Referencia](https://docs.github.com/en/rest/actions/workflows).
- Con una cuenta Free hay hasta 20 trabajos a la vez y 6 horas por trabajo. Doce agentes caben, pero comparten cupo con tu CI. [Referencia](https://docs.github.com/en/actions/reference/limits).

## Seguridad

| Trabajo | Clave del modelo | Puede escribir en GitHub |
|---|---|---|
| `agent` | Sí | No |
| `publish` | No | Solo en `code/**` (lo impone el script) |
| `test` | No | No |

El agente nunca tiene a la vez la clave y permiso de escritura. GitHub no limita el permiso por nombre de rama: conviene proteger `main` en los ajustes del repo.

## Formato de ficha

El doc de campaña lleva bloques como este. El programa los lee; tú puedes editarlos.

````markdown
```ficha
id: C01-A03-T1
titulo: Guardar el filtro de tareas
agente: A03
turno: 1
depende: []
archivos:
  - apps/web/src/product/tasks/filter.ts
noTocar:
  - apps/web/src/App.tsx
objetivo: El filtro elegido sigue puesto al volver a Tareas.
pasos:
  - Guardar el filtro por empresa y usuario.
  - Borrarlo al cerrar sesión.
prueba: pnpm test:web
hecho: Cambiar de sección y volver conserva el filtro.
```
````

Las rutas del ejemplo son inventadas.

## Estados de una ficha

`borrador → aprobada → lanzada → terminada → unida`

Salidas: `fallida`, `cancelada`, `necesita decisión` y `resultado desconocido`. Un resultado desconocido nunca se relanza solo.
