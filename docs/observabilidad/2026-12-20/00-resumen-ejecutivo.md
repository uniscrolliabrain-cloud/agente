# Informe diario de dirección · 2026-12-20
Generado: 2026-12-20T09:43:16.853Z · SHA: 605bd569ddffea7b7dc7af194cc4318433617c1f · Run: 50607940380

## 1. Estado ejecutivo
| Ámbito | Evidencia |
| --- | --- |
| Gates | 12/13 |
| Tests | TAP completo · pasan 2284 · fallan 0 |
| Producción | INCOMPLETO · cobertura NO_DATA |
| Repos hijos | INCOMPLETO |
| Empresa y métodos | INCOMPLETO |
| Consumo y recibos | INCOMPLETO |
| Métricas | NO_DATA |
| Circuito determinista | INCOMPLETO |
| Facturación real | NO_VERIFICADO |

## 2. Prioridades propuestas para hoy
Son propuestas de revisión, no órdenes de ejecución ni certificaciones.
| Prioridad | Acción | Evidencia |
| --- | --- | --- |
| P0 | Restaurar conexión autorizada con producción | [runtime](runtime.md) |
| P0 | Evaluar vulnerabilidades críticas | [dependencias](dependencias.md) |
| P1 | Revisar gate lint (biome) | [auditorias](auditorias.md) |
| P1 | Reconciliar archivos compartidos por campañas | [campanas](campanas.md) |
| P1 | Completar observación de repos hijos | [repos-hijos](repos-hijos.md) |
| P1 | Recuperar evidencia de consumo y recibos | [consumo-recibos](consumo-recibos.md) |
| P1 | Recuperar evolución de la empresa | [empresa-evolucion](empresa-evolucion.md) |
| P1 | Recuperar evidencia del circuito determinista | [circuito-determinista](circuito-determinista.md) |
| P1 | Verificar métricas de producción | [infra-observabilidad](infra-observabilidad.md) |

## 3. Desarrollo, campañas y convergencia
- Commits recientes en el SHA observado (últimas 24 h): 25
- Ramas activas observadas: 45
- Archivos en colisión: 146
- Agentes con entregas catalogadas (histórico, no entregas de ayer): 12
- Convergencias con pendientes: 1
- Ramas con conflictos: 0
- [Código](codigo.md) · [Campañas](campanas.md) · [Convergencias](convergencias.md)

## 4. Empresas, agentes y negocio
- [Circuito determinista](circuito-determinista.md)
- [Runtime](runtime.md) · [Evolución](empresa-evolucion.md) · [Consumo y recibos](consumo-recibos.md)

## 5. Seguridad, instalaciones e infraestructura
- Vulnerabilidades críticas: 3 · altas: 26
- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](instalaciones-runtime.md).
- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.
- [Dependencias](dependencias.md) · [Repos hijos](repos-hijos.md) · [Infraestructura](infra-observabilidad.md)

## 6. Señales de desvío
- **biopsia** · BIO-26: 8 catch vacío(s) nuevo(s)
- **dependencias** · 3 críticas y 26 altas
- **configuración** · variable nueva sin documentar: AGNTIA_CODE
- **configuración** · variable nueva sin documentar: CODE_SESSION_WORKTREES
- **configuración** · variable nueva sin documentar: CODE_CODEX_MODEL
- **configuración** · variable nueva sin documentar: CODE_RUN_MAX_INPUT_TOKENS
- **api** · 1 endpoint(s) nuevos, 1 retirados
- **campañas** · 146 archivos de código tocados por varios PR activos
- **campañas** · core12 CONV01: 9 pendiente(s) de reconciliar
- **repos hijos** · cobertura incompleta
- **repos hijos** · agntia-ciberseguridad: TOKEN_MISSING
- **repos hijos** · agntia-iamotion: TOKEN_MISSING
- **repos hijos** · agntia-webstudio: TOKEN_MISSING
- **repos hijos** · agntia-clientes: TOKEN_MISSING
- **repos hijos** · agntia-branding: TOKEN_MISSING
- **repos hijos** · agntia-video: TOKEN_MISSING
- **repos hijos** · agntia-marketing: TOKEN_MISSING
- **repos hijos** · agntia-redes: TOKEN_MISSING
- **repos hijos** · agntia-ventas: TOKEN_MISSING
- **repos hijos** · agntia-coder: TOKEN_MISSING
- **empresa** · evolución del cuaderno y métodos sin cobertura completa
- **consumo y recibos** · cobertura incompleta
- **instalaciones** · evidencia del API incompleta
- **circuito determinista** · cobertura incompleta
- **infraestructura** · API metrics: NO_DATA (CONFIG_MISSING)
- **infraestructura** · agente_otel_estado no observado
- **infraestructura** · agente_sentry_estado no observado
- **runtime** · sin conexión acreditada al API desplegado; revisar credenciales y conectividad

## 7. Índice completo
[Consultar todos los informes](README.md)

La ausencia de datos no demuestra ausencia de errores. Este informe no sustituye los gates ni los recibos del Kernel.
