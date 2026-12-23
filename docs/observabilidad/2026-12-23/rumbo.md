# Rumbo frente a la hoja de ruta
Generado 2026-12-23T10:34:35.546Z · main `144f4b658`

Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).

| Horizonte | Commits 1 d | Commits 7 d | Líneas 7 d | % del trabajo 7 d | Commits 30 d |
| --- | --- | --- | --- | --- | --- |
| Fundamentos | 2 | 12 | 310 | 1 % | 293 |
| Capacidad operativa | 0 | 4 | 30 | 0 % | 169 |
| Empresa | 8 | 30 | 6255 | 20 % | 158 |
| Experiencia | 24 | 152 | 24017 | 76 % | 550 |
| Uso interno y observación | 1 | 8 | 98 | 0 % | 78 |
| Evolución cognitiva | 2 | 19 | 752 | 2 % | 231 |

## Equilibrio código, pruebas y documentación (líneas cambiadas)
| Ventana | Commits | Código | Tests | Docs | Tests por cada 100 de código |
| --- | --- | --- | --- | --- | --- |
| 1 día | 36 | 5761 | 886 | 130 | 15 |
| 7 días | 766 | 71921 | 6166 | 8547 | 9 |
| 30 días | 4394 | 312167 | 39299 | 1019146 | 13 |

## Horizontes sin ningún commit en 30 días · 0
- ninguno

## Commits de código sin pruebas (7 días) · 387
- `4efeb0220` web: sin barra superior en el móvil, menú y tuerca flotan en todas las pantallas
- `a4ddbd648` web: en el móvil el chat ocupa toda la pantalla y los iconos flotan encima
- `b5fd2f48b` revert(web): retira el pop de los bloques y vuelve a la cascada anterior
- `4d133c648` feat(web): MOTION_V5, los bloques se presentan con un pop en orden de lectura
- `06ea4b5ca` feat(web): MOTION_V4, cascada en dominó de entrada y salida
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
