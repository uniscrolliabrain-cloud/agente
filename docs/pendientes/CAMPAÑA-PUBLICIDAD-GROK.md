# Campaña Grok — Publicidad en el nivel gratis de AgntiaPro

**Tipo**: Campaña documental simulada en turnos (investigación + planificación)  
**Fecha inicio**: 2026-12-28  
**Base**: `252f7fd`  
**Rama**: `publicidad`  
**Worktree**: `/tmp/publicidad-agntiapro-grok`  
**Objetivo**: Encontrar y documentar opciones de redes publicitarias (Google, Meta, Freebuff-style, redes específicas de AI, etc.) para mostrar anuncios en la parte inferior (o similares) del nivel gratis de la app.

El usuario controla el avance con “sigue”.

## Estructura de turnos

### Turno 0 — Contexto y referencias (Freebuff / ChatGPT)
### Turno 1 — Redes clásicas de apps (Google AdMob, Meta Audience Network, etc.)
### Turno 2 — Redes específicas para apps de AI / chat
### Turno 3 — Alternativas web / AdSense y otras
### Turno 4 — Comparativa y criterios de selección
### Turno 5 — Integración técnica estimada y UX
### Turno 6 — Riesgos, políticas y privacidad
### Turno 7 — Plan de implementación recomendado

## Turno 0 — Contexto y referencias (simulado)

**Freebuff**:
- App de coding agent gratuita e ilimitada financiada por anuncios.
- Usa redes como Gravity.
- Anuncios etiquetados “Sponsored”.
- Genera la mayor parte de sus ingresos por ads (reportes de ~92 % del run rate).
- Anuncios contextuales basados en lo que el usuario está haciendo.

**ChatGPT (Free / Go)**:
- OpenAI muestra anuncios debajo de las respuestas para usuarios Free y Go.
- Formatos: chat cards, product feed, etc.
- Etiquetados y separados de la respuesta.

**Objetivo para AgntiaPro**:
- Nivel gratis con publicidad en la parte inferior (banner o similar) o nativa.
- Cubrir costes de inferencia.
- Mantener buena UX.

**Siguiente**: Turno 1 — Redes clásicas.  
Di “sigue” para avanzar.

## Turno 1 — Redes clásicas de apps (Google AdMob, Meta, mediation)

**Estado**: Completado.

### Google AdMob
- Red y plataforma de mediación de Google.
- Formatos: banner, interstitial, rewarded, native, app open.
- Fácil de empezar, gran demanda, free mediation.
- Buena para banners en la parte inferior.
- Payout mínimo ~$100.
- Muy usado en apps Android/iOS.

### Meta Audience Network
- Demanda de Facebook/Instagram.
- Formatos: banner, interstitial, rewarded, native.
- Normalmente se usa como bidder dentro de mediación (AdMob, MAX, etc.).
- Buen eCPM en algunos geos.

### Plataformas de mediación recomendadas
| Plataforma       | Tipo          | Notas |
|------------------|---------------|-------|
| AppLovin MAX     | Mediación     | Muy fuerte en bidding, alto fill y eCPM |
| Unity LevelPlay  | Mediación     | Buena para juegos y apps |
| Google AdMob Mediation | Mediación | Incluye AdMob + otros |
| Chartboost Mediation | Mediación | Alternativa |

### Otras redes clásicas
- Liftoff (Vungle)
- InMobi
- ironSource (ahora parte de Unity)
- Chartboost

**Recomendación inicial para banner inferior**:
Empezar con **Google AdMob** (banner) + mediación (MAX o AdMob Mediation) para maximizar fill y eCPM.

**Siguiente**: Turno 2 — Redes específicas para apps de AI / chat.  
Di “sigue” para avanzar.
