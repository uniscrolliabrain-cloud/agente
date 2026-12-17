# MT13 — Polimorfismo, confianza y entorno operativo Android

Quince fuentes recuperadas; lectura focal de experiencia, stack y arquitectura, lectura completa de ficha 44. Género: brainstorming histórico, no prueba de implementación. Fecha individual no verificada salvo ficha 44 (24–25 noviembre 2026). Familia 01 visión e investigación; subfamilia UX disruptiva. Originales intactos.

| Original | Blob SHA | Paper | Tratamiento |
|---|---|---|---|
| [30-aprendizaje-por-correcciones-explicitas](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/30-aprendizaje-por-correcciones-explicitas.md) | `7525ed1791b0c1188dacf56251cefb4d564a4537` | P120 | Nuevo candidato |
| [31-periferia-de-atencion](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/31-periferia-de-atencion.md) | `ac4d92a0243d8132eea9ccdc65ae62310c821e0f` | P113 | Complemento de computación ambiental; no crear ID paralelo |
| [32-componentes-polimorficos](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/32-componentes-polimorficos.md) | `b828f852a50d46253b76638a2d9d85733d564587` | P121 | Nuevo candidato |
| [33-bifurcaciones-visuales-de-decisiones](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/33-bifurcaciones-visuales-de-decisiones.md) | `ca2aa47cf501faf589381a8d0600f3af360a02a8` | P122 | Nuevo candidato |
| [34-adaptacion-por-friccion-observable](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/34-adaptacion-por-friccion-observable.md) | `1effc1d9217438f72de8ac13e42c0a0cfcd9e7e8` | P123 | Nuevo candidato |
| [35-gestos-semanticos-universales](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/35-gestos-semanticos-universales.md) | `f33f7292f17f444115c34021965ff7503a318b89` | P124 | Nuevo candidato |
| [36-perspectivas-simultaneas-por-rol](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/36-perspectivas-simultaneas-por-rol.md) | `5c12da3456843db1f8dd6913c5b99e5a6c9567c2` | P125 | Nuevo candidato |
| [37-interfaz-de-confianza-graduada](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/37-interfaz-de-confianza-graduada.md) | `051e45f5b4bbe888d2fec62eca2b3740e917fe4e` | P101 | Complemento de procedencia por campo y P118; estados verificado, inferido, obsoleto |
| [38-experiencias-portables-entre-tenants](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/38-experiencias-portables-entre-tenants.md) | `98cfc4c5f1a03b855a07013c81faa1b6fd14428b` | P126 | Nuevo candidato |
| [39-optimizacion-de-ux-mediante-experimentos](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/39-optimizacion-de-ux-mediante-experimentos.md) | `49c2be643ac3389b175a7c59601010ec491ece1c` | P094 | Complemento experimental de UX reversible y P091 |
| [40-branding-contextual-multitenant](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/40-branding-contextual-multitenant.md) | `3c7aa56aa3acedda7be9287b8640323ae4ced395` | P127 | Nuevo candidato |
| [41-narrativa-operacional-con-recibos](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/41-narrativa-operacional-con-recibos.md) | `c21029bec37a459112977509942eafb7a7266a59` | P008 | Complemento de narrativa verificable y P069; no anticipar éxito |
| [42-microtarjetas-ui-orientadas-a-mision](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/42-microtarjetas-ui-orientadas-a-mision.md) | `4c9181bc8c03d59766a15dbb6851de0ace8315e3` | P128 | Nuevo candidato |
| [43-interoperabilidad-a2ui-con-vistas-existentes](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/43-interoperabilidad-a2ui-con-vistas-existentes.md) | `c43fe5ace780dbd251165786c9a503fa9790165d` | P129 | Nuevo candidato |
| [44-agntiapro-launcher-android](../docs/FUTURO-BRAINSTORM-UX-DISRUPTIVO/capacidades/44-agntiapro-launcher-android.md) | `f24f073ea63cb403cb282f71fd402a517137c2aa` | P130 | Nuevo candidato |

## Combinaciones
- P121+P124+P129: gramática visual portable, gestos y vistas intercambiables con contratos validados.
- P120+P123+P094: adaptación corregible y experimental, sin inferir emociones ni competencia personal.
- P122+P119+P118: laboratorio empresarial de escenarios con navegación histórica y evidencia; separar simulación de producción.
- P130+P115+P108+P113+P127: entorno operativo Android ambiental y reversible. Control de otras apps es capacidad separada, requiere autorización y mecanismo compatible; HOME por sí solo no lo concede.

