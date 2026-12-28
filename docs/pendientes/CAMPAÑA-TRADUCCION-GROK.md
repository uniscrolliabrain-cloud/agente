# Campaña Grok — Introducción de traducción / i18n en AgntiaPro

**Tipo**: Campaña documental simulada en turnos (solo lectura + planificación)  
**Auditor / planificador**: Grok  
**Fecha inicio**: 2026-12-28  
**Base**: `252f7fd`  
**Rama**: `grok`  
**Worktree**: `/tmp/traduccion-agntiapro-grok`  
**Estado**: Simulación. No se modifica código de aplicación. Solo documentos de campaña.

## Objetivo de la campaña

Diseñar y documentar, turno a turno, un plan completo y ejecutable para introducir internacionalización (i18n) en AgntiaPro, empezando por inglés, francés, italiano y griego, manteniendo español como idioma de referencia, y dejando la arquitectura preparada para más idiomas.

El usuario controla el avance diciendo “sigue”.

## Principios de la campaña

- Solo lectura del código existente.
- No se implementa nada en esta campaña; solo se planifica y documenta.
- Cada turno produce un entregable concreto (sección, matriz, orden de extracción, etc.).
- Se prioriza la UI crítica y la infraestructura base antes que “todas las lenguas del mundo”.
- Se preserva el español como source of truth.
- Se documentan riesgos (longitud de textos, formatos, LLMs, etc.).

## Estructura de turnos

### Turno 0 — Estado actual (ya publicado)
- Documento: `AUDITORIA-TRADUCCION-GROK.md`
- Conclusión: no existe i18n; todo hardcodeado en español.

### Turno 1 — Alcance y locales objetivo
(Esperando “sigue”)

### Turno 2 — Elección de estrategia técnica
(Esperando “sigue”)

### Turno 3 — Inventario de strings críticos
(Esperando “sigue”)

### Turno 4 — Orden de extracción y migración
(Esperando “sigue”)

### Turno 5 — Formatos, fechas y números
(Esperando “sigue”)

### Turno 6 — Backend y modelos de lenguaje
(Esperando “sigue”)

### Turno 7 — Plan de traducción de contenido
(Esperando “sigue”)

### Turno 8 — Criterios de aceptación y pruebas
(Esperando “sigue”)

### Turno 9 — Riesgos y dependencias
(Esperando “sigue”)

### Turno 10 — Plan de cierre y handoff
(Esperando “sigue”)

## Instrucciones para el usuario

Di “sigue” para avanzar al siguiente turno.  
Puedes pedir profundizar en un turno concreto o saltar.  
Al final tendrás un plan de campaña completo, listo para que un equipo (o un agente de implementación) lo ejecute.

---

*Campaña iniciada. Esperando instrucción “sigue” para Turno 1.*

## Turno 1 — Alcance y locales objetivo (simulado)

**Estado**: Completado en esta pasada documental.

### Locales prioritarios
| Código | Idioma          | Prioridad | Notas |
|--------|-----------------|-----------|-------|
| es     | Español         | Base      | Source of truth actual. Se mantiene. |
| en     | English         | Alta      | Primer idioma objetivo. |
| fr     | Français        | Alta      | |
| it     | Italiano        | Alta      | |
| el     | Ελληνικά (Griego)| Media    | Textos pueden ser más largos; probar layout. |

### Alcance de esta campaña
- UI de la aplicación web (`apps/web`).
- Mensajes de estado, errores y etiquetas.
- Formatos de fecha, número y moneda.
- Respuestas del modelo de lenguaje (idioma configurable).
- No incluye en esta fase: documentación completa del manual, contenidos de marketing, ni “todas las lenguas del mundo”.

### Extensibilidad
- La arquitectura debe permitir añadir locales sin cambiar código de componentes (solo añadir archivos de traducción).
- Preferencia de idioma: selector explícito + fallback a `navigator.language` + persistencia en localStorage o preferencia de usuario.

### Criterios de aceptación del Turno 1
- Locales objetivo definidos.
- Español permanece como referencia.
- Alcance delimitado (UI + formatos + LLM, no docs completos).

**Siguiente**: Turno 2 — Elección de estrategia técnica.  
Di “sigue” para avanzar.

## Turno 2 — Elección de estrategia técnica (simulado)

**Estado**: Completado en esta pasada documental.

### Opciones evaluadas

| Estrategia | Pros | Contras | Recomendación |
|------------|------|---------|---------------|
| `react-i18next` + `i18next` | Madura, hooks, namespaces, interpolación, pluralización, lazy loading | Dependencia nueva | **Recomendada** |
| `react-intl` (FormatJS) | Potente, ICU | Más verbosa, curva de aprendizaje | Alternativa válida |
| Extracción manual + JSON propio | Sin dependencias | Hay que reinventar plurales, interpolación, fallback | No recomendada |
| Next.js i18n (si se migrara) | Integrado | La app no es Next.js (es Vite + React) | No aplicable |

### Decisión recomendada

**`react-i18next` + `i18next`**.

Motivos:
- Compatible con Vite + React actual.
- Soporte nativo de namespaces (útil para dividir por áreas: chat, asistente, documentos, errores…).
- Interpolación y pluralización.
- Fallback automático.
- Buena documentación y ecosistema.

### Estructura propuesta

```
apps/web/src/i18n/
  index.ts          # configuración i18next
  locales/
    es/
      common.json
      chat.json
      asistente.json
      documents.json
      errors.json
    en/
      common.json
      ...
    fr/
    it/
    el/
```

### Configuración mínima

- Idioma por defecto: `es`
- Fallback: `es`
- Detección: `localStorage` → `navigator.language` → `es`
- Persistencia de preferencia en `localStorage` (`i18nLng`)
- Hook: `useTranslation()`

### Criterios de aceptación del Turno 2
- Estrategia técnica elegida y justificada.
- Estructura de carpetas definida.
- Mecanismo de detección y persistencia documentado.

**Siguiente**: Turno 3 — Inventario de strings críticos.  
Di “sigue” para avanzar.
