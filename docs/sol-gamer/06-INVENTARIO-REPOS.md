# 06 · Inventario de repos (verificado solo lectura por Muse, 2026-12-30)

Tres repos con papeles escritos en `Agntia-gaming/00-EMPIEZA-AQUI.md`: gaming cómo se hace, world el mundo, `agente` la app. Repos: `uniscrolliabrain-cloud/agente`, `uniscrolliabrain-cloud/agntia-world` privado, `uniscrolliabrain-cloud/Agntia-gaming` (A mayúscula exacta).

## Tenant Sol World en `agente` (hecho según docs del repo)

Documentado en `docs/manual/ESPACIO-JUEGOS.md` y `docs/pendientes/SOL-WORLD.md`.

- Empresa `juego`, misma instalación/base, datos separados, dueño y colaborador; lista cerrada, resto 403 (`apps/server/src/juego.ts`).
- Alta solo fundador desde Ajustes: `POST /api/juego`, `apps/web/src/components/JuegoSettings.tsx`.
- Interfaz oscura propia: `apps/web/src/juego/`, `Casa.tsx`, `Pantallas.tsx`, `Piezas.tsx`.
- Chat familia y conectados: `GET /api/juego/casa`, `apps/server/src/juego-casa.ts`.
- Maya cole/acompaña y Gonzo enseña a programar: `apps/server/src/juego-gonzo.ts`; Maya hilo `laia`, Gonzo hilo `lucas`; carácter editable por quien dirige.
- Límites de menor antes del modelo: `apps/server/src/juego-cuidado.ts`; falta revisar salida Maya/Gonzo.
- Maya dibuja: `apps/server/src/juego-imagen.ts`, `GET /api/juego/casa/dibujos/:hilo`; falta probar modelo real y revisar imagen.
- Avisos campana, chats leídos por dueño, pruebas de filtración 29 dic sin fugas (`tests/juego.test.ts`, `tests/juego-imagen.test.ts`); queda `PUT /api/threads/:id` y no activar `COGNITION_V2`.
- Solo abre Maya, Gonzo, juego, Agntia Code y Mi espacio (Drive/documentos/hojas/PDF/perfil). Correo cerrado. Colaborador no borra conversaciones. Suspender empresa `juego` corta a ambos.
- Plan: crear juego Roblox prepara encargo a Gonzo, guardar/publicar no hecho; Gaming Factory Roblox Luau/Rojo/Open Cloud en `SOL-WORLD.md` punto 5, clave solo servidor, publicar con sí de quien dirige.

## Agntia Code en el juego

- Puente propio obligatorio `CODE_BRIDGE_URL_JUEGO` / `CODE_BRIDGE_TOKEN_JUEGO` en `apps/server/src/juego.ts`; sin variables responde 503. Separación: otro proceso, usuario sistema, carpeta y llave; nunca puente del fundador; pendiente comprobar desde dentro que no lee Agntia.
- Blender desde Code escrito (`docs/pendientes/JUEGO-RELEVO.md`, `scripts/juego/`, Blender 4.5 headless, `blender-fotos`), falta probarlo allí. Editor de vídeo declarado listo en `Agntia-gaming/STACK.md`, no verificado ejecutando.
- Estudio de Code citado por GPT: `apps/server/src/code/estudio/estudio.ts`, `EstudioPanel.tsx`, herramientas de escena/personajes/motion/imagen/vídeo/música/guiones/pizarra/mediateca/proyectos/cola.

## Juego Gran Mundo en `agente` (hecho en main según relevo)

- Entrada `apps/web/src/workspaces/world-studio-v1/live/WorldStudio.tsx`, `entrada.ts`; pantalla/charla/órdenes `live/GranMundo.tsx`; motor PlayCanvas `live/open-engine.ts`; mundo abierto 4×4 km, trozos y streaming `live/worldgen.ts`, `live/streaming.ts`, `GRAN_MUNDO.md`.
- Personajes IA, misiones, sonido, voces, coop dos: `live/characters.ts`, `quests.ts`, `sound.ts`, `voices.ts`, `coop.ts`. Cerebro servidor y salas: `apps/server/src/worlds.ts`, `game-room.ts`, `/api/mundos`, `/api/mundos/personaje`.
- Figuras Alfonso, Sol, Laia, Robot, motos, coche volador: `personas.ts`, `live/figura-hecha.ts`, `starter/`. Herramientas: `scripts/juego/abre.mjs`, `guarda.mjs`, `banco.mjs`, `figura.mjs`, `moto.mjs`, `muros.mjs`.
- Falta según relevo: ruedas de motos giren, sala academia mejor, jardín GLB, despachos oficina abiertos, ver acompañantes entre dos móviles, probar móvil/voces/cerebro y sala de dos con dos móviles.

## Repo `agntia-world`

Canon y campaña sencilla con Sol desde 2026-12-24; documentación de arranque, todavía sin código en ese repo según `campana/README.md`. Zonas: `campana/` (visión, MVP y pasos), `arquitectura/` (bibliotecas/composición, mundo JSON/exportación), `interfaz/interfaz-movil-y-pc.md`, `infra/servidor-linux-docker.md`, `juego/` (primer mundo ciudad-bosque, personajes IA, jugar en familia, `juego/habitantes/`), `docs/gonzo/`, `docs/world-computer/`, `docs/claude/`, `futuro/` aparcado, `catalog/`, `assets/`, `conversaciones/`, `GPT/`. Regla: software normal open source, nada kernel/empresarial, sencillo ligero divertido, móvil manda, servidor no renderiza.

## Repo `Agntia-gaming`

Fábrica de juegos y estudio de cine digital; fase 0, 2 de 51 pasos, juego sin cambiar según `CONTROL.md`. Zonas: `CONTROL.md`, `00-EMPIEZA-AQUI.md`, `planes/PLAN.md`, plan 10 fases, mediateca (`mediateca/MEDIATECA.md`, `FALTAN.md`, `DESCARGAS.md`, `fuentes.json`), recetas/pipelines/SOPs/plantillas/prompts/montaje, equipo (`equipo/EQUIPO.md`, `UTENSILIOS.md`, 6 puestos y 10 skills), `STACK.md` (PlayCanvas/React/TS, WebRTC, Blender plantillas, Pocket TTS declarados listos; Colyseus/TRELLIS/FLUX dormidos; Kimodo/Stable Audio/ACE-Step por probar), plantillas Blender. Pendiente inmediato según CONTROL: Alfonso leer plan, poner repo privado, medir juego en móvil; copia de seguridad del servidor antes de tocar.

## Servidor (dato Alfonso vía GPT)

6 núcleos, 11 GB RAM, 290 GB disco, Blender 4.5.18 LTS headless funcionando, Python 3.11.2, Node/npm/pnpm/yarn, Claude Code y Codex; render Blender CPU.

## Conexión para trabajar (Muse)

Lo vivo jugable está en `agente` tenant `juego` más Gran Mundo. `agntia-world` aporta canon, habitantes y campaña sencilla. `Agntia-gaming` aporta fábrica, mediateca, recetas y plan. Agntia Code es la herramienta de construcción, pero en Sol World necesita puente aislado propio antes de conectar.
