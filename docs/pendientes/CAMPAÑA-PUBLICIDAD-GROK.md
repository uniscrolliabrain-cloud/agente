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

## Turno 2 — Redes específicas para apps de AI / chat (simulado)

**Estado**: Completado.

### Redes orientadas a AI / chatbots / free tier

| Red / Empresa     | Tipo                          | Formato principal                  | Notas |
|-------------------|-------------------------------|------------------------------------|-------|
| **Gravity**       | Ad network para AI            | Ads vía SDK, request paralelo al modelo | Usada por Freebuff. Timeout 4s, si no hay ad no bloquea. |
| **Koah**          | “AdSense for AI”              | Native / contextual                | Seed + Series A. Cubre costes de modelo en algunos trials. Clientes: Liner, Viro, etc. |
| **Elo**           | Conversational native         | Inline sponsored recommendations / cards | Diseñada para chat apps. SDK ligero. |
| **Adgentek**      | Ad surfaces para AI apps      | Varios                             | Reportes de alto alcance (cientos de millones de usuarios/semana). |
| **Kontext**       | AI ad network                 | Native contextual                  | Live, anunciantes grandes (Amazon, Uber, Canva). Buen CTR reportado. |
| **Thrad**         | AI ads                        | Varios                             | En crecimiento, retailers, Fortune 500. |
| **ZeroClick**     | Reasoning-time ads            | Integrado en el loop de inferencia | Más premium / experimental. |
| **ChatAds**       | Widget / turnkey              | Affiliate / Amazon                 | Más para publishers que para apps custom. |
| **Idlen**         | Native en herramientas de dev | Recommendation / CTA cards         | En Cursor, VS Code, ChatGPT, etc. |

### Otras menciones
- **Velocity**, **Nexad**, **AdMesh** (algunas permiten menciones patrocinadas dentro de la respuesta — riesgo de confianza).
- **OpenAI ChatGPT Ads**: first-party, solo en ChatGPT Free/Go.
- **Google AI Overviews / AI Mode**: a través de Google Ads (no para third-party apps directamente).

### Recomendaciones para AgntiaPro (nivel gratis)
1. **Gravity** o **Koah** si se quiere algo similar a Freebuff (cubrir inferencia con ads contextuales).
2. **Elo** si se prefiere formato nativo dentro del chat sin banner clásico.
3. Combinar con **AdMob banner** en la parte inferior como fallback o complemento de alto fill.

**Siguiente**: Turno 3 — Alternativas web / AdSense y otras redes generales.  
Di “sigue” para avanzar.

## Turno 3 — Alternativas web / AdSense y otras redes generales (simulado)

**Estado**: Completado.

### Google AdSense (web)
- Ideal si la app tiene versión web o PWA.
- Formatos: display, responsive, native, auto ads.
- Alta fill rate global.
- Mínimo de pago ~$100.
- Políticas estrictas (contenido, tráfico, etc.).

### Otras redes web / display
| Red              | Tipo                  | Payout mínimo | Notas |
|------------------|-----------------------|---------------|-------|
| **Media.net**    | Contextual / display  | Variable      | Buena en mercados EN (US, UK, CA). |
| **Ezoic**        | Optimización AI       | Bajo          | Requiere cierto tráfico. |
| **Adsterra**     | Performance / multi   | ~$5           | Fácil aprobación, muchos formatos (banner, native, push…). |
| **Monetag**      | Multi-formato         | ~$5           | Bajo mínimo. |
| **PropellerAds** | Push / pop / native   | Bajo          | Más agresivo. |
| **Infolinks**    | In-text / banners     | ~$50          | Buena para contenido. |
| **Taboola / Outbrain** | Native content | Alto          | Más para publishers grandes. |
| **Amazon Publisher Services** | Programmatic | Variable | Buena demanda. |

### Redes de mediación / bidding adicionales
- **Prebid** (open source header bidding).
- **Appodeal**.
- **IronSource / Unity LevelPlay** (ya mencionado).

### Notas para AgntiaPro
- Si la experiencia principal es **web**: AdSense + Adsterra/Media.net como complementos.
- Si es **app nativa / PWA**: priorizar AdMob + mediation.
- Evitar formatos demasiado intrusivos (popunders, etc.) para no dañar la UX del chat/empresa.

