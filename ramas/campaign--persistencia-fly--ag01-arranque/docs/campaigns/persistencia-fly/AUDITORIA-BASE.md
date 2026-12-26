# Auditoría de partida

Punto de comparación fijado en `c783baed391d7df8bb1568dbeaee0a914629a8f6`. Este documento indica qué se verificó en el código y durante el incidente. El [censo](CENSO.json) asigna cada entrada para su reconciliación por SHA y conserva las referencias originales.

| Evidencia | Lectura | Dueño |
| --- | --- | --- |
| `index.ts` espera Store, recuperación y composición antes de servir. `db.ts` contiene DDL, índice concurrente y, en esta base, ANALYZE sin condiciones. | En el incidente se observó un ANALYZE de más de una hora reteniendo un bloqueo sobre records. Se desplegó una imagen acotada sin esa consulta, con su fuente en `4d08261`, fuera de esta base. | AG01 + AG02 |
| `db.ts` backfill de system-events con WITH numbered, UPDATE y watermark por tenant. | La imagen corregida llegó a esa consulta y agotó el statement timeout. Hay que preservar las secuencias existentes y los lectores que avanzaron con ellas. La hipótesis de que basta volver a arrancar queda descartada por la repetición del fallo. | AG04 |
| `db-rls.ts`, `tenant-scope.ts`, control de flags en `app.ts`. | RLS depende del modo y del rol. Comprobar la configuración efectiva y simular aislamiento real. La presencia del código por sí sola no certifica el runtime. | AG02 + AG07 |
| `configure-prod-db.yml`, `config.ts`, API y workers. | En la biopsia aparecen DSN principal y empresarial y la posibilidad de actualización parcial. Validar juntos los consumidores y su identidad, incluida la cadena TLS. | AG02 + AG10 |
| `users.ts`, `company-routes.ts`, `threads-routes.ts`, hooks de web. | Se localizó el patrón de consultas por usuario y lecturas de hilos y revisiones. Sus contadores estáticos no son latencia ni atribución de la factura. | AG03 + AG06 + AG08 |
| Captura del fundador durante la incidencia. | 35,2 GB de egress de 5 GB y 795 MB de base de 500 MB. La causa exacta de ese egress permanece sin medir. Separar el consumo del límite administrativo y de los bloqueos durante el arranque. | AG08 + AG09 + AG11 |

Código de partida y arreglo previo. [Base](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6) · [Arreglo de ANALYZE](https://github.com/uniscrolliabrain-cloud/agente/commit/4d08261b8905b2f7ddcf63acfedae2d83a486723)

La segunda auditoría debe verificar la composición integrada y los cambios respecto de esta tabla. El informe del agente por sí solo conserva valor de pista. [Protocolo de cierre](CONVERGENCIA.md)
