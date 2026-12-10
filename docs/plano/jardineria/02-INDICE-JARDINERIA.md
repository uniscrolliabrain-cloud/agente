# Índice de la campaña de jardinería

> Orden recomendado y carriles. Abierta: J00 puede añadir o quitar aspectos.

| Aspecto | Título | Depende de |
| --- | --- | --- |
| [J00](aspectos/J00-auditoria-previa.md) | Auditoría previa a la jardinería | A01–A22 cerrados |
| [J01](aspectos/J01-docs-a-legacy.md) | Toda la documentación actual a legacy | J00 |
| [J02](aspectos/J02-docu-nueva.md) | Documentación nueva, actual y mínima | J01 (y conviene tras J03–J10) |
| [J03](aspectos/J03-retirar-cognicion-v1.md) | Retirar la cognición V1 restante | J00, A10 |
| [J04](aspectos/J04-retirar-llm-ejecutor.md) | Retirar los caminos donde un LLM ejecuta | J00, A05, A07 |
| [J05](aspectos/J05-legado-asistente-personal.md) | Legado de asistente personal | J00 |
| [J06](aspectos/J06-partir-service.md) | Partir engine/service.ts | J03, J04, J05 |
| [J07](aspectos/J07-adelgazar-app.md) | Adelgazar app.ts (raíz de composición) | J00 |
| [J08](aspectos/J08-unificar-permisos.md) | Un solo motor de permisos | J00 |
| [J09](aspectos/J09-unificar-aprobaciones.md) | Un solo circuito de aprobación | A06 |
| [J10](aspectos/J10-workspaces.md) | Workspaces: decidir y simplificar | J00 |
| [J11](aspectos/J11-web.md) | Web: una versión de cada cosa | J00 |
| [J12](aspectos/J12-dominio-paquetes.md) | Dominio y paquetes | J00, A11 |
| [J13](aspectos/J13-scripts.md) | Scripts y package.json | J00 |
| [J14](aspectos/J14-clientes.md) | clientes/: un solo formato | A11, A12 |
| [J15](aspectos/J15-tests.md) | Tests: limpios, rápidos y fiables | J03–J14 |
| [J16](aspectos/J16-ci.md) | CI y workflows | J00 |
| [J17](aspectos/J17-configuracion.md) | Configuración y flags | J00 |
| [J18](aspectos/J18-higiene-codigo.md) | Higiene de código | J00 |
| [J19](aspectos/J19-cierre.md) | Cierre y métricas | J01–J18 |

## Orden y carriles

1. **J00** (auditoría) siempre primero.
2. **Documentación**: J01 pronto (mover a legacy no rompe nada); J02 al final, cuando el código esté limpio.
3. **Retirar arquitectura vieja**: J03 → J04 → J05 → J06 (service.ts se parte cuando ya ha adelgazado).
4. **En paralelo**: J07, J08, J09, J10, J11, J12, J13, J16, J17, J18.
5. **Tras la definición de empresa**: J14.
6. **Al final**: J15 (tests), J02 (docu nueva), J19 (cierre).

Prompt de arranque: `docs/plano/03-PROMPT-ARRANQUE.md` cambiando la ruta del aspecto por `docs/plano/jardineria/aspectos/JXX-*.md` e incluyendo el contexto de jardinería.
