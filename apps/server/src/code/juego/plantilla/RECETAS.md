# Recetas para juegos pequeños

Lo que ya sabemos que funciona. Usa solo la receta que haga falta para el encargo.

- **Bucle:** `requestAnimationFrame` y tiempo entre pasos (`dt`) con tope de 0,05 s. Nunca muevas por fotograma: en un móvil rápido iría al doble.
- **Rack:** los números que se notan (velocidad, salto, tiempo entre enemigos) van juntos en `RACK`, arriba del todo, con nombres en español.
- **Dedo:** `pointerdown`, `pointermove` y `pointerup` sirven para dedo y ratón. Botones de 56 px o más, abajo a los lados. Añade también flechas y WASD.
- **Pantalla:** vuelve a medir en `resize`. El juego tiene que verse de pie y tumbado.
- **Choques:** dos círculos se tocan si su distancia es menor que la suma de radios. Dos cajas, si se pisan en X y en Y. Con velocidad alta, reparte el paso en trozos.
- **Salto que gusta:** gravedad fuerte, margen de 0,1 s tras salir del borde y salto guardado 0,1 s antes de tocar suelo.
- **Que se note:** al acertar, un temblor de 0,1 s, unas partículas y un sonido. Sin eso todo parece muerto.
- **Sonido:** WebAudio, creado en el primer toque. Un `OscillatorNode` corto basta para saltos y monedas. Nada de archivos de fuera.
- **Dibujos:** formas con canvas, SVG dentro del archivo o emojis. Nada de direcciones de internet: el juego se abre sin red.
- **Estados:** inicio, jugando y final. Al perder, volver a jugar tiene que ser un toque.
- **Guardar:** no hay almacenamiento. El récord dura mientras el juego esté abierto.
- **3D sencillo:** WebGL directo o proyección propia en canvas. No hay librerías que cargar.
- **Roblox:** aquí no se ejecuta. Los scripts van en `roblox/server`, `roblox/client` o `roblox/shared`, acabados en `.luau`. No digas que están probados.
- **Roblox, puntos:** carpeta `leaderstats` en el jugador con `IntValue`, creada en el servidor al entrar (`PlayerAdded`).
- **Roblox, tocar:** `Touched` salta muchas veces. Guarda quién ha tocado y espera un poco antes de contar otra vez.

## Fallos típicos

- `localStorage` da error dentro de la ventana del juego: no lo uses.
- `alert`, `prompt` y `confirm` no salen: pinta el mensaje en el juego.
- Un `for` que borra elementos de la lista que recorre se salta uno: recórrela al revés.
- El audio no suena si se crea antes del primer toque.
