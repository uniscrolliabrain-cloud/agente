# BIOPSIA-33 · Cierre de integración del 13 de diciembre

## Recolección y reconciliación

El censo de las 282 referencias remotas en el corte inicial confirmó los 129 commits B31 y los 23 B32 como ancestros de `9043ebf8`. Las puntas de las 27 ramas de ejecución coincidían con sus inventarios. [Recolección original y evidencia](../biopsia-33/README.md).

Cuatro referencias contenían 23 SHAs distintos del día fuera del candidato. La rama P03 alternativa explicaba 19, entre ellos el inventario compartido con la rama documental. Las tres iteraciones de Mi Empresa conservan su propio historial y el menú autorizado en main procede de `a6f31cf9`. El informe BIO-03 está preservado en el archivo histórico. [P03 alternativo](https://github.com/uniscrolliabrain-cloud/agente/tree/c6c6ad2ca428d72dc4301c306e0931bc1ecb9097).

La convergencia incorporó los arreglos simultáneos de `253b17a7`, Observación en `96e5ede1` el manual y archivo de `cc57ad85` y su reorganización posterior en `85381d8f`. El conflicto de políticas conserva la autorización del rol en el PDP vigente. La integración de `dab28981` conserva la instalación fijada por el PR #79 y la aplica también al arranque del worker cognitivo.

| Fuente del 13 de diciembre | Decisión |
| --- | --- |
| `2c4e50a0`, `f1583c4d`, `0f330b9f`, `14343ebf`, `88e31183`, `c6c6ad2c` | Recuperados GraphQL autorizado, JEV con recibo y reconciliación, comprobación de procedencia, fixture PG17 y pruebas de turnos. |
| `61171d61`, `60926928`, `472837ca` | Adaptados el montaje Slow→Kernel, la revocación del efecto en el recorrido C10 y la revalidación de perfil en la conexión transaccional. |
| `7a4c5493`, `ad16e2d4` | Recuperadas las lecturas de turnos y la cuenta activa. Se conserva la propiedad estricta B31 y el JWT de solo lectura, con aprovisionamiento explícito. |
| `5185c1be` | El arreglo concurrente `ccc0412e` aporta fixtures de memoria basados en recibos canónicos. |
| `bcfb43a9`, `97fc471e`, `03fc451e`, `d95da382` | Contexto e inventario histórico preservados por sus SHAs. Main ya contiene la base React y el archivo documental. |
| `fb0e3103`, `7649a8bf`, `53bab5c2` | Las superficies y adaptadores P03 exclusivos quedan localizados. Requieren contraste con los productores y consumidores B33 y el frontend actual antes de incorporarlos. |

## Resultado funcional

- Fast registra el turno y su recibo. JEV comprueba su procedencia y reconcilia reservas expiradas con consentimiento por empresa. GraphQL sirve una proyección autenticada y acotada del grafo.
- Slow recibe un catálogo del Kernel cuando existe un rol ejecutor explícito. Solo un humano autenticado puede remitir borradores persistidos a revisión. Revocar su evidencia u origen bloquea la aprobación y los efectos retenidos.
- Kernel comprueba usuario activo, propietario, revisión y decisión. Las pruebas reproducen la interrupción tras vincular una tarea y antes de liberarla, y el rollback de una admisión directa. Un reintento conserva la identidad de la tarea.
- La certificación reproduce el ciclo con inferencia simulada y un efecto interno real en PGlite y PostgreSQL desechable. El gate de PostgreSQL incluye las pruebas de aislamiento con rol restringido. [CI](https://github.com/uniscrolliabrain-cloud/agente/actions/workflows/ci.yml?query=branch%3Abiopsia-33-convergencia) · [PostgreSQL 17](https://github.com/uniscrolliabrain-cloud/agente/actions/workflows/b01-rls-fixture.yml?query=branch%3Abiopsia-33-convergencia).

## Pendientes concretos de activación y equivalencia

- Resolver con el operador el vínculo de ejecutor y la política JEV de cada empresa, y repetir el recorrido con proveedores y cuentas autorizados. El montaje requiere aprobación humana y conserva la barrera de Cognition V2 compartida.
- Verificar API y worker con sus roles efectivos en un entorno Supabase separado, recuperar procedencia histórica demostrable y resolver los registros residuales antes de activar RLS compartida. Los fixtures PG17 son desechables.
- Completar equivalencia de SOPs, paquetes C8 y pins, circuitos deferred con revisión ligada al hash, Pattern Factory y publicación C9. Mantener reconciliación de resultados inciertos y testear la revocación en las fronteras de cada consumidor.
- Contrastar las superficies P03 pendientes, la bandeja de revisión web y las medidas de latencia real. Completar el recorrido con datos autorizados de las tres empresas. La revisión de proveedores, la observabilidad productiva y la instrumentación detallada tienen su propio alcance.