## Recuperación precisa del mandato Android
La ficha 44 distingue app normal, AgntiaPro HOME empresarial y AgntiaGo personal/familiar. AgntiaGo se planteó como prestación incluida para usuarios elegibles de empresas cliente, no suscripción B2C separada. Rol HOME independiente del modo interno; restauración del launcher externo desde ajustes; separación personal/familiar/empresa de sesiones, cachés, memorias y permisos. La elegibilidad comercial no concede acceso empresarial a datos privados. Familiares, exportación, retención y pérdida de elegibilidad quedan abiertos. No root ni cambio silencioso de HOME. Kotlin/Compose y Capacitor son candidatos, no implementación acreditada. No asumir vigencia comercial actual sin cotejar decisiones posteriores. Pruebas propuestas: revocación, reinicio, offline, consumo, accesibilidad, salida segura y aislamiento. Referencia complementaria: docs/futuro/android-private-beta/LAUNCHER-AGNTIAPRO.md, pendiente de lectura.

## Estado de cobertura
Fichas 01–44 revisadas al menos focalmente entre MT10–MT13; cuatro fuentes de este lote amplían conceptos existentes sin asignar IDs nuevos. La deduplicación retrospectiva del catálogo general sigue pendiente. No se ha contrastado novedad científica, licencias, mercado ni código vivo. Los productos son candidatos de empaquetado.

## Papers
| ID | Concepto | Diferencial candidato |
|---|---|---|
| P120 | Aprendizaje de preferencias por corrección explícita | Corrección revisable y reversible, sin inferir permisos |
| P121 | Polimorfismo de representación sobre identidad común | Tabla, mapa, grafo y cronología comparten datos autorizados |
| P122 | Bifurcación visual de escenarios empresariales | Escenarios aislados comparables sin mutar producción; relacionado con P058 |
| P123 | Adaptación por fricción sin inferencia emocional | Modo guiado ante errores observables y control manual |
| P124 | Gestos como propuestas de operaciones tipadas | Arrastrar entidad a target expresa intención, no ejecución automática |
| P125 | Perspectivas simultáneas de misión por rol | Misma misión con proyecciones distintas y control de divulgación |
| P126 | Portabilidad de experiencias sin datos empresariales | Exportar manifiestos de layout e importar con validación local |
| P127 | Identidad de marca como proyección declarativa | Tokens y marca por empresa sin bifurcar componentes ni permisos |
| P128 | Compresión semántica del contexto visual para Fast | Proyectar selección y misión con pocos tokens sin DOM completo; relacionado con P006 y P069 |
| P129 | Interoperabilidad de vistas mediante adaptadores certificados | Traducir ViewSpec a representación declarativa sin transferir autoridad |
| P130 | Entorno operativo Android reversible de tres modos | App convencional, HOME empresarial y dominio personal/familiar sobre un runtime común |

## Marketplace
| ID | Formato | Producto | Paper |
|---|---|---|---|
| M288 | Boilerplate | Registro de preferencias corregibles | P120 |
| M289 | Template / SOP / pruebas según ficha | SOP de revisión de feedback | P120 |
| M290 | Boilerplate | Adaptador de vistas polimórficas | P121 |
| M291 | Template / SOP / pruebas según ficha | Pruebas de equivalencia de proyecciones | P121 |
| M292 | Boilerplate | Lienzo de escenarios aislados | P122 |
| M293 | Template / SOP / pruebas según ficha | Template de comparación de decisiones | P122 |
| M294 | Boilerplate | Selector de asistencia por errores | P123 |
| M295 | Template / SOP / pruebas según ficha | Matriz de señales y falsos positivos | P123 |
| M296 | Boilerplate | Registro de gestos semánticos | P124 |
| M297 | Template / SOP / pruebas según ficha | Pruebas de autorización y alternativa por teclado | P124 |
| M298 | Boilerplate | Proyector de misión por rol | P125 |
| M299 | Template / SOP / pruebas según ficha | Matriz de divulgación por actor | P125 |
| M300 | Boilerplate | Exportador de layouts sin datos | P126 |
| M301 | Template / SOP / pruebas según ficha | SOP de importación y certificación | P126 |
| M302 | Boilerplate | Motor de tokens de marca por tenant | P127 |
| M303 | Template / SOP / pruebas según ficha | Template de identidad portable | P127 |
| M304 | Pipeline | Pipeline de contexto visual a microtarjeta | P128 |
| M305 | Template / SOP / pruebas según ficha | Suite de relevancia y latencia | P128 |
| M306 | Boilerplate | Adaptador declarativo de vistas | P129 |
| M307 | Template / SOP / pruebas según ficha | Suite de equivalencia y rechazo de componentes | P129 |
| M308 | Campaña | Campaign kit de launcher reversible | P130 |
| M309 | Template / SOP / pruebas según ficha | Template de aislamiento de modos y elegibilidad | P130 |
