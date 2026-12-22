# Lanzamiento de worktrees
Desde una copia Git autenticada de agente, sin cambiar el checkout actual:
```bash
git fetch origin campaign/task-planner-20261222
git worktree add -b campaign/task-planner-20261222 ../task-planner origin/campaign/task-planner-20261222
git -C ../task-planner status -sb
git -C ../task-planner rev-parse HEAD
```
Si la rama local existe, verificar que no está en otro checkout y usar `git worktree add ../task-planner campaign/task-planner-20261222`. No usar -B ni --force. La ruta es un ejemplo: seleccionar una inexistente y fuera de worktrees ajenos.

Para cada agente en el mismo repositorio local, desde el worktree de campaña:
```bash
git fetch origin campaign/task-planner-20261222
BASE=$(git rev-parse origin/campaign/task-planner-20261222)
git worktree add --detach ../task-planner-ag1 "$BASE"
git worktree add --detach ../task-planner-ag2 "$BASE"
git worktree add --detach ../task-planner-ag3 "$BASE"
git worktree add --detach ../task-planner-ag4 "$BASE"
git worktree list
```
Cada sesión se inicia en SU ruta, con SU ID y el PROMPT.md de lanzamiento. Aunque compartan una rama remota, no comparten un índice ni un directorio escribible. El coordinador registra los cuatro SHA de partida y recoge los commits en serie. Si los agentes viven en máquinas distintas, usar clones separados de la misma rama y enviar su commit/patch al coordinador. No publicar desde sesiones de trabajo.

Esta guía no acredita que el checkout haya sido creado. Antes de iniciar los agentes comprobar las rutas, HEAD y árbol limpios. No cerrar una sesión detached sin guardar su SHA/patch y la confirmación de recepción.
