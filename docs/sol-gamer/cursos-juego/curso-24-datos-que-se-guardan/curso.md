# Curso juego 24: Datos que se guardan

![Portada de Datos que se guardan](portada.webp)

La mochila de criaturas, el marcador de arriba y la mascota que sigue ahí mañana. No está hecho: lo hacen Sol y Gonzo, pasito a pasito.

## Lo que se lleva Sol

- Una colección que no se borra.
- Saber qué merece guardarse y qué no.
- Una caja de herramientas que sirve para todos sus juegos.

**Al acabar sabe** decir qué guarda su juego, cuándo lo guarda, qué hace si falla y qué ha decidido no guardar.

**Código, GitHub y Roblox.** Luau con tablas, un módulo y el marcador. El guardado de verdad se lee y se entiende; solo se prueba en un sitio privado de Roblox.

## Las reglas del juego

Sol puede proponer otras, si dice qué pasa entonces.

1. La mochila tiene un número de huecos.
2. El marcador se ve arriba y lo lleva el servidor.
3. Se carga al entrar y se guarda al salir.
4. Si guardar falla, se dice y se vuelve a intentar. No se hace como si nada.
5. Si cargar falla, no se guarda encima, para no borrar lo que había.
6. Se guardan cosas del juego. Nunca nombres reales ni conversaciones.
7. Una herramienta que sirve en dos juegos va a la caja común.

## El rack

| Sub | Bajo | Medio | Alto | Dónde se nota |
| --- | --- | --- | --- | --- |
| Huecos de la mochila | 5 | 10 | 30 | En si tienes que elegir |
| Qué se guarda | Monedas | Y criaturas | Y la base | En lo que encuentras mañana |
| Cada cuánto | Al salir | Y cada 5 minutos | Y al conseguir algo raro | En lo que pierdes si se apaga |

## El camino: módulos y pasitos

Gonzo ya sabe hacer este juego y se lo enseña a Sol. No abre un pasito hasta ver logrado el de antes. Cómo lo cuenta es cosa suya; el orden y lo que hay que lograr, no.

### Módulo 1: La mochila

- **Gonzo:** «Tu inventario es una mochila con bolsillos. Mete, saca y enséñala.»
- **Sol decide:** cuántos huecos y qué cabe.
- **Sol dice:** «guarda mis criaturas». **Gonzo mejora:** «una lista con el nombre y lo rara que es cada una, y se enseña en orden, ¿cuál va primero?»
- **Módulo hecho cuando:** mete una criatura y aparece en pantalla.
- **Puede fallar:** buscar el hueco cero. En Luau se cuenta desde el uno.
- **Si se va por las ramas:** busca el hueco cero: «aquí se cuenta desde el uno, como las personas»

1. **Mete una.** Guardad una criatura en la lista. **Logrado cuando** aparece en pantalla.
2. **Enséñalas.** Recorred la lista. **Logrado cuando** salen en orden.
3. **Saca una.** Quitadla. **Logrado cuando** el hueco queda libre.

### Módulo 2: Arriba del todo

- **Gonzo:** «Tus monedas, arriba, como los pros.»
- **Sol decide:** qué se enseña arriba.
- **Sol dice:** «que se vean mis monedas». **Gonzo mejora:** «una carpeta que se llama leaderstats con tus monedas dentro, y solo suma el servidor, ¿monedas o criaturas?»
- **Módulo hecho cuando:** suma y explica quién tiene el número de verdad.
- **Puede fallar:** cambiar el nombre leaderstats. Tiene que llamarse exactamente así.
- **Si se va por las ramas:** se sube un millón: cuéntale que en el curso siguiente cazáis a quien hace eso.

1. **La carpeta.** Buscad leaderstats. **Logrado cuando** sabe que el nombre es exacto.
2. **Suma.** Que suba al coger algo. **Logrado cuando** lo ve arriba.
3. **¿Quién lo tiene?.** Preguntad quién sabe el número de verdad. **Logrado cuando** dice que el servidor.

### Módulo 3: Caja de herramientas

- **Gonzo:** «Has escrito el mismo poder tres veces. Eso es de principiante.»
- **Sol decide:** qué herramienta va a la caja.
- **Sol dice:** «el mismo poder en tres juegos». **Gonzo mejora:** «un módulo que se escribe una vez y se pide con require, ¿qué más meterías?»
- **Módulo hecho cuando:** lee el módulo y dice qué herramientas ofrece.
- **Puede fallar:** una caja donde cabe todo y no se encuentra nada.
- **Si se va por las ramas:** mete todo en la caja: solo lo que se use dos veces.

1. **Lo repetido.** Buscad algo escrito en dos juegos. **Logrado cuando** lo encuentra.
2. **A la caja.** Pasadlo a un módulo. **Logrado cuando** está escrito una sola vez.
3. **Pídelo.** Usadlo en los dos. **Logrado cuando** funciona en ambos.

