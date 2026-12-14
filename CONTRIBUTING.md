# Contribuir

AgntiaPro es un monorepo TypeScript/Python. Las contribuciones deben mantener el aislamiento empresarial y la separación entre cognición, autoridad y ejecución.

## Desarrollo

Instala dependencias congeladas siguiendo [Instalación](docs/manual/05-INSTALACION.md). Trabaja desde una rama actualizada y conserva los cambios de terceros. Antes de programar identifica el contrato de dominio en `packages/domain/src`, el consumidor real y las pruebas relacionadas.

Para cambios de comportamiento, documenta problema reproducible, solución y evidencia. Añade pruebas positivas y negativas; para concurrencia, revocación y efectos, añade regresiones adversas. No mezcles refactorización extensa con una corrección de seguridad.

## Validación mínima

```sh
pnpm typecheck
pnpm --filter @agente/web typecheck
pnpm test:capacidades
pnpm test:arquitectura
pnpm test
```

Utiliza `pnpm gate` y los gates adicionales según el ámbito. Consulta [Operaciones](docs/manual/14-OPERACIONES.md). No ejecutes proveedores ni migraciones de producción para probar un cambio.

## Revisión

El PR identifica base, alcance, contratos cambiados, riesgos, pruebas, limitaciones y estrategia de reversión. No incorpores secretos, datos de clientes ni archivos binarios sin procedencia. Los cambios de documentación siguen las mismas reglas de revisión; el histórico no sustituye al manual canónico. Toda publicación o despliegue requiere la autorización correspondiente.

## Tipos de contribución

| Tipo | Evidencia esperada |
|---|---|
| Corrección | Reproducción, arreglo y regresión |
| Nueva capacidad | Contrato, integración con el ejecutor nativo y pruebas de aislamiento |
| Cambio de esquema | Compatibilidad, migración y reversión |
| Interfaz | Consumidor real, errores, accesibilidad y estados vacíos |
| Documentación | Rutas, comandos, terminología y enlaces verificados |

Mantén pequeños los cambios relacionados. No generes cambios de formato globales para resolver un defecto localizado. En una revisión, distingue pruebas ejecutadas de las que quedan pendientes.

## Evidencia de integración

Para cada revisión, identificar el commit exacto probado y el entorno. El gate produce evidencia en artifacts/gate; un subconjunto de pasos no acredita el conjunto. Una prueba de contrato no sustituye a la integración con persistencia real o proveedor autorizado. Los cambios exclusivamente editoriales requieren comprobación de enlaces y consumidores de documentación; indicar expresamente los gates no ejecutados.

## Documentación

Actualiza el manual correspondiente al contrato que cambia. Los informes de trabajo deben permanecer separados del manual. Si se mueve documentación histórica, conserva los originales y comprueba las rutas consumidas por tests, scripts, skills y aplicaciones.
