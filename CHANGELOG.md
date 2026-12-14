# Changelog

Registro de cambios de producto, no de actividad de agentes. La versión declarada se obtiene de `package.json`; una entrada no constituye una publicación ni una certificación.

## Unreleased

- Consolidación del manual canónico y archivo histórico sin cambios intencionales en el código funcional.
- Contratos de autoridad, runtime durable, paquetes de capacidades y contexto cognitivo en desarrollo. Ver los documentos temáticos para las garantías y límites de cada subsistema.

## 0.2.0-beta.1

Versión declarada en el manifiesto del monorepo al redactar esta edición. No se asigna retrospectivamente una fecha de release ni se afirma que todas las superficies estén disponibles. El historial anterior se conserva en [legacy/CHANGELOG.md](docs/legacy/CHANGELOG.md) y en los commits/tags de Git.

## Alcance de las entradas

Registrar por separado cambios de contratos, comportamiento, dependencias, configuración y documentación. Para una versión publicada, enlazar el tag o commit correspondiente cuando exista y distinguir requisitos nuevos de recomendaciones. No convertir una revisión de documentación en una nueva versión de software.

## Convención

En adelante, agrupar cambios publicados en Added, Changed, Fixed, Security, Deprecated y Removed. Indicar incompatibilidades, migraciones y requisitos operativos. Mantener separado el trabajo sin publicar. Una corrección de seguridad se documenta sin divulgar datos o detalles sensibles innecesarios.

## Política de mantenimiento

Cada entrada de una versión publicada debe corresponder a un cambio verificable e identificar las incompatibilidades relevantes. Los cambios experimentales y los planes se mantienen separados de las versiones publicadas. Una corrección de documentación no implica que haya cambiado el comportamiento del runtime.

El historial conservado en legacy puede contener estados superados: no se incorpora automáticamente al registro de releases. Para conocer las capacidades y requisitos de una versión, consultar su código, manifiesto, documentación y pruebas correspondientes.
