# Producto y experiencia de usuario

AgntiaPro está orientado a propietarios, equipos y colaboradores de empresas. Su interfaz combina conversación, información empresarial editable y superficies de trabajo que muestran los estados reales de operaciones y conocimiento.

## Superficies

| Área | Función |
|---|---|
| Conversación y LAIA | Interpretar solicitudes y comunicar resultados o incertidumbre |
| Mi Empresa | Definir y editar información, identidad y organización |
| Equipo | Representar profesionales, roles y asignaciones |
| Tareas y programación | Consultar trabajo, plazos, estados y resultados |
| Documentos y conocimiento | Leer fuentes autorizadas y recuperar referencias |
| Revisiones | Inspeccionar propuestas que requieren intervención humana |
| Agntia Code | Desarrollo asistido y continuidad de sesiones de Computer |
| Workspaces | Interacción con dominios y herramientas empresariales |

La lista describe áreas del producto, no la disponibilidad de todas sus acciones. Las vistas demo deben identificarse como tales. Las vistas reales nunca deben inventar resultados, permisos, personas ni estados de una operación.

## Interacción

Texto, formularios, dictado, voz y representaciones visuales son modalidades de acceso a la misma información gobernada. Una interfaz debe reflejar permisos vigentes y distinguir borrador, ejecución, resultado y evidencia. Los errores y las operaciones inciertas deben ser visibles y reconciliables.

Código de referencia: `apps/web/src`, `apps/server/src/company-routes.ts`, `apps/server/src/document-read-routes.ts` y `apps/server/src/engine/views`. El laboratorio `apps/ui-lab` no acredita el montaje de una función en la aplicación principal.
