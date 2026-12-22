# Informe diario de dirección · 2026-12-22
Generado: 2026-12-22T10:38:49.001Z · SHA: 559ddd4c0ad02afaaffadf750dfcf5e58013d446 · Run: 51033926177

## 1. Estado ejecutivo
| Ámbito | Evidencia |
| --- | --- |
| Gates | 12/13 |
| Tests | TAP completo · pasan 2378 · fallan 0 |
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
| P0 | Restaurar conexión autorizada con producción | [runtime](2026-12-22/runtime.md) |
| P0 | Evaluar vulnerabilidades críticas | [dependencias](2026-12-22/dependencias.md) |
| P1 | Revisar gate lint (biome) | [auditorias](2026-12-22/auditorias.md) |
| P1 | Reconciliar archivos compartidos por campañas | [campanas](2026-12-22/campanas.md) |
| P1 | Completar observación de repos hijos | [repos-hijos](2026-12-22/repos-hijos.md) |
| P1 | Recuperar evidencia de consumo y recibos | [consumo-recibos](2026-12-22/consumo-recibos.md) |
| P1 | Recuperar evolución de la empresa | [empresa-evolucion](2026-12-22/empresa-evolucion.md) |
| P1 | Recuperar evidencia del circuito determinista | [circuito-determinista](2026-12-22/circuito-determinista.md) |
| P1 | Verificar métricas de producción | [infra-observabilidad](2026-12-22/infra-observabilidad.md) |

## 3. Desarrollo, campañas y convergencia
- Commits recientes en el SHA observado (últimas 24 h): 85
- Ramas activas observadas: 28
- Archivos en colisión: 76
- Agentes con entregas catalogadas (histórico, no entregas de ayer): 12
- Convergencias con pendientes: 1
- Ramas con conflictos: 0
- [Código](2026-12-22/codigo.md) · [Campañas](2026-12-22/campanas.md) · [Convergencias](2026-12-22/convergencias.md)

## 4. Empresas, agentes y negocio
- [Circuito determinista](2026-12-22/circuito-determinista.md)
- [Runtime](2026-12-22/runtime.md) · [Evolución](2026-12-22/empresa-evolucion.md) · [Consumo y recibos](2026-12-22/consumo-recibos.md)

## 5. Seguridad, instalaciones e infraestructura
- Vulnerabilidades críticas: 3 · altas: 27
- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](2026-12-22/instalaciones-runtime.md).
- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.
- [Dependencias](2026-12-22/dependencias.md) · [Repos hijos](2026-12-22/repos-hijos.md) · [Infraestructura](2026-12-22/infra-observabilidad.md)

## 6. Señales de desvío
- **biopsia** · BIO-20: pierde 1 fichero(s) de test que lo importaban
- **biopsia** · BIO-28: pierde 1 fichero(s) de test que lo importaban
- **dependencias** · 3 críticas y 27 altas
- **configuración** · variable nueva sin documentar: AGNTIA_BUSCADOR_DIR
- **configuración** · variable nueva sin documentar: AGNTIA_MEDIA_MAX_MB
- **configuración** · variable nueva sin documentar: AGNTIA_TERMUX_REFRESH
- **configuración** · variable nueva sin documentar: PREFIX
- **api** · 5 endpoint(s) nuevos, 0 retirados
- **campañas** · 76 archivos de código tocados por varios PR activos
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
