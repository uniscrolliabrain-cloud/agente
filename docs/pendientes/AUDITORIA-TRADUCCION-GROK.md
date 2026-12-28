# Auditoría Grok — Estado actual de traducción / i18n en AgntiaPro

**Auditor**: Grok  
**Fecha**: 2026-12-28  
**Base**: `252f7fd` (main)  
**Rama**: `grok`  
**Worktree**: `/tmp/traduccion-agntiapro-grok`

## 1. Resumen ejecutivo

AgntiaPro **no tiene un sistema de internacionalización (i18n)**. La interfaz de usuario está completamente hardcodeada en español. No hay librería de i18n, no hay archivos de traducción, no hay selector de idioma, y los formatos de fecha/número están fijados a `es-ES`.

El backend y los modelos de lenguaje también asumen español como idioma por defecto.

## 2. Hallazgos

### H-T001: No existe framework de i18n
- **Estado**: CONFIRMED
- **Evidencia**: 
  - `apps/web/package.json` no contiene `i18next`, `react-intl`, `react-i18next`, `next-intl`, ni ninguna librería similar.
  - No hay carpetas `i18n/`, `locales/`, `lang/` ni archivos `es.json`, `en.json`, etc.
- **Impacto**: Cualquier traducción requiere introducir infraestructura nueva.

### H-T002: Strings de UI hardcodeados en español
- **Estado**: CONFIRMED
- **Evidencia**: 
  - `apps/web/src/product/base/language.ts` contiene mensajes como `"Mostrando parte de la información disponible."`, `"Esta función todavía no está disponible."`, etc.
  - Múltiples componentes (`AsistentePage.tsx`, `ObserverApp.tsx`, `DocumentList.tsx`, etc.) tienen texto literal en español.
  - Aria-labels y placeholders también en español.
- **Impacto**: Toda la UI es monolingüe española.

### H-T003: Formatos de fecha y número fijados a es-ES
- **Estado**: CONFIRMED
- **Evidencia**: Uso extensivo de `.toLocaleString("es-ES")`, `.toLocaleDateString("es-ES")`, `.toLocaleLowerCase("es")`, `Intl.NumberFormat(locale)` con default `"es-ES"`.
- **Impacto**: Incluso si se tradujeran los textos, los formatos seguirían siendo españoles.

### H-T004: Modelos de lenguaje asumen español
- **Estado**: CONFIRMED
- **Evidencia**: En `apps/server/src/engine/language-model.ts` el prompt `PARA_CASA` contiene `"Contesta en español, en una a tres frases."`.
- **Impacto**: Las respuestas del sistema están forzadas a español.

### H-T005: Menciones de idioma solo en contexto de financiación
- **Estado**: CONFIRMED
- **Evidencia**: En `docs/pendientes/financiacion/` se habla de detectar idioma de convocatorias, traducir resúmenes, etc. Es para crawling de fuentes externas, no para la UI del producto.
- **Impacto**: No hay diseño previo de i18n de producto.

## 3. Orden recomendado para introducir traducción

1. **Decidir estrategia técnica**
   - Elegir librería (recomendado: `react-i18next` + `i18next` para React, o extracción de strings + archivos JSON).
   - Definir locales objetivo: `en`, `es`, `fr`, `it`, `el` (griego), y arquitectura para más idiomas.
   - Decidir si se usa detección de idioma del navegador + selector explícito.

2. **Infraestructura base**
   - Instalar dependencias.
   - Crear estructura de locales (`locales/es.json`, `locales/en.json`, etc.).
   - Configurar provider en la app (`I18nextProvider` o similar).
   - Crear hook o función `t()`.

3. **Extracción progresiva de strings**
   - Empezar por componentes de alto impacto: chat, asistente, navegación, mensajes de error/estado (`language.ts`).
   - Reemplazar literales por claves.
   - Mantener español como idioma de referencia (source of truth).

4. **Formatos y fechas**
   - Sustituir hardcodes `es-ES` por locale dinámico del usuario.
   - Usar `Intl` con el locale activo.

5. **Backend y LLMs**
   - Hacer que el idioma de respuesta del modelo sea configurable (no hardcodear "Contesta en español").
   - Pasar el locale del usuario al prompt o al sistema.

6. **Traducción de contenido**
   - Traducir archivos de locales a inglés, francés, italiano, griego, etc.
   - Priorizar UI crítica primero.
   - Documentación (manuales, README) en una fase posterior.

7. **Pruebas**
   - Verificar que no se rompen layouts con textos más largos (alemán, griego, etc.).
   - Probar selector de idioma y persistencia de preferencia.

## 4. Alcance de idiomas solicitados

El usuario mencionó: inglés, italiano, griego, francés, italiano (repetido), y "todas las lenguas del mundo".

Recomendación práctica:
- Fase 1: `en`, `fr`, `it`, `el` + mantener `es`.
- Fase 2: añadir más idiomas según demanda (pt, de, etc.).
- No intentar "todas las lenguas" de una vez; el sistema debe ser extensible.

## 5. Estado actual

- **i18n**: inexistente.
- **Idioma de facto**: español.
- **Preparado para multilingüe**: no.
- **Esfuerzo estimado para base**: medio (infraestructura + extracción de strings de UI principal).

---

*Esta auditoría documenta el estado real del código en `main` @ `252f7fd`. No se ha implementado ninguna traducción todavía.*
