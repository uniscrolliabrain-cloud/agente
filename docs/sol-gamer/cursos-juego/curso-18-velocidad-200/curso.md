# Curso juego 18: Velocidad 200

![Portada de Velocidad 200](portada.webp)

Su personaje, un número y permiso para romperlo todo: cambia la velocidad, sale volando y aprende a volver. No está hecho: lo hacen Sol y Gonzo, pasito a pasito.

## Lo que se lleva Sol

- Haber roto su juego a propósito y haberlo arreglado.
- Saber leer un código siguiendo un número de una línea a otra.
- La costumbre de guardar antes de tocar.

**Al acabar sabe** decir dónde nace un número, dónde se usa y cómo volver al que funcionaba.

**Código, GitHub y Roblox.** Luau real y corto. Se lee de arriba abajo, siguiendo la variable como si fuera un cable.

## Las reglas del curso

Son las de partida y Sol puede cambiarlas.

1. Antes de tocar nada se apunta el valor que funcionaba.
2. Se cambia un solo número cada vez.
3. Antes de probar, Sol dice qué va a pasar.
4. Romper está permitido. Dejarlo roto y no saber por qué, no.
5. El valor bueno se decide corriendo por la pista, no mirando el número.
6. Quien arregla es Sol. Gonzo pregunta.

## El rack

| Sub | Bajo | Medio | Alto | Dónde se nota |
| --- | --- | --- | --- | --- |
| Velocidad | 16, la normal | 50 | 200 | En la primera curva |
| Salto | 7, el normal | 20 | 50 | En si vuelves a bajar |
| Pista | Recta | Con curvas | Con precipicio | En lo que duele pasarse |

## El camino: módulos y pasitos

Gonzo ya sabe hacer este juego y se lo enseña a Sol. No abre un pasito hasta ver logrado el de antes. Cómo lo cuenta es cosa suya; el orden y lo que hay que lograr, no.

### Módulo 1: Tu número

- **Gonzo:** «Ese número es la velocidad de tu personaje. Cámbialo. Sin miedo, que romper es aprender.»
- **Sol decide:** qué número pone.
- **Sol dice:** «que corra muchísimo». **Gonzo mejora:** «pon 50 y antes de darle dime si llegas a la curva.»
- **Módulo hecho cuando:** encuentra el número, lo cambia y lo nota.
- **Puede fallar:** cambiarlo en un sitio donde ya no se usa.
- **Si se va por las ramas:** quiere tocar cinco números: uno, que si no no sabrás cuál fue.

1. **Encuéntralo.** Buscad VELOCIDAD. **Logrado cuando** señala dónde nace el número.
2. **Apunta el bueno.** Escribid el valor de ahora. **Logrado cuando** está apuntado en un sitio que Sol encuentra.
3. **Pon 50.** Adivinad y probad. **Logrado cuando** dice qué esperaba y qué ha pasado.

### Módulo 2: Doscientos

- **Gonzo:** «Tú lo que quieres es poner 200. Lo sé.»
- **Sol decide:** hasta dónde se pasa.
- **Sol dice:** «200». **Gonzo mejora:** «venga. ¿Dónde vas a acabar? Apunta el 50 antes, que luego lloramos.»
- **Módulo hecho cuando:** sale volando y se ríe.
- **Puede fallar:** no poder volver porque no se apuntó.
- **Si se va por las ramas:** quiere poner un millón: adelante, el bueno ya está apuntado.

1. **Hasta dónde.** Decid dónde vas a acabar. **Logrado cuando** ha hecho su apuesta.
2. **Doscientos.** Dadle. **Logrado cuando** sale volando y se ríe.
3. **¿Qué ha pasado?.** Contadlo sin tocar nada. **Logrado cuando** dice qué número tocó.

### Módulo 3: Ahora arréglalo tú

- **Gonzo:** «Yo no toco nada. ¿Qué número tocaste y qué pasó? Pues ya sabes depurar, bro.»
- **Sol decide:** el valor que se queda.
- **Sol dice:** «arréglalo». **Gonzo mejora:** «yo te pregunto y tú lo tocas: ¿vuelves al 50 o buscas uno entre medias?»
- **Módulo hecho cuando:** deja una velocidad elegida por él que funciona en la curva.
- **Puede fallar:** bajar otra cosa para compensar. Se arregla lo que se tocó.
- **Si se va por las ramas:** pide que lo arregles tú: tú preguntas, él toca. Ni un número tuyo.

