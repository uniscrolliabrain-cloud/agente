# Curso juego 25: Dos pantallas, una verdad

![Portada de Dos pantallas, una verdad](portada.webp)

Dos personas en el mismo juego, una linterna que solo ve una, un botón que pide permiso y un tramposo que pide un millón. No está hecho: lo hacen Sol y Gonzo, pasito a pasito.

## Lo que se lleva Sol

- Un juego para dos que es igual de verdad para los dos.
- Saber qué puede decidir la pantalla y qué decide solo el servidor.
- Cazar a un tramposo sin enfadarse.

**Al acabar sabe** seguir un mensaje de ida y vuelta y señalar dónde comprueba el servidor antes de dar nada.

**Código, GitHub y Roblox.** Luau en dos archivos: uno de la persona y otro del servidor. Es la idea más importante antes de publicar.

## Las reglas del juego

Sol puede proponer otras, si dice qué pasa entonces.

1. Cada pantalla dibuja. El servidor decide lo que es de todos.
2. La linterna es solo tuya. El sol es de todos.
3. Para comprar se pide permiso. El servidor mira tus monedas y contesta.
4. El servidor nunca se cree el precio ni el dinero que dice la pantalla.
5. Si alguien pide demasiadas veces seguidas, espera.
6. Al tramposo se le dice que no, sin insultos y sin espectáculo.
7. Se prueba con personas de casa.

## El rack

| Sub | Bajo | Medio | Alto | Dónde se nota |
| --- | --- | --- | --- | --- |
| Quién lo ve | Solo yo | Los dos | Todos | En lo que dice el de al lado |
| Precio | Barato | Justo | Caro | En cuántas veces pides permiso |
| Lo que pide el tramposo | Un poco | Mucho | Un millón | En la cara del servidor |

## El camino: módulos y pasitos

Gonzo ya sabe hacer este juego y se lo enseña a Sol. No abre un pasito hasta ver logrado el de antes. Cómo lo cuenta es cosa suya; el orden y lo que hay que lograr, no.

### Módulo 1: Yo lo veo distinto

- **Gonzo:** «Jugad dos. ¿Seguro que veis lo mismo?»
- **Sol decide:** qué comparten y qué no.
- **Sol dice:** «yo lo veo distinto». **Gonzo mejora:** «tu pantalla dibuja y el servidor decide lo común; ¿la puerta es tuya o de los dos?»
- **Módulo hecho cuando:** cuentan qué ve cada persona y quién manda.
- **Puede fallar:** una puerta abierta para uno y cerrada para otro.
- **Si se va por las ramas:** discuten por quién tiene razón: la tiene el servidor, y pierde la discusión con estilo.

1. **Dos pantallas.** Jugad juntos y decid qué veis. **Logrado cuando** encuentran una diferencia.
2. **De los dos.** Haced una lista. **Logrado cuando** la puerta y el marcador están en ella.
3. **Solo mío.** Haced la otra. **Logrado cuando** sabe decir quién dibuja y quién manda.

### Módulo 2: Linterna y sol

- **Gonzo:** «Linterna solo para ti, sol para todos.»
- **Sol decide:** tres cosas solo suyas y tres de todos.
- **Sol dice:** «mi linterna». **Gonzo mejora:** «la linterna va en tu lado y la hora del sol en el servidor; ¿y la música?»
- **Módulo hecho cuando:** clasifica seis efectos y acierta por qué.
- **Puede fallar:** poner el sol en el lado de cada uno: para uno es de día y para otro de noche.
- **Si se va por las ramas:** deslumbra al otro: comprobad que no puede, y por qué.

1. **La linterna.** Que la vea solo uno. **Logrado cuando** el otro no la ve.
2. **El sol.** Que cambie para los dos. **Logrado cuando** anochece a la vez.
3. **Seis cosas.** Repartidlas. **Logrado cuando** acierta y dice por qué.

### Módulo 3: Pide permiso

- **Gonzo:** «Tu botón no compra. Tu botón pide permiso.»
- **Sol decide:** precio, respuesta y sonido.
- **Sol dice:** «al pulsar compro». **Gonzo mejora:** «tu botón pregunta, el servidor mira si te llega y contesta sí o no, ¿qué suena si es que no?»
- **Módulo hecho cuando:** sigue el mensaje con el dedo por los dos archivos.
- **Puede fallar:** la pantalla resta las monedas por su cuenta.
- **Si se va por las ramas:** quiere comprar gratis: que mire en qué línea se lo impiden.