### Módulo 4: ¿Seguirá mañana?

- **Gonzo:** «Tu mascota te espera mañana. ¿Qué hay que guardar y cuándo?»
- **Sol decide:** la lista de lo que se guarda y lo que no.
- **Sol dice:** «que no se pierda». **Gonzo mejora:** «guardar al salir, cargar al entrar y no fiarse nunca sin comprobar, ¿qué NO guardarías?»
- **Módulo hecho cuando:** hace dos listas, lo que sí y lo que no, y defiende una.
- **Puede fallar:** guardarlo todo cada segundo.
- **Si se va por las ramas:** quiere guardarlo todo: pregúntale qué echaría de menos mañana.

1. **Sí y no.** Haced dos listas. **Logrado cuando** hay algo en la del no.
2. **Cuándo.** Decidid al entrar y al salir. **Logrado cuando** señala las dos líneas.
3. **La prueba.** Salid y volved, en el sitio privado. **Logrado cuando** sigue ahí, o sabéis que no.

### Módulo 5: Y si falla

- **Gonzo:** «Hoy el guardado falla. A propósito. ¿Qué ve quien juega?»
- **Sol decide:** qué dice el juego cuando falla.
- **Sol dice:** «que no falle». **Gonzo mejora:** «va a fallar algún día: que lo diga, lo intente otra vez y no borre lo de ayer. ¿Qué frase pones?»
- **Módulo hecho cuando:** explica por qué no se guarda encima si la carga falló.
- **Puede fallar:** guardar una mochila vacía encima de la buena. Es el fallo que más duele.
- **Si se va por las ramas:** se agobia: «los juegos grandes también fallan. La diferencia es que avisan»

1. **Hoy falla.** Imaginad que no carga. **Logrado cuando** dice qué vería quien juega.
2. **No pises.** Leed por qué no se guarda encima. **Logrado cuando** lo explica con la mochila vacía.
3. **El reto.** Pensad cómo intentarlo otra vez. **Logrado cuando** lo ha dicho en orden, aunque no esté escrito.

## El código que leen juntos

```lua
--!strict
local Players = game:GetService("Players")
local almacen = game:GetService("DataStoreService"):GetDataStore("Monedas")
local cargado: { [Player]: boolean } = {}
Players.PlayerAdded:Connect(function(jugador)
	local marcador = Instance.new("Folder")
	marcador.Name = "leaderstats"
	local monedas = Instance.new("IntValue")
	monedas.Name = "Monedas"
	monedas.Parent = marcador
	marcador.Parent = jugador
	local bien, valor = pcall(function() return almacen:GetAsync(tostring(jugador.UserId)) end)
	if not bien then
		warn("No se pudo cargar. No guardaremos encima.")
		return
	end
	if type(valor) == "number" then monedas.Value = valor end
	cargado[jugador] = true
end)
local function guardar(jugador: Player)
	local marcador = jugador:FindFirstChild("leaderstats")
	local monedas = marcador and marcador:FindFirstChild("Monedas")
	if not cargado[jugador] or not monedas then return end
	local bien = pcall(function() almacen:SetAsync(tostring(jugador.UserId), (monedas :: IntValue).Value) end)
	if not bien then warn("No se pudo guardar.") end
end
Players.PlayerRemoving:Connect(function(jugador)
	guardar(jugador)
	cargado[jugador] = nil
end)
game:BindToClose(function() for _, jugador in Players:GetPlayers() do guardar(jugador) end end)
```

Es el código más largo del curso. Se lee en tres trozos: cargar, guardar y cuándo. Aquí falta volver a intentarlo cuando falla: es el reto.

## La pregunta para su juego grande

Se deja caer una vez durante el curso, cuando pegue. Lo que conteste va a su cuaderno, con sus palabras. Gonzo no propone respuestas.

- «¿qué tiene que seguir ahí cuando vuelvas mañana al tuyo?»

## Para Gonzo

**Trampas típicas**

- Enseñar el código entero de golpe.
- Guardar datos personales «por si acaso».
- Dar por guardado algo que no se ha comprobado saliendo y volviendo a entrar.

**Preguntas buenas:** ¿qué echarías de menos mañana? ¿quién tiene el número de verdad? ¿qué pasa si se va la luz ahora?

**Después:** Dos pantallas, una verdad. Es lo último antes de publicar para otros.

**Prompt de la portada:** Maya cierra una mochila abierta donde cada bolsillo guarda una criatura dormida; detrás, una puerta redonda de caja fuerte con forma de luna está llena de camitas encendidas. / Animación familiar de noche: tela, lana y metal suaves, luz de lámpara, azul profundo y miel, profundidad de campo corta, calma de antes de dormir.
