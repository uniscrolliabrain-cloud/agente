# Contexto de la jardinería (además del contexto transversal)

## 1. Cómo se demuestra que algo está muerto

Un fichero, export o módulo está muerto solo si se cumplen **todas**:

1. Ningún import estático ni dinámico (`import()`, `lazy(() => import())`,
   rutas en plantillas `\`./x/${y}\``) desde código de producción. Usa una
   herramienta (p. ej. `knip`, `ts-prune`) **y** `grep`; no te fíes de una sola.
2. No es punto de entrada: `package.json` (scripts), `Dockerfile*`,
   workflows, `fly.toml`, `vercel.json`, procesos separados (bridge de Code,
   workers).
3. No lo monta ningún interruptor de entorno (aunque esté apagado en
   producción: entonces está dormido, no muerto).
4. No está en la lista protegida del contexto transversal §3, o el aspecto
   que lo encendía ya lo sustituyó y el founder lo confirma.
5. Sus capacidades (si tenía) pasan con la pieza que lo sustituye.

Los tests de código borrado se borran con él. Los tests de una capacidad
nunca se borran: se mueven a la nueva implementación.

## 2. Duplicados: qué versión queda

El founder ha iterado varias versiones de muchas piezas. Por defecto queda
**la más reciente que está conectada a la arquitectura del plano** (V2,
gobernada, por empresa). En caso de duda, lista las candidatas con evidencia
en el informe y pregunta. Nunca fusiones dos versiones "a medias".

## 3. Refactor sin cambiar comportamiento

- Primero tests que fijan el comportamiento, luego mover.
- Un refactor por patchset; sin mezclar con arreglos.
- Tamaños orientativos: ficheros ≤ 400 líneas, funciones ≤ 60, sin clases
  "dios". Excepciones justificadas en el informe.

## 4. Documentación

- **Todo** lo existente (`docs/`, `.md` sueltos en la raíz y en las apps,
  salvo `README.md`, `AGENTS.md`, `LICENSE`, `CHANGELOG.md`) se mueve a
  `legacy/docs/` conservando la estructura, con `git mv` (se conserva el
  historial). No se borra.
- La documentación nueva es **pequeña y verdadera**: si una tabla puede
  generarse del código (rutas, flags, capacidades), se genera con un script
  y un test comprueba que está al día.

## 5. Métricas

Cada informe de aspecto incluye antes/después de: ficheros, líneas,
dependencias, flags o scripts afectados, y la salida de
`pnpm test:capacidades`.

## 6. Coordinación

La jardinería usa la misma coordinación que la fase 1:
[05-COORDINACION.md](../05-COORDINACION.md) (ficheros calientes, ramas,
definición de hecho), la [bitácora](../informes/BITACORA.md) y la
[plantilla de informe](../PLANTILLA-INFORME.md). En esta fase casi todo es
fichero caliente: un aspecto a la vez por zona del código.