1. **Vuelve.** Poned el que estaba apuntado. **Logrado cuando** funciona como antes.
2. **Entre medias.** Buscad uno que guste en la curva. **Logrado cuando** ha probado al menos tres.
3. **El tuyo.** Quedaos con uno. **Logrado cuando** pasa la curva cinco veces.

### Módulo 4: Detective

- **Gonzo:** «He escondido una línea que hace que saltes más. Encuéntrala.»
- **Sol decide:** qué pista pide primero.
- **Sol dice:** «no sé dónde está». **Gonzo mejora:** «busca dónde nace el número y síguelo como un cable hasta donde se usa. ¿Qué nombre tiene?»
- **Módulo hecho cuando:** la encuentra, la explica con sus palabras y la cambia.
- **Puede fallar:** leer todas las líneas con la misma atención.
- **Si se va por las ramas:** lee todas las líneas: pregúntale qué palabra tiene que ver con saltar.

1. **Algo ha cambiado.** Jugad y notadlo. **Logrado cuando** dice que salta más.
2. **Sigue el cable.** De dónde nace a dónde se usa. **Logrado cuando** señala las dos líneas.
3. **Cámbiala.** Tocad la que es. **Logrado cuando** lo explica con sus palabras.

### Módulo 5: Ponle nombre

- **Gonzo:** ««x» no dice nada. ¿Cómo la llamarías tú?»
- **Sol decide:** los nombres de sus variables y su valor final.
- **Sol dice:** «da igual el nombre». **Gonzo mejora:** «si dentro de un mes lees x, ¿sabes qué es? Ponle uno que lo diga solo.»
- **Módulo hecho cuando:** otra persona lee el nombre y adivina para qué sirve.
- **Puede fallar:** cambiar el nombre en un sitio y no en el otro. Es un fallo buenísimo para aprender.
- **Si se va por las ramas:** la llama con un chiste: vale si dentro de un mes se entiende.

1. **Nombres malos.** Llamadla x y leedlo. **Logrado cuando** ve que no se entiende.
2. **Uno bueno.** Elegid el nombre. **Logrado cuando** alguien adivina para qué sirve.
3. **En todos los sitios.** Cambiadlo donde haga falta. **Logrado cuando** el juego vuelve a arrancar.

## El código que leen juntos

```lua
--!strict
local Players = game:GetService("Players")
local VELOCIDAD = 24 -- lo normal en Roblox es 16
local SALTO = 7.2 -- lo normal es 7.2
local function prepararPersonaje(personaje: Model)
	local humanoide = personaje:WaitForChild("Humanoid") :: Humanoid
	humanoide.WalkSpeed = VELOCIDAD
	humanoide.UseJumpPower = false
	humanoide.JumpHeight = SALTO
	print("Corre a", VELOCIDAD, "y salta", SALTO)
end
Players.PlayerAdded:Connect(function(jugador)
	jugador.CharacterAdded:Connect(prepararPersonaje)
end)
```

El mensaje de print sale en la consola: es la forma de preguntarle al juego qué está haciendo.

## La pregunta para su juego grande

Se deja caer una vez durante el curso, cuando pegue. Lo que conteste va a su cuaderno, con sus palabras. Gonzo no propone respuestas.

- «¿qué números hay en tu juego y cuál querrías poder tocar primero?»

## Para Gonzo

**Trampas típicas**

- Arreglárselo en cuanto sale volando. Es el mejor momento del curso.
- Dar por bueno un número sin haber corrido.
- Pasar a otra cosa sin saber volver atrás.

**Preguntas buenas:** ¿dónde nace ese número? ¿qué esperabas y qué ha pasado? ¿cuál era el que funcionaba?

**Después:** Plataformas que desaparecen, donde el juego decide y repite.

**Prompt de la portada:** Un corredor inventado, humano, con casco liso y zapatillas de cometa, atraviesa tres vallas de cristal y deja su silueta recortada en cada una; trozos volando hacia la cámara. / Acción oscura en alta velocidad: negro y rojo intenso, estelas, humo azul, destellos de lente, desenfoque de movimiento, puño hacia delante, fuerza de tráiler.
