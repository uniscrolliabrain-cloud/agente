# Informe diario de dirección · 2027-01-01
Generado: 2027-01-01T11:43:43.381Z · SHA: f7f7d58f886ab15ab3f15f23342e52c76ae256b7 · Run: 53131376774

## 1. Estado ejecutivo
| Ámbito | Evidencia |
| --- | --- |
| Gates | 12/13 |
| Tests | TAP completo · pasan 3390 · fallan 0 |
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
| P0 | Restaurar conexión autorizada con producción | [runtime](2027-01-01/runtime.md) |
| P0 | Evaluar vulnerabilidades críticas | [dependencias](2027-01-01/dependencias.md) |
| P1 | Revisar gate lint (biome) | [auditorias](2027-01-01/auditorias.md) |
| P1 | Reconciliar archivos compartidos por campañas | [campanas](2027-01-01/campanas.md) |
| P1 | Completar observación de repos hijos | [repos-hijos](2027-01-01/repos-hijos.md) |
| P1 | Recuperar evidencia de consumo y recibos | [consumo-recibos](2027-01-01/consumo-recibos.md) |
| P1 | Recuperar evolución de la empresa | [empresa-evolucion](2027-01-01/empresa-evolucion.md) |
| P1 | Recuperar evidencia del circuito determinista | [circuito-determinista](2027-01-01/circuito-determinista.md) |
| P1 | Verificar métricas de producción | [infra-observabilidad](2027-01-01/infra-observabilidad.md) |

## 3. Desarrollo, campañas y convergencia
- Commits recientes en el SHA observado (últimas 24 h): 153
- Ramas activas observadas: 8
- Archivos en colisión: 1
- Agentes con entregas catalogadas (histórico, no entregas de ayer): 0
- Convergencias con pendientes: 0
- Ramas con conflictos: 0
- [Código](2027-01-01/codigo.md) · [Campañas](2027-01-01/campanas.md) · [Convergencias](2027-01-01/convergencias.md)

## 4. Empresas, agentes y negocio
- [Circuito determinista](2027-01-01/circuito-determinista.md)
- [Runtime](2027-01-01/runtime.md) · [Evolución](2027-01-01/empresa-evolucion.md) · [Consumo y recibos](2027-01-01/consumo-recibos.md)

## 5. Seguridad, instalaciones e infraestructura
- Vulnerabilidades críticas: 1 · altas: 13
- Instalación efectiva en producción de todos los hijos: NO_VERIFICADO. [Evidencia del API](2027-01-01/instalaciones-runtime.md).
- Recepción efectiva de Grafana, Sentry y OTLP: NO_VERIFICADO por esta vista.
- [Dependencias](2027-01-01/dependencias.md) · [Repos hijos](2027-01-01/repos-hijos.md) · [Infraestructura](2027-01-01/infra-observabilidad.md)

## 6. Señales de desvío
- **biopsia** · BIO-25 Computer, sandboxes y ejecución remota: 2 fichero(s) nuevo(s) sin importadores
- **biopsia** · BIO-25: 2 catch vacío(s) nuevo(s)
- **biopsia** · BIO-26 Agntia Code y motores de programación: 1 fichero(s) nuevo(s) sin importadores
- **biopsia** · BIO-26: 9 catch vacío(s) nuevo(s)
- **arquitectura** · 2 ciclo(s) de imports nuevo(s)
- **dependencias** · 1 críticas y 13 altas
- **configuración** · variable nueva sin documentar: CODE_APP_ROOT
- **configuración** · variable nueva sin documentar: VER
- **configuración** · variable nueva sin documentar: CLIPS_FFMPEG
- **configuración** · variable nueva sin documentar: CODE_JUEGO
- **configuración** · variable nueva sin documentar: AGNTIA_RENDER_URL
- **configuración** · variable nueva sin documentar: AGNTIA_RENDER_KEY
- **configuración** · variable nueva sin documentar: AGNTIA_RENDER
- **api** · 51 endpoint(s) nuevos, 1 retirados
- **campañas** · 1 archivos de código tocados por varios PR activos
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
