# Informe diario de dirección · 2026-12-21
Generado: 2026-12-21T11:07:43.527Z · SHA: dcc97e7a3980e40b80ffdf422c0aef23a9de771a · Run: 50784087147

## 1. Estado ejecutivo
| Ámbito | Evidencia |
| --- | --- |
| Gates | 12/13 |
| Tests | TAP completo · pasan 2360 · fallan 0 |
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
| P0 | Restaurar conexión autorizada con producción | [runtime](2026-12-21/runtime.md) |
| P0 | Evaluar vulnerabilidades críticas | [dependencias](2026-12-21/dependencias.md) |
| P1 | Revisar gate lint (biome) | [auditorias](2026-12-21/auditorias.md) |
| P1 | Reconciliar archivos compartidos por campañas | [campanas](2026-12-21/campanas.md) |
| P1 | Completar observación de repos hijos | [repos-hijos](2026-12-21/repos-hijos.md) |
| P1 | Recuperar evidencia de consumo y recibos | [consumo-recibos](2026-12-21/consumo-recibos.md) |
| P1 | Recuperar evolución de la empresa | [empresa-evolucion](2026-12-21/empresa-evolucion.md) |
| P1 | Recuperar evidencia del circuito determinista | [circuito-determinista](2026-12-21/circuito-determinista.md) |
| P1 | Verificar métricas de producción | [infra-observabilidad](2026-12-21/infra-observabilidad.md) |

## 3. Desarrollo, campañas y convergencia
- Commits recientes en el SHA observado (últimas 24 h): 2
- Ramas activas observadas: 39
- Archivos en colisión: 125
- Agentes con entregas catalogadas (histórico, no entregas de ayer): 12
- Convergencias con pendientes: 1
- Ramas con conflictos: 0
- [Código](2026-12-21/codigo.md) · [Campañas](2026-12-21/campanas.md) · [Convergencias](2026-12-21/convergencias.md)

## 4. Empresas, agentes y negocio
- [Circuito determinista](2026-12-21/circuito-determinista.md)
- [Runtime](2026-12-21/runtime.md) · [Evolución](2026-12-21/empresa-evolucion.md) · [Consumo y recibos](2026-12-21/consumo-recibos.md)

## 5. Seguridad, instalaciones e infraestructura
- Vulnerabilidades críticas: 3 · altas: 26
- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](2026-12-21/instalaciones-runtime.md).
- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.
- [Dependencias](2026-12-21/dependencias.md) · [Repos hijos](2026-12-21/repos-hijos.md) · [Infraestructura](2026-12-21/infra-observabilidad.md)

## 6. Señales de desvío
- **dependencias** · 3 críticas y 26 altas
- **api** · 2 endpoint(s) nuevos, 0 retirados
- **campañas** · 125 archivos de código tocados por varios PR activos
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
