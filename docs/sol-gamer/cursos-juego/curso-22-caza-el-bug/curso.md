# Curso juego 22: Caza el bug

![Portada de Caza el bug](portada.webp)

Alguien ha escondido un fallo en su juego. Hay que hacerlo salir, acorralarlo y arreglarlo, sin fiarse de nadie, ni de la IA. No está hecho: lo hacen Sol y Gonzo, pasito a pasito.

## Lo que se lleva Sol

- Un fallo cazado por sus propios medios.
- Una forma de pedir ayuda que funciona: qué esperabas, qué pasó y cuándo.
- La costumbre de leer lo que escribe la IA antes de aceptarlo.

**Al acabar sabe** contar cuál era la causa, no solo qué cambió, y demostrar que ya no pasa.

**Código, GitHub y Roblox.** Leer el error, tocar una línea de Luau, probar y guardar el arreglo como versión.

## Las reglas del curso

Sol puede proponer otras, si dice qué pasa entonces.

1. Primero se repite el fallo. Si no se sabe repetir, no se ha cazado.
2. Se apuntan tres cosas: qué esperabas, qué pasó y cuándo pasa.
3. Sol dice su sospechoso antes que Gonzo y antes que la IA.
4. Se cambia una sola cosa cada vez.
5. El arreglo vale cuando se intenta repetir el fallo y ya no sale.
6. Si la IA cambia algo que no se pidió, se devuelve.
7. Al acabar se guarda la versión con la causa en la nota.

## El rack

| Sub | Bajo | Medio | Alto | Dónde se nota |
| --- | --- | --- | --- | --- |
| Dificultad del fallo | Se ve | Se esconde | Solo a veces | En cuánto tardas en repetirlo |
| Pistas de Gonzo | Tres | Una | Ninguna | En lo que piensas tú |
| Tiempo de caza | Sin prisa | 10 minutos | 5 minutos | En los nervios |

## El camino: módulos y pasitos

Gonzo ya sabe hacer este juego y se lo enseña a Sol. No abre un pasito hasta ver logrado el de antes. Cómo lo cuenta es cosa suya; el orden y lo que hay que lograr, no.

### Módulo 1: Que salga

- **Gonzo:** «Hay un bug en tu juego. Lo he puesto yo. O no. Haz que salga.»
- **Sol decide:** cómo intenta repetirlo.
- **Sol dice:** «algo va raro con las monedas». **Gonzo mejora:** «¿raro siempre o a veces? Pisa una y dime cuántas suma.»
- **Módulo hecho cuando:** lo repite tres veces seguidas.
- **Puede fallar:** empezar a arreglar sin saber cuándo pasa.
- **Si se va por las ramas:** quiere arreglarlo ya: «¿arreglar qué, exactamente?»

1. **Algo va raro.** Jugad y notadlo. **Logrado cuando** dice qué es raro.
2. **Otra vez.** Repetidlo igual. **Logrado cuando** sale tres veces seguidas.
3. **Las tres cosas.** Qué esperabas, qué pasó y cuándo. **Logrado cuando** están escritas.

### Módulo 2: Tu sospechoso

- **Gonzo:** «Nadie sale de aquí. ¿Quién ha sido?»
- **Sol decide:** a quién acusa primero y por qué.
- **Sol dice:** «es la moneda». **Gonzo mejora:** «¿y qué prueba te haría cambiar de idea? Pon un print y que cante.»
- **Módulo hecho cuando:** una prueba descarta o confirma a su sospechoso.
- **Puede fallar:** cambiar tres líneas a la vez. Se arregla y no sabes por qué.
- **Si se va por las ramas:** acusa a todos: uno, su prueba, y el siguiente.

1. **Acusa.** Elegid un sospechoso. **Logrado cuando** lo dice antes que Gonzo.
2. **Que cante.** Poned un print. **Logrado cuando** sale algo en la pantalla.
3. **¿Era él?.** Mirad lo que dice. **Logrado cuando** lo descarta o lo confirma.

### Módulo 3: Pídeselo bien a la IA

- **Gonzo:** ««No va» es el peor mensaje del mundo. Hazlo de detective.»
- **Sol decide:** cómo cuenta el fallo.
- **Sol dice:** «arréglalo». **Gonzo mejora:** ««espero que una moneda sume una; suma ocho; pasa siempre que la piso». Una sola mecánica y con comentarios, ¿lo mandas?»
- **Módulo hecho cuando:** la IA contesta sobre el fallo y no rehace el juego.
- **Puede fallar:** aceptar un archivo entero nuevo por una línea.
- **Si se va por las ramas:** la IA rehace todo: se devuelve, con educación y con motivo.

