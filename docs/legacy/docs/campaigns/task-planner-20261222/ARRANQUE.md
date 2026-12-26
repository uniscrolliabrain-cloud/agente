# Arranque de ocho sesiones aisladas
Desde una copia Git autenticada de agente, sin cambiar el checkout actual:
```bash
git fetch origin campaign/task-planner-20261222
git worktree add -b campaign/task-planner-20261222 ../task-planner origin/campaign/task-planner-20261222
cd ../task-planner
git status -sb
BASE=$(git rev-parse HEAD)
for ID in AG01-MARCOS AG02-PEDRO AG03-ANA AG04-CARLA AG05-ANTONIO AG06-JUAN AG07-LAIA AG08-ALFONSO; do
  git worktree add --detach "../task-planner-$ID" "$BASE" || exit 1
done
git worktree list
```
Si la rama local existe, verificar que no está en otro checkout y usar git worktree add con la rama local; nunca -B ni --force. Verificar rutas inexistentes y árbol limpio antes de empezar. No iniciar los agentes hasta que los ocho dossiers estén listos. Cada sesión arranca en su propia ruta con el prompt común y su dossier. Coordinar un único escritor remoto (fast-forward, sin sobreescribir); los demás envían commits/patches. Si el GPT vive en otro entorno, clone independiente en misma rama y transmite commit/patch. Conservar SHA hasta integración. Esta guía no acredita que el worktree se haya materializado. 
