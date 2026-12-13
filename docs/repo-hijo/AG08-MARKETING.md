# AG08 Marketing — estado de instalación, 2026-12-13

- Hijo: campaign/install-ag8-marketing, PR #4, CI 49114590237 verde (verify:pack incorporado).
- Artefacto 16676601835 descargado: ambos tarballs SHA-256 comprobados.
- Padre: campaign/install-ag8-marketing, actualizado con main 253b17a7 mediante 9acccf1b.
- Pruebas trasladadas al gate tests/capacidades: e9ce9c6c.
- Contratos e instalador C8 con pin obligatorio: 84a4c916.
- f2d00703: workflow de transferencia de tarballs y generación de lockfile, restringido a la rama de campaña. Ejecución y commit resultante pendientes de verificar.
- No se ha tocado app.ts, service.ts, index.ts ni el loader compartido.
- Pendiente: montaje común AG1, resolvedor empresarial autorizado, pin real, CI padre, PR a main y prueba con empresa publicada y receipt. No DONE.
- El entorno de ejecución local no tiene DNS hacia GitHub/npm ni pnpm disponible, por eso la instalación se delega a CI.
