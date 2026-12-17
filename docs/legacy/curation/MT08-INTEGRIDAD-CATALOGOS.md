# MT08 — Integridad de los tres catálogos
Fecha: 2026-12-17. Base comprobada: 1697f8a6375d4564391954f99557b10aa85f00c1.

## Hallazgo
La lectura de los tres índices y del README raíz detecta colisiones de identificadores: el lote 02 y MT04 reutilizan P013–P030 y M017–M052 para entradas distintas. No son referencias intercambiables. Los totales anteriores (72 papers y 176 productos) representan máximos ordinales, no recuentos de filas: hay 90 filas de papers y 212 de marketplace contando ambos lotes, sin deduplicación semántica. El archivo histórico declara 4070 blobs clasificados por ruta; no implica lectura individual.

## Resolución editorial propuesta
Mantener identificadores publicados de MT04–MT06 y asignar a lote 02 P073–P090 y M177–M212 en correspondencia ordinal. Actualizar conjuntamente referencias internas del lote 02; conservar referencias antiguas calificadas por lote como alias. No reasignar referencias ambiguas fuera de los índices sin inspeccionar su contexto. Antes de deduplicar semánticamente, conservar las dos formulaciones y su procedencia. Revisar especialmente P013 de lote 02 frente a P038; P014 frente a P032; P018 frente a P033; P020 frente a P036. Similitud temática no demuestra equivalencia.

## Siguiente recorrido
1. Aplicar reparación de IDs y validar unicidad y referencias cruzadas.
2. Contrastar entradas de vision e investigación con sus originales y registrar género, vigencia, conceptos, relaciones y evidencias.
3. Continuar extrayendo papers y productos con IDs únicos, preservando originales y distinguiendo candidato, paquete y producto probado.

No se han movido originales ni certificado código. Esta intervención registra la anomalía; todavía no aplica la renumeración. La rama divergía de main (83 commits propios y 115 detrás al comparar); no fusionar automáticamente.