**Siguiente**: Turno 4 — Comparativa y criterios de selección.  
Di “sigue” para avanzar.

## Turno 4 — Comparativa y criterios de selección (con preferencia por marcas directas)

**Estado**: Completado.  
**Nota del usuario**: “Yo busco marcas directo para cobrarles”.

### Criterios de selección actualizados

1. **Marcas directas (prioridad del usuario)**  
   - Contacto directo con anunciantes.  
   - Mayor margen (sin comisión de red).  
   - Control total de creatividades y posicionamiento.  
   - Requiere equipo comercial / outreach.

2. **Redes de AI especializadas** (Gravity, Koah, Elo…)  
   - Rápidas de integrar.  
   - Buenas para cubrir costes de inferencia.  
   - Menor control y menor margen.

3. **Redes clásicas** (AdMob, Meta, AdSense)  
   - Alto fill, fácil de poner.  
   - Buenas como fallback o complemento.  
   - Menor eCPM relativo en banners.

4. **Mediación**  
   - Maximiza fill y eCPM cuando se usan varias redes.  
   - Útil si se combinan redes + directos.

### Matriz de decisión recomendada

| Opción                  | Margen | Velocidad de implementación | Control | Escalabilidad | Recomendación |
|-------------------------|--------|-----------------------------|---------|---------------|---------------|
| Marcas directas         | Alto   | Lenta (outreach)            | Total   | Media         | **Prioritaria** (según usuario) |
| Gravity / Koah / Elo    | Medio  | Rápida                      | Medio   | Alta          | Complemento para AI |
| AdMob / AdSense         | Medio  | Muy rápida                  | Bajo    | Muy alta      | Fallback / banner inferior |
| Mediación (MAX, etc.)   | Medio-Alto | Media                   | Medio   | Alta          | Cuando haya volumen |

### Plan sugerido de monétización híbrida
1. Empezar a buscar **marcas directas** (SaaS, herramientas de productividad, formación, etc. afines a empresas).
2. En paralelo, integrar **AdMob banner** o **Koah/Gravity** como red de respaldo para no dejar inventario vacío.
3. Medir eCPM real y ajustar.

**Siguiente**: Turno 5 — Integración técnica estimada y UX (banner inferior).  
Di “sigue” para avanzar.

## Turno 5 — Integración técnica estimada y UX (banner inferior)

**Estado**: Completado.

### UX propuesta para el nivel gratis

- **Ubicación**: Banner fijo o sticky en la parte inferior de la pantalla (estilo Freebuff / muchas apps free).
- **Altura**: 50–90 px (responsive). No debe tapar el input del chat ni botones críticos.
- **Comportamiento**:
  - Visible solo en plan gratis.
  - Se puede cerrar temporalmente (X) pero vuelve tras X minutos o al cambiar de vista.
  - Etiqueta clara “Anuncio” / “Sponsored”.
  - No interrumpe la conversación ni el flujo de trabajo.
- **Alternativas**:
  - Native card debajo de respuestas (estilo ChatGPT).
  - Banner solo en vistas no críticas (dashboard, lista de empresas, etc.).

### Integración técnica estimada

| Opción              | Esfuerzo | Complejidad | Notas |
|---------------------|----------|-------------|-------|
| AdMob Banner (web/PWA) | Bajo    | Baja        | Google Publisher Tag o SDK. |
| AdMob / mediation (app) | Medio   | Media       | SDK nativo o Capacitor/Cordova. |
| Gravity / Koah SDK  | Medio    | Media       | SDK específico, request paralelo. |
| Marcas directas     | Bajo-Medio | Baja      | HTML/JS propio o iframe de creatividades propias. |
| Elo native          | Medio    | Media       | SDK + render de cards. |

### Recomendación de implementación inicial
1. **Marcas directas**: slot propio en el footer con rotación de creatividades que tú gestiones.
2. **Fallback**: AdMob banner (o AdSense si es web) en el mismo slot cuando no haya campaña directa activa.
3. Condicional por plan: `if (user.plan === 'free') renderAdSlot()`.

### Consideraciones técnicas
- Lazy load del script de ads.
- Consentimiento (GDPR / cookies) antes de cargar redes de terceros.
- No bloquear el render principal.
- Medición de impresiones y clics propia si es directo.

**Siguiente**: Turno 6 — Riesgos, políticas y privacidad.  
Di “sigue” para avanzar.
