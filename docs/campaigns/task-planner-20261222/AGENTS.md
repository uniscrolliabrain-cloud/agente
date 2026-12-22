# Reglas específicas de la campaña Task Planner
Aplican a la campaña y sus entregables. Leer primero las instrucciones de raíz y README de esta carpeta.
- Una sola rama remota de campaña: `campaign/task-planner-20261222`. No tocar main, ni desplegar ni cambiar producción, secretos, permisos o infraestructura.
- Un worktree/checkout aislado por sesión concurrente. Git no permite checkout normal de la misma rama en varios worktrees de un repositorio: usar HEAD detached sobre el SHA publicado o clones separados; no forzar checkout múltiple. Base común, no ramas de producto distintas.
- En MT01, cada agente escribe exclusivamente `agentes/AGn/` dentro de esta carpeta; código general de solo lectura. El coordinador es único escritor de README, REPARTO, PROMPT y SEGUIMIENTO. No editar archivos de otro agente.
- Antes de editar código, obtener asignación explícita de rutas exactas y pruebas en REPARTO. Si el ámbito se cruza con otro, detenerse, registrar solicitud de contrato y esperar. Archivos compartidos, esquemas, app.ts, lockfile, migraciones y configuración solo por coordinador o delegado único.
- No ejecutar git add -A, reset destructivo, force-push, merge a main ni reemplazar cambios de otros agentes. Stage explícito de archivos propios; revisar diff y commit.
- Publicación en serie: el coordinador recibe los commits de cada sesión, comprueba su lista de archivos y ancestro y los aplica/revisa en el worktree de campaña. Solo él actualiza el remoto con push fast-forward. Si el remoto avanzó inesperadamente, detenerse e inspeccionar; nunca resolver sobrescribiendo cambios. Los demás agentes conservan SHA y patch local hasta confirmación.
- Evidencia honesta: SHA exacto, comandos, código de salida, PASS/FAIL/SKIP/NOT_RUN; un fixture no demuestra ejecución real. No declare GO si no se verificó.
- Cierre por sesión: informe en carpeta propia, siguiente acción concreta, bloqueos y commit/patch. Mantener el estado común en SEGUIMIENTO mediante el coordinador.
