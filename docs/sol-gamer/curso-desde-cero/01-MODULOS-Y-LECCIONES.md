# Módulos y micro-lecciones — desde cero y leer código Roblox

24 misiones, cada una micro reel: gancho de Gonzo, una idea, final jugable. Tarjeta rack completa de cada misión en `tarjetas-rack/`.

## Módulo 1 — El mapa de Roblox Studio
Dónde vive cada cosa antes de tocar código. Con fotos de Roblox Studio dentro de la app, aunque aún no lo use en Windows.

1. **Explorer: el árbol del juego** — Workspace, Players, Lighting, ReplicatedStorage. Todo objeto cuelga de algo. Juego: encuentra el tesoro escondido en el árbol.
2. **Properties: los subs de cada objeto** — tamaño, color, Anchored, CanCollide. Las Properties son el rack de subs del objeto. Juego: plataforma fantasma que se atraviesa.
3. **Workspace y el mundo físico** — Parts, Models, SpawnLocation, gravedad. Juego: dado gigante que cae por la montaña.
4. **Dónde vive el código** — ServerScriptService (servidor), StarterPlayerScripts y StarterCharacterScripts (jugador), ReplicatedStorage (compartido). Juego: tres cajones, ¿dónde va cada script?

## Módulo 2 — Leer un script sin miedo
Anatomía de un script Luau real, pequeño y suyo.

5. **Mi primer script: print y variables** — `local velocidad = 16`, tipos: número, texto, true/false. Juego: botón mágico que habla.
6. **Funciones: recetas con nombre** — definir, llamar, parámetros y return. Juego: máquina de hacer dragones pequeños.
7. **Eventos: cuando pasa algo** — `Touched`, `MouseClick`, `PlayerAdded`, conectar con `:Connect()`. Juego: suelo que da puntos al pisarlo.
8. **Leer de arriba abajo** — orden de ejecución, comentarios `--`, nombres que se entienden, buscar dónde nace cada variable. Juego: detective, ¿qué línea hace que saltes más?

## Módulo 3 — Decidir y repetir
Las reglas del juego escritas en Luau.

9. **Condicionales: si pasa esto, haz esto** — `if / then / else`, comparaciones `==`, `>`, `<`. Juego: puerta que solo se abre con la llave.
10. **Bucles: repetir sin copiar** — `for` con contador, `while`, `task.wait()`. Juego: lluvia de monedas cada segundo.
11. **Estados: el juego recuerda en qué punto está** — jugando, ganado, esperando; temporizadores. Juego: suelo es lava con cuenta atrás.
12. **Plataformas que desaparecen** — juntar evento + condición + bucle + tiempo. Juego: obby inteligente de tres plataformas.

## Módulo 4 — Datos que se guardan
Tablas, módulos y puntuación que sobrevive.

13. **Tablas: mochilas de datos** — listas `{ }`, recorrer con `ipairs`, diccionarios clave-valor. Juego: inventario de criaturas.
14. **Módulos: código que se reutiliza** — ModuleScript, `require`, una tabla que devuelve funciones. Juego: caja de herramientas de poderes.
15. **Leaderstats: tu puntuación arriba** — carpeta leaderstats, IntValue, sumar monedas. Juego: cazatesoros con marcador.
16. **Guardar de verdad** — idea de DataStore, qué se guarda y cuándo, sin montar aún el sistema entero. Juego: tu mascota te espera mañana (simulado en su mundo).

## Módulo 5 — Cliente y servidor
La idea que separa a un profesional de un aficionado.

17. **Quién es quién** — servidor manda en el mundo común, cliente es el móvil/PC de cada jugador. Juego: dos pantallas, una verdad.
18. **LocalScript contra Script** — dónde corre cada uno y por qué importa. Juego: linterna que solo ves tú / sol que ven todos.
19. **RemoteEvents: mensajes entre mundos** — cliente pide, servidor decide y responde. Juego: botón de comprar que pide permiso.
20. **El servidor no se fía** — exploits, validar en servidor, nunca creer el dinero que dice el cliente. Juego: el tramposo que pide un millón.

## Módulo 6 — Director de IA y detective de bugs
Programar con IA sin depender ciegamente de ella. Leer código ajeno seguro.

21. **Prompt que se puede revisar** — pedir código pequeño, con nombres claros y comentarios; una mecánica por prompt. Juego: pide, lee, acepta o devuelve.
22. **Revisar lo que escribió la IA** — buscar eventos, variables y dónde toca datos; ¿hizo lo pedido o algo más? Juego: caza la línea sospechosa.
23. **Debugging sin llorar** — Output, errores rojos, print de detective, cambiar una cosa cada vez. Juego: velocidad 200 y a arreglarlo.
24. **Leer código ajeno seguro y publicar** — solo fuentes aprobadas, si no lo sabes leer no lo pegas, licencias y nombre propio; cierre: preparar su juego para el día Windows y Roblox Studio. Juego: ceremonia de autor.
