# AG10 — instalación efectiva

Hijo integrado en main: e9fe793e8b1e9025489129cc89dad150677e26dc. CI 311/311 y consumidor npm aislado: https://github.com/uniscrolliabrain-cloud/agntia-ventas/actions/runs/49113718862.

Padre: main y biopsia-33-convergencia coinciden en la comparación realizada. La rama AG10 contiene adaptador, tests y handoff; todavía no está montada. El punto de composición es apps/server/src/engine/service.ts, mapa toolExecutors y CapabilityRegistry. El lockfile usa tarballs locales versionados para ciberseguridad.

Bloqueo: los tarballs del hijo se generaron en CI pero no se conservaron como artefactos descargables. Se necesita materializar bytes verificables, incorporar dependencias y lockfile, conectar resolución empresarial autorizada al bootstrap y ejecutar la vertical real con receipt. No se declara DONE ni se activa ningún efecto externo.