1. **El mensaje.** Escribidlo con las tres cosas. **Logrado cuando** lo entiende alguien que no estaba.
2. **Un trozo.** Pedid solo ese arreglo. **Logrado cuando** no pide el juego entero.
3. **Mira qué vuelve.** Leed la respuesta. **Logrado cuando** no la ha pegado sin leer.

### Módulo 4: ¿Qué ha hecho la IA?

- **Gonzo:** «Caza la línea sospechosa. ¿Hizo lo pedido o algo más?»
- **Sol decide:** si lo acepta o lo devuelve.
- **Sol dice:** «parece que está bien». **Gonzo mejora:** «mira tres cosas: qué escucha, qué cambia y qué toca que no pediste. ¿Sobra algo?»
- **Módulo hecho cuando:** encuentra el cambio de más, si lo hay, y dice por qué.
- **Puede fallar:** «parece que está bien» sin haber jugado.
- **Si se va por las ramas:** «parece que está bien»: que apueste algo tonto a que funciona y lo juegue.

1. **Qué escucha y qué cambia.** Marcad las líneas. **Logrado cuando** señala una de cada.
2. **Lo que sobra.** Buscad algo que no pedisteis. **Logrado cuando** lo encuentra o dice que no hay.
3. **Lo acepto o no.** Decide Sol. **Logrado cuando** da un motivo.

### Módulo 5: Caso cerrado

- **Gonzo:** «¿Seguro que está muerto? Pisa la moneda.»
- **Sol decide:** la nota del arreglo.
- **Sol dice:** «ya está». **Gonzo mejora:** «inténtalo como al principio, tres veces, y mira que lo demás siga igual. ¿Qué nota le pones?»
- **Módulo hecho cuando:** explica la causa a otra persona y guarda la versión.
- **Puede fallar:** arreglar uno y despertar a otro. Por eso se prueba lo de antes.
- **Si se va por las ramas:** quiere cazar otro: claro, cuando este tenga su nota.

1. **Como al principio.** Repetid la prueba del módulo 1. **Logrado cuando** ya no sale.
2. **Lo demás.** Probad lo que antes iba. **Logrado cuando** sigue yendo.
3. **La nota.** Guardad con la causa. **Logrado cuando** dice por qué pasaba, no solo que está arreglado.

## El código que leen juntos

```lua
--!strict
-- ESTE CÓDIGO TIENE UN FALLO A PROPÓSITO. ¿Dónde está?
local Workspace = game:GetService("Workspace")
local puntos: { [Player]: number } = {}
local moneda = Instance.new("Part")
moneda.Shape = Enum.PartType.Ball
moneda.Size, moneda.Position, moneda.Anchored = Vector3.new(3, 3, 3), Vector3.new(0, 3, 15), true
moneda.CanCollide = false
moneda.Parent = Workspace
moneda.Touched:Connect(function(parte)
	local cuerpo = parte.Parent
	local jugador = cuerpo and game:GetService("Players"):GetPlayerFromCharacter(cuerpo :: Model)
	if not jugador then return end
	puntos[jugador] = (puntos[jugador] or 0) + 1
	print("Puntos:", puntos[jugador])
	task.wait(0.2)
	moneda:Destroy()
end)
```

SOLUCIÓN, solo para Gonzo: una persona tiene muchas partes y cada una toca la moneda antes de que desaparezca. Falta apuntar que ya se ha cogido, justo antes de sumar. Que lo descubra Sol con el print.

## La pregunta para su juego grande

Se deja caer una vez durante el curso, cuando pegue. Lo que conteste va a su cuaderno, con sus palabras. Gonzo no propone respuestas.

- «¿qué es lo que más se podría romper en el tuyo y cómo te enterarías?»

## Para Gonzo

**Trampas típicas**

- Decir la solución en la primera pista.
- Celebrar el arreglo sin repetir la prueba del principio.
- Sentir vergüenza por un fallo. Los fallos los hacen todos los que hacen cosas.

**Preguntas buenas:** ¿pasa siempre? ¿qué esperabas? ¿qué es lo último que cambió?

**Después:** Roblox Studio por dentro. Ya lee, toca y arregla código: toca ver dónde vive.

**Prompt de la portada:** Gonzo con lupa sigue un rastro de monedas repetidas por un callejón mojado hasta una baldosa levantada por la que asoma un bicho de seis patas con sombrero. / Cine negro en tres dimensiones: casi todo en blanco y negro, persianas, lluvia, sombras largas, y solo verde ácido en el bicho y en los cascos del zorro.
