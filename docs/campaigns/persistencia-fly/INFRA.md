# Entorno de ensayo en Fly

Clúster `agntiapro-persistencia-dev`, ID `9jknq0316yno68w3`, región `fra`. Fly devolvió estado `ready`, plan `dev-256` y 5 GB como tamaño de la solicitud. La tarifa publicada para Developer es 4 USD/mes con almacenamiento incluido hasta el límite del plan. El founder autorizó hasta 5,40 USD/mes antes de impuestos. [Clúster](https://fly.io/dashboard/alfonso-luna-de-prado/managed_postgres/9jknq0316yno68w3) · [Precios y características](https://docs.fly.io/postgres)

| Comprobación | Resultado |
| --- | --- |
| Conexión mediante proxy privado de Fly | PASS |
| PostgreSQL | 17.12, primario |
| Base | `fly-db`, cero tablas empresariales durante comprobación |
| pgvector | 0.8.7, habilitado con el gestor de extensiones de Fly |
| Aplicaciones adjuntas | 0 |
| Backup completo inicial | `20261219-113125F`, `completed` |
| Restauración independiente | Pendiente de ensayo autorizado |
| TLS nativo para el futuro runtime y rol restringido de aplicación | Pendientes de certificar con el wiring de AG02. La prueba usó el proxy protegido de Fly y al usuario inicial del clúster |

## Uso durante la campaña

El destino es privado y se usa para comprobar la conexión y ensayar con fixtures acotados previa habilitación. Usa PostgreSQL desechable para pruebas destructivas o grandes. Developer tiene 256 MB de RAM y Fly documenta que este plan carece de pool gestionado. AG02 deberá medir el pool del cliente y certificar un rol runtime de privilegios mínimos separado del aprovisionamiento.

La credencial inicial permanece bajo la gestión de Fly. Las mediciones reproducibles para cada agente usan fixtures sintéticos sin necesidad de credenciales del clúster. La lectura de datos reales, la restauración que crea otro clúster, la conexión de apps productivas y el cambio de DSN requieren autorización específica.
