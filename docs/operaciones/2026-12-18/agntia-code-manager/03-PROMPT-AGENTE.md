# Prompt común para cada agente

Copia esto y cambia solo la ficha. Desde F4-04 lo hará el sistema.

```text
Repositorio: uniscrolliabrain-cloud/agente
Plan: rama plan/agntia-code-manager, carpeta docs/operaciones/2026-12-18/agntia-code-manager/
Tu ficha: <ID>

1. Lee AGENTS.md, el README del plan, 02-ARQUITECTURA.md y tu ficha.
2. Comprueba en 01-TABLERO.md que sus dependencias están HECHAS. Si no, para y dilo.
3. Crea la rama code/manager/<ID> desde main actualizado.
4. Toca solo los archivos de la ficha. Si necesitas otro, para y explica cuál y por qué.
5. Escribe primero la prueba que falla y después el cambio mínimo.
6. Ejecuta pnpm typecheck y la prueba de la ficha.
7. Sube tu rama. No fusiones, no despliegues y no cambies claves.

Responde solo con:
- Estado: HECHA, FALLIDA o ESPERA AL FOUNDER
- Commit y archivos cambiados
- Pruebas: PASS, FAIL o NOT_RUN, y si son reales o simuladas
- Dudas o riesgos
```

## Primer reparto posible

Estas cuatro fichas no dependen de nada y no comparten archivos: **F1-01**, **F2-01**, **F3-06** y **F0-04**.

F0-01 va aparte porque toca producción.