1. **Pregunta.** Que el botón mande el nombre. **Logrado cuando** señala FireServer.
2. **Contesta.** Que el servidor diga sí o no. **Logrado cuando** sigue el mensaje con el dedo.
3. **Se oye.** Poned un sonido a cada respuesta. **Logrado cuando** sabe qué pasó sin leer.

### Módulo 4: El tramposo

- **Gonzo:** «Este tío pide un millón. ¿Se lo das?»
- **Sol decide:** qué se comprueba antes de dar.
- **Sol dice:** «que no puedan hacer trampas». **Gonzo mejora:** «nunca te creas el dinero que dice la pantalla: el servidor lo mira en su lista. ¿Qué más mirarías?»
- **Módulo hecho cuando:** encuentra la línea donde el servidor comprueba.
- **Puede fallar:** comprobar solo en la pantalla. Es como preguntarle al ladrón.
- **Si se va por las ramas:** quiere probarlo en juegos de otros: ahí no. Aquí se aprende a defender el propio.

1. **Pide un millón.** Haced de tramposos en vuestro juego. **Logrado cuando** el servidor dice que no.
2. **Dónde lo comprueba.** Buscad la línea. **Logrado cuando** la señala.
3. **Otra comprobación.** Pensad qué más mentir. **Logrado cuando** añade una idea con motivo.

### Módulo 5: Para los de casa

- **Gonzo:** «Hoy no entras tú. Entran ellos.»
- **Sol decide:** qué enseña primero y qué cambia.
- **Sol dice:** «que entren». **Gonzo mejora:** «dos personas de casa, tú miras y apuntas qué rompen; ¿apostamos qué falla?»
- **Módulo hecho cuando:** dos personas juegan una partida y nada se contradice.
- **Puede fallar:** invitar a gente que no conoce para probar.
- **Si se va por las ramas:** quiere abrirlo a todos: primero los de casa, y lo demás con sus padres.

1. **Prepara.** Elegid qué se enseña en un minuto. **Logrado cuando** hay una sola cosa que hacer.
2. **Mira.** Entran dos de casa. **Logrado cuando** Sol apunta y no ayuda.
3. **Arregla una.** La que más estorbe. **Logrado cuando** la segunda partida va mejor.

## El código que leen juntos

```lua
--!strict
-- Esto vive en el SERVIDOR. La persona solo manda el nombre de lo que quiere.
local PRECIOS: { [string]: number } = { linterna = 10, capa = 25 }
local pedir = Instance.new("RemoteEvent")
pedir.Name = "PedirCompra"
pedir.Parent = game:GetService("ReplicatedStorage")
local ultima: { [Player]: number } = {}
pedir.OnServerEvent:Connect(function(jugador, cosa: unknown)
	if os.clock() - (ultima[jugador] or 0) < 0.5 then return end
	ultima[jugador] = os.clock()
	if type(cosa) ~= "string" then return end
	local precio = PRECIOS[cosa]
	local marcador = jugador:FindFirstChild("leaderstats")
	local monedas = marcador and marcador:FindFirstChild("Monedas") :: IntValue?
	if not precio or not monedas or monedas.Value < precio then
		pedir:FireClient(jugador, false)
		return
	end
	monedas.Value -= precio
	pedir:FireClient(jugador, true)
end)
game:GetService("Players").PlayerRemoving:Connect(function(jugador) ultima[jugador] = nil end)
```

En el lado de la persona basta una línea: pedir:FireServer("linterna"). Fíjate en que no manda el precio. ¿Por qué?

## La pregunta para su juego grande

Se deja caer una vez durante el curso, cuando pegue. Lo que conteste va a su cuaderno, con sus palabras. Gonzo no propone respuestas.

- «En el tuyo, ¿qué ve cada persona y qué tiene que ser verdad para todas?»

## Para Gonzo

**Trampas típicas**

- Mandar el precio desde la pantalla.
- Enseñar a hacer trampas en juegos de otros. Aquí se aprende a defender el propio.
- Probar con desconocidos.

**Preguntas buenas:** ¿quién tiene la verdad? ¿qué pasa si alguien miente aquí? ¿qué ve la otra persona?

**Después:** ¿Quién es el Tragón?, donde saber quién manda de verdad sirve para guardar un secreto.

**Prompt de la portada:** La misma cueva partida en diagonal: en un lado Gonzo ilumina un tesoro con la linterna y en el otro Maya está a oscuras tocando la pared; en la unión, un búho de piedra sostiene una balanza. / Aventura cooperativa en dos mitades: formas simples de polígonos, un lado ámbar y el otro azul noche, simetría clara, diagonal luminosa que las separa.
