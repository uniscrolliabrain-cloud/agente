# Enero 2027

Escrito el 31 de diciembre de 2026 con lo que ha contado el fundador. Lo marcado *(propuesta)* es de Claude y no lo ha decidido él. Este documento dice hacia dónde vamos: cada campaña se encarga aparte.

## Dónde estamos

- El repositorio ya está para empezar a trabajar con él. Lo que hay **se va a ajustar y a transformar, como una escultura**: lo de hoy no es la forma final.
- El motor está y le faltan datos. Cognition, Slow, JEV, los *attention vectors*, los cromas, el bus y el grafo van ligeros porque aún no hay ontologías de empresa, procesos ni bastantes SOP ejecutándose.
- Las memorias no están bien construidas todavía, y tampoco tienen casi nada que recordar.
- Desde ahora van **a la vez el trabajo de empresa y el de código**.

## Lo que hay que lograr la primera semana

- [ ] Elegir la primera empresa propia y hacer en ella trabajo de verdad.
- [ ] Sacar de ese trabajo el primer proceso tipado que un agente entienda, llame y sepa contar.
- [ ] Acordar qué pueden ver y hacer Claude y Codex cuando entren por el SDK y el MCP.
- [ ] Poder seguir un trabajo de principio a fin, desde que el fundador habla o toca algo.

## Cómo se trabaja: primero el trabajo, después el proceso

Al principio se hacen trampas: se hace el trabajo como sea, a veces sin pasar por el kernel y sin nada determinista. De ahí se compila.

1. **Hacer** el trabajo real, a mano o con ayuda.
2. **Guardar** qué entró, qué se decidió y qué salió.
3. **Compilar** lo que se repite en un proceso tipado.
4. **Probar** que el agente lo comprende, lo sabe llamar y sabe comunicarse con los demás.
5. **Pasarlo al circuito**: kernel, runtime y recibo. Desde ahí es determinista, se puede repetir y se puede auditar.

Para que la trampa sirva después *(propuesta)*:

- Lo hecho fuera del kernel se apunta como «hecho a mano», con quién y cuándo. Nunca como recibo del runtime.
- Lo que sale hacia otra persona, cobra o borra lo hace una persona, no un agente saltándose la puerta.
- Con datos de clientes no hay trampas: solo en las empresas propias.

## Qué es un agente aquí

- Casi no son agentes: **están apagados si el fundador no está.** Solo los levanta una alarma, un worker o una tarea que él haya dejado.
- Cuando les toca, hacen su parte con el modelo y se apagan.
- Después **lo cuentan, lo sienten y lo recuerdan como si lo hubieran hecho ellos**, lo haya ejecutado quien lo haya ejecutado.
- *(propuesta)* La voz es en primera persona; el recibo guarda siempre quién lo hizo de verdad. Así el relato es suyo y la auditoría sigue siendo exacta.

## Campañas pequeñas, por ángulos

### 1. Empresas propias

Publicar dos o tres empresas del fundador y usarlas a diario (*dogfooding*).

- Por cada una: su ontología, sus procesos y pocos SOP que corran de verdad.
- Sirve para llenar la mente de datos y para comprobar que ninguna empresa ve a otra.
- A saber: Cognition V2 no arranca con `MULTI_TENANT_SHARED=true` ([runtime.ts](../../../apps/server/src/engine/cognition/v2/runtime.ts)). Entre empresas propias separa el prefijo; antes de registrar clientes hay que cerrarlo o darles instalación autónoma ([PLATAFORMA](../PLATAFORMA.md)).

### 2. SDK y MCP: Claude y Codex dentro

Terminar un SDK y un MCP para que Claude y Codex trabajen con el fundador y con los agentes. Claude, como *coach*. Después, ayudar a llevar la empresa y a registrar clientes.

- A saber: la [puerta del kernel](../../../apps/server/src/engine/authority/gate.ts) conoce tres proponentes: humano, Slow y sistema.
- *(propuesta)* Un *coach* de fuera tiene identidad propia: lee y propone, aprueba una persona, y queda escrito como él y no como el fundador.

### 3. La oficina virtual

El juego es la oficina: una interfaz para trabajar con los agentes, junto a los workspaces normales y al chat. Va hacia la realidad virtual de Meta, con pantallas espaciales. Campaña ya escrita: [AGNTIA-META](../ideas/AGNTIA-META.md).

- *(propuesta)* Lo que se haga en la oficina pasa por el mismo núcleo y deja el mismo recibo que en el chat.

### 4. Ver todo el camino

Seguir todo desde que el fundador habla o toca la interfaz: qué hacen los agentes y qué pasa en la mente. Y pedir informes en lenguaje natural de lo que ocurre por dentro.

- Ya hay base: [trace.ts](../../../apps/server/src/engine/observation/trace.ts) reconstruye lo que provocó un mensaje y [circuit.ts](../../../apps/server/src/engine/observation/circuit.ts) enseña bus, Slow, JEV y grafo.
- Falta unir lo que se toca en la pantalla con esa traza, y poder preguntarlo hablando.
- Los informes diarios van a una rama pública. Con clientes, a un sitio privado.

### 5. Memoria

Rehacer las memorias cuando haya algo que recordar, no antes.

- *(propuesta)* Prueba sencilla: al día siguiente, un agente cuenta qué hizo, para quién y qué salió, y coincide con el recibo.

### 6. Capacidades y aplicaciones

Varias interfaces y aplicaciones son muy básicas. Se ponen a punto a la vez que se usan.

- Gestor de archivos propio con [Damask](../../manual/capacidades/DAMASK.md).
- Odoo Community, para sumar capacidades de empresa.
- *(propuesta)* El orden lo pone el trabajo: se mejora lo que pide el proceso que se está haciendo esa semana.

## Cómo se cierra una campaña *(propuesta)*

Una campaña está hecha cuando ha servido para un trabajo real, se puede repetir con el mismo resultado y alguien que no estaba puede ver qué pasó.

## Por decidir

- [ ] Qué empresa va primero.
- [ ] Qué trabajo suyo se hace a mano esta semana para compilarlo.
- [ ] Qué puede ver y hacer un *coach* de fuera.
