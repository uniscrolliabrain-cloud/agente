# Contribuir

AgntiaPro es un monorepo TypeScript/Python. Las contribuciones deben mantener el aislamiento empresarial y la separación entre cognición, autoridad y ejecución.

## Desarrollo

Instala dependencias congeladas siguiendo [Instalación](docs/05-INSTALACION.md). Trabaja desde una rama actualizada y conserva los cambios de terceros. Antes de programar identifica el contrato de dominio en `packages/domain/src`, el consumidor real y las pruebas relacionadas.

Para cambios de comportamiento, documenta problema reproducible, solución y evidencia. Añade pruebas positivas y negativas; para concurrencia, revocación y efectos, añade regresiones adversas. No mezcles refactorización extensa con una corrección de seguridad.

## Validación mínima

```sh
pnpm typecheck
pnpm --filter @agente/web typecheck
pnpm test:capacidades
pnpm test:arquitectura
pnpm test
```

Utiliza `pnpm gate` y los gates adicionales según el ámbito. Consulta [Operaciones](docs/14-OPERACIONES.md). No ejecutes proveedores ni migraciones de producción para probar un cambio.

## Revisión

El PR identifica base, alcance, contratos cambiados, riesgos, pruebas, limitaciones y estrategia de reversión. No incorpores secretos, datos de clientes ni archivos binarios sin procedencia. Los cambios de documentación siguen las mismas reglas de revisión; el histórico no sustituye al manual canónico. Toda publicación o despliegue requiere la autorización correspondiente.
