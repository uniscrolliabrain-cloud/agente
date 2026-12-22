# Rumbo frente a la hoja de ruta
Generado 2026-12-22T10:38:29.413Z · main `559ddd4c0`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 2 | 33 | 820 | 2 % | 291 |
| Capacidad operativa | 0 | 31 | 984 | 3 % | 169 |
| Empresa | 6 | 36 | 6003 | 18 % | 150 |
| Experiencia | 22 | 174 | 22238 | 66 % | 528 |
| Uso interno y observación | 0 | 40 | 2738 | 8 % | 77 |
| Evolución cognitiva | 2 | 33 | 682 | 2 % | 229 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 77 | 35943 | 254 | 306 | 1 |
| 7 días | 1089 | 70578 | 8143 | 16279 | 12 |
| 30 días | 4396 | 322179 | 38511 | 1022561 | 12 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 493
- `559ddd4c0` feat(web): MOTION_V3, dirección de escena y apertura de marca
- `24be0c7b6` feat(web): movimiento cinematográfico, materializar y disolver
- `4fd90ccb2` feat(web): MOTION_V1 en toda la interfaz, clara y oscura
- `5964cd0c9` feat(web): capa de movimiento MOTION_V1 con el canon de agntia-iamotion
- `7f95b4e99` chore(web): mover a WeLabs (apps/ui-lab/legacy/web) 109 archivos que la app no pinta
- `a94f85a6e` feat(web): modo personal abre todas las pantallas, Mi Empresa y Observabilidad
- `f9766cf26` style(web): oscuro en paneles de Inicio y Formación; tokens de tarjeta y dorado unificados
- `6fe3ffe0e` style(web): repaso del modo oscuro en Documentos, Apps, Tareas, Comunicaciones y Formación
- `f5d08cd4e` feat(web): sol y luna en Ajustes para cambiar entre claro y oscuro
- `e4b07e89a` style(web): modo oscuro con el mismo diseño que el claro (OSCURO_V3)
- `06aa28300` feat(web): joystick en el botón de LAIA y chats de ejemplo
- `d1337669e` style(web): Documentos, Analítica y Comunicaciones al estilo del Centro de mando
- `f424c2d74` fix(web): devolver tirador y reordenación del menú lateral
- `c56674daa` style(web): CLARO_V3 vuelve a la marca en sutil
- `4f8496553` MT02: elimina doble comprobación consecutiva de vigencia profesional en RAG
- `c15587232` MT02: reconciliación enumera identificadores sin clonar perfiles completos
- `20d2ed290` style(web): Centro de mando con el nuevo estilo claro (solo CSS)
- `fe24c3697` MT02: elimina hash inútil y canonicalizaciones repetidas del contexto profesional
- `03701788f` style(web): chat a pantalla completa con caja fina de una fila
- `d4d5e9d6b` style(web): Mi Empresa con una sola letra y cajones gris
- `4b3d1f577` style(web): emblema real en grises en la barra y menú lateral con tuerca flotante
- `d27ca300c` feat(web): chat como en los asistentes de IA, LAIA en línea y barra que se retira con el teclado
- `f87a337bc` style(web): capa CLARO_V3 con la estética clara aprobada
- `d19d4302d` Termux: control local de servicios y refresh discreto de WeLabs
- `6455c7e94` fix(welabs): la galería de Claude muestra primero el Top 10 (con las claras), más compacta y con cajones gris Spotify
- `5ae9870cb` feat(web): WeLabs dentro de la web en /welabs/, sin segundo puerto
- `9f825a0f5` feat(welabs): Top 10 V2 responsivo y táctil
- `e43d510e8` feat(welabs): top 10 V2 (5 claras + 5 oscuras), legibilidad tipo Spotify y hojas emergentes limpias
- `992a6bdbf` style(welabs): scoped spacious flat gateway with subtle brand accent
- `3f13924d5` style(welabs): simplify profile gateway into clean text-first menu
- `8b0b31c5e` feat(termux): expose existing WeLabs profile portal in real web
- `dba70da47` test(welabs): exercise all Claude screens and circular swipe in Chromium
- `d49fa0a51` test(welabs): expose catalog size for complete swipe regression
- `c990e9aa7` fix(welabs): validate studio return message and restore profile
- `e30c6e2cb` fix(welabs): studio returns to the real profile without demo navigation
- `a1cf71511` test(welabs): expose nonvisual screen identity for gesture QA
- `7f7ed1211` fix(welabs): local launcher opens canonical Termux web, not synthetic session
- `0299afa60` feat(welabs): open Claude and studio from real local profile without replacing session
- `4c7cb7359` feat(welabs): wire Claude gallery into existing lab router
- `bc39cf4fa` feat(welabs): immersive Claude swipe gallery
