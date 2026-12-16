# Observatorio de AgntiaPro

Informes diarios generados por `.github/workflows/observatorio.yml` en main. Cada carpeta es un día;
su README.md resume y lista las señales de desvío frente al día anterior.

## Último día: [2026-12-16](informes/2026-12-16/README.md)

main `410be41a` · 22 informes

Gates: 12/13 en verde · Tests: 1869 pasan, 0 fallan

## Señales de desvío · 34
- **biopsia** · BIO-02: pierde 1 fichero(s) de test que lo importaban
- **biopsia** · BIO-23 Repos hijos, SDK, paquetes y autoinstalación: 1 fichero(s) nuevo(s) sin importadores
- **biopsia** · BIO-28: `any` sube de 0 a 12
- **biopsia** · BIO-30 Observabilidad, telemetría y supervisión: 8 fichero(s) nuevo(s) sin importadores
- **biopsia** · BIO-30: `any` sube de 0 a 15
- **biopsia** · BIO-30: 4 catch vacío(s) nuevo(s)
- **arquitectura** · 2 ciclo(s) de imports nuevo(s)
- **dependencias** · 2 críticas y 26 altas
- **configuración** · variable nueva sin documentar: RESEND_BUSINESS_SENDERS
- **configuración** · variable nueva sin documentar: RESEND_WEBHOOK_SECRET
- **configuración** · variable nueva sin documentar: IAMOTION_ASSET_GRANTS
- **configuración** · variable nueva sin documentar: SALES_QUOTE_SNAPSHOTS
- **api** · 15 endpoint(s) nuevos, 1 retirados
- **campañas** · 95 archivos de código tocados por varios PR activos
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

## Informes
- [Circuito determinista: bus, JEV, thoughts y grafo](informes/2026-12-16/circuito-determinista.md)
- [Instalaciones efectivas observadas en API](informes/2026-12-16/instalaciones-runtime.md)
- [Infraestructura y exportadores de telemetría](informes/2026-12-16/infra-observabilidad.md)
- [Consumo, aprendizaje y recibos de negocio](informes/2026-12-16/consumo-recibos.md)
- [Evolución empresarial y métodos](informes/2026-12-16/empresa-evolucion.md)
- [Repositorios hijos: CI, releases y artefactos](informes/2026-12-16/repos-hijos.md)
- [Runtime desplegado: taller, censo, SOPs y alertas](informes/2026-12-16/runtime.md)
- [Mapa de convergencia del código](informes/2026-12-16/convergencias.md)
- [Gates y auditorías](informes/2026-12-16/auditorias.md)
- [Salud de las pruebas](informes/2026-12-16/tests-salud.md)
- [Biopsia diaria · 30 dominios](informes/2026-12-16/biopsia-diaria.md)
- [Arquitectura y fronteras](informes/2026-12-16/arquitectura.md)
- [Rumbo frente a la hoja de ruta](informes/2026-12-16/rumbo.md)
- [Campañas, PR y convergencias](informes/2026-12-16/campanas.md)
- [Desarrollo del código](informes/2026-12-16/codigo.md)
- [Higiene de ramas](informes/2026-12-16/ramas.md)
- [Superficie HTTP](informes/2026-12-16/api.md)
- [Configuración](informes/2026-12-16/configuracion.md)
- [Documentación viva](informes/2026-12-16/documentacion.md)
- [Superficies: real frente a demo](informes/2026-12-16/superficies.md)
- [Capacidades y repos hijos](informes/2026-12-16/capacidades.md)
- [Dependencias y vulnerabilidades](informes/2026-12-16/dependencias.md)

## Histórico
- [2026-12-16](informes/2026-12-16/README.md)
- [2026-12-14](informes/2026-12-14/README.md)
