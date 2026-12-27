# Informe diario de dirección · 2026-12-27
Generado: 2026-12-27T10:48:18.498Z · SHA: d6e0cfc801bcdd9511693c7ab248afa7f9ecb663 · Run: 52095025375

## 1. Estado ejecutivo
| Ámbito | Evidencia |
| --- | --- |
| Gates | 12/13 |
| Tests | TAP completo · pasan 2793 · fallan 0 |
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
| P0 | Restaurar conexión autorizada con producción | [runtime](2026-12-27/runtime.md) |
| P0 | Evaluar vulnerabilidades críticas | [dependencias](2026-12-27/dependencias.md) |
| P1 | Revisar gate lint (biome) | [auditorias](2026-12-27/auditorias.md) |
| P1 | Reconciliar archivos compartidos por campañas | [campanas](2026-12-27/campanas.md) |
| P1 | Completar observación de repos hijos | [repos-hijos](2026-12-27/repos-hijos.md) |
| P1 | Recuperar evidencia de consumo y recibos | [consumo-recibos](2026-12-27/consumo-recibos.md) |
| P1 | Recuperar evolución de la empresa | [empresa-evolucion](2026-12-27/empresa-evolucion.md) |
| P1 | Recuperar evidencia del circuito determinista | [circuito-determinista](2026-12-27/circuito-determinista.md) |
| P1 | Verificar métricas de producción | [infra-observabilidad](2026-12-27/infra-observabilidad.md) |

## 3. Desarrollo, campañas y convergencia
- Commits recientes en el SHA observado (últimas 24 h): 78
- Ramas activas observadas: 3
- Archivos en colisión: 2
- Agentes con entregas catalogadas (histórico, no entregas de ayer): 12
- Convergencias con pendientes: 1
- Ramas con conflictos: 0
- [Código](2026-12-27/codigo.md) · [Campañas](2026-12-27/campanas.md) · [Convergencias](2026-12-27/convergencias.md)

## 4. Empresas, agentes y negocio
- [Circuito determinista](2026-12-27/circuito-determinista.md)
- [Runtime](2026-12-27/runtime.md) · [Evolución](2026-12-27/empresa-evolucion.md) · [Consumo y recibos](2026-12-27/consumo-recibos.md)

## 5. Seguridad, instalaciones e infraestructura
- Vulnerabilidades críticas: 3 · altas: 28
- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](2026-12-27/instalaciones-runtime.md).
- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.
- [Dependencias](2026-12-27/dependencias.md) · [Repos hijos](2026-12-27/repos-hijos.md) · [Infraestructura](2026-12-27/infra-observabilidad.md)

## 6. Señales de desvío
- **biopsia** · BIO-06: 5 catch vacío(s) nuevo(s)
- **biopsia** · BIO-10: pierde 1 fichero(s) de test que lo importaban
- **biopsia** · BIO-17: pierde 5 fichero(s) de test que lo importaban
- **biopsia** · BIO-28: 6 catch vacío(s) nuevo(s)
- **arquitectura** · 1 ciclo(s) de imports nuevo(s)
- **dependencias** · 3 críticas y 28 altas
- **configuración** · variable nueva sin documentar: AGNTIA_AUTONOMOUS_TENANT
- **configuración** · variable nueva sin documentar: ELIA
- **configuración** · variable nueva sin documentar: QA_OUTPUT_DIR
- **configuración** · variable nueva sin documentar: QA_CHROMIUM_EXECUTABLE
- **configuración** · variable nueva sin documentar: CAMERA_PLAYWRIGHT_MODULE
- **configuración** · variable nueva sin documentar: CAMERA_CHROMIUM_PATH
- **configuración** · variable nueva sin documentar: CAMERA_TEST_URL
- **configuración** · variable nueva sin documentar: CAMERA_SHOTS
- **configuración** · variable nueva sin documentar: EXAMEN_DATABASE_URL
- **configuración** · variable nueva sin documentar: EXAMEN_TOPE_TOKENS
- **configuración** · variable nueva sin documentar: EXAMEN_INFORME
- **api** · 37 endpoint(s) nuevos, 7 retirados
- **campañas** · 2 archivos de código tocados por varios PR activos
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
