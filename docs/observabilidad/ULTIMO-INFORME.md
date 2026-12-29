# Informe diario de dirección · 2026-12-29
Generado: 2026-12-29T11:34:36.014Z · SHA: e32b578a1181168db1798af4257d37a1762972cf · Run: 52508978721

## 1. Estado ejecutivo
| Ámbito | Evidencia |
| --- | --- |
| Gates | 12/13 |
| Tests | TAP completo · pasan 3040 · fallan 0 |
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
| P0 | Restaurar conexión autorizada con producción | [runtime](2026-12-29/runtime.md) |
| P0 | Evaluar vulnerabilidades críticas | [dependencias](2026-12-29/dependencias.md) |
| P1 | Revisar gate lint (biome) | [auditorias](2026-12-29/auditorias.md) |
| P1 | Completar observación de repos hijos | [repos-hijos](2026-12-29/repos-hijos.md) |
| P1 | Recuperar evidencia de consumo y recibos | [consumo-recibos](2026-12-29/consumo-recibos.md) |
| P1 | Recuperar evolución de la empresa | [empresa-evolucion](2026-12-29/empresa-evolucion.md) |
| P1 | Recuperar evidencia del circuito determinista | [circuito-determinista](2026-12-29/circuito-determinista.md) |
| P1 | Verificar métricas de producción | [infra-observabilidad](2026-12-29/infra-observabilidad.md) |

## 3. Desarrollo, campañas y convergencia
- Commits recientes en el SHA observado (últimas 24 h): 87
- Ramas activas observadas: 2
- Archivos en colisión: 0
- Agentes con entregas catalogadas (histórico, no entregas de ayer): 0
- Convergencias con pendientes: 0
- Ramas con conflictos: 0
- [Código](2026-12-29/codigo.md) · [Campañas](2026-12-29/campanas.md) · [Convergencias](2026-12-29/convergencias.md)

## 4. Empresas, agentes y negocio
- [Circuito determinista](2026-12-29/circuito-determinista.md)
- [Runtime](2026-12-29/runtime.md) · [Evolución](2026-12-29/empresa-evolucion.md) · [Consumo y recibos](2026-12-29/consumo-recibos.md)

## 5. Seguridad, instalaciones e infraestructura
- Vulnerabilidades críticas: 1 · altas: 13
- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](2026-12-29/instalaciones-runtime.md).
- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.
- [Dependencias](2026-12-29/dependencias.md) · [Repos hijos](2026-12-29/repos-hijos.md) · [Infraestructura](2026-12-29/infra-observabilidad.md)

## 6. Señales de desvío
- **biopsia** · BIO-03: 1 catch vacío(s) nuevo(s)
- **biopsia** · BIO-06: 3 catch vacío(s) nuevo(s)
- **biopsia** · BIO-25: 2 catch vacío(s) nuevo(s)
- **biopsia** · BIO-26: 6 catch vacío(s) nuevo(s)
- **biopsia** · BIO-28: 1 catch vacío(s) nuevo(s)
- **dependencias** · 1 críticas y 13 altas
- **configuración** · variable nueva sin documentar: ESTUDIO_IA
- **configuración** · variable nueva sin documentar: ESTUDIO_ENABLED
- **configuración** · variable nueva sin documentar: ESTUDIO_NAVEGADOR_URL
- **configuración** · variable nueva sin documentar: ESTUDIO_NAVEGADOR_TOKEN
- **configuración** · variable nueva sin documentar: TOPE_TOKENS_DIA
- **configuración** · variable nueva sin documentar: CHATS_SEMANALES
- **configuración** · variable nueva sin documentar: LIBRO_ARCHIVO
- **configuración** · variable nueva sin documentar: TENANT_CAPABILITY_BUNDLES
- **configuración** · variable nueva sin documentar: AGENTE_REVISION
- **api** · 47 endpoint(s) nuevos, 0 retirados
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
