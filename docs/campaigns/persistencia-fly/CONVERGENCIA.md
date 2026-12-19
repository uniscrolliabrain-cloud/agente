# Integración por campaña y segunda auditoría

La convergencia es serial y ocurre después de las diez microcampañas de cada turno. Una rama de implementación y otra independiente de certificación comparten el ámbito del turno. El certificador integra con `main`, ejecuta los controles y sigue la promoción descrita en [CERTIFICAR](CERTIFICAR.md). El siguiente turno parte del `main` certificado.

El turno AG12 reaudita todo el árbol integrado desde la evidencia de partida, repite el dry-run de migración, comprueba los 166 IDs y busca regresiones introducidas por las integraciones parciales. Un certificador distinto hace los gates y el cierre de AG12 con el mismo protocolo de los once turnos previos.

## Corte futuro con aprobación del founder

Exige copia recuperable y ensayo de restore, inventario de datos y dependencias, paridad de esquema y contadores, ventana y sincronización final. Detén admisión y drena API y workers coordinadamente. Protege el origen durante la reversión. Reconciliar las escrituras posteriores al corte es parte del retorno. El corte y su prueba pública siguen las [condiciones de salida](CIERRE.md#salida-de-supabase) y requieren aprobación propia.
