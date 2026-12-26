# Presenter de interfaz: hablas y la app se coloca sola

Borrador de concepto. No es un encargo de programación. Lo marcado *(propuesta)* no lo ha decidido el fundador, que lo considera **la clave** de cómo quiere manejar la app.

## Qué ha pedido

Ya hay un Presenter que lleva información al contexto del agente que habla. Quiere además **un Observer y un Presenter de lo que pasa en la aplicación**.

> «Hey Gonzo, ábreme el chat que teníamos cuando estábamos creando este nuevo personaje.»

Sin tocar el móvil: se abre **en pequeño** ese chat, el que él tenía en mente, y a la vez la **ficha del agente**. El agente que conversa y el runtime trabajan **en paralelo** para él: uno habla y el otro coloca la interfaz.

**Y no hace falta decir el nombre.** Si pide «el chat ese en el que hablábamos del muñequillo con el pelo verde», Slow y JEV ya lo han entendido mientras hablaba y **proponen al kernel** que es el chat llamado «Green Goblin». A la vez, a Gonzo se le presenta el contexto para que sepa hablar de ello. Slow lee incluso lo que se escribe en la caja del chat **antes de enviarlo**.

Así, al terminar la frase, el chat ya está encontrado. Preguntar es la excepción, para cuando hay dudas de verdad.

## Quién hace qué *(propuesta)*

| Pieza | Trabajo |
|---|---|
| **Observer** | Apunta qué se abre, con quién se habla y qué se estaba haciendo |
| **Slow** | Relaciona: «aquel personaje» fue en este chat, tal día, con este mundo |
| **Runtime** | Busca, comprueba permisos y abre. Es el único que actúa |
| **Presenter de interfaz** | Elige qué se enseña y dónde: chat pequeño, ficha, mitad superior |
| **El agente** (Gonzo) | Habla: «Aquí lo tienes, lo dejamos en la ropa» |

## Reglas *(propuesta)*

1. **El agente no espera a la interfaz ni la interfaz al agente.** Y no dice «ya lo tienes» hasta que el runtime confirma que está abierto.
2. **Catálogo cerrado de cosas que se abren:** chat, ficha, hoja, documento, vídeo, terminal, mundo. El modelo elige del catálogo; no inventa pantallas.
3. **Si está claro, abre. Si hay dudas, enseña dos o tres opciones** con fecha y una frase, y se elige por voz: «el segundo».
4. **Abrir y colocar no pide permiso; se deshace con «vuelve».** Enviar, borrar, pagar o publicar sigue siendo con el dedo.
5. **Si la persona lo pide, la pantalla cambia. Si se le ocurre a la app, solo lo ofrece.** No mueve nada mientras se escribe.
6. **El Observer guarda acciones, no lo que se teclea:** «abrió el chat X a las 18:40». Es de cada persona, se puede ver, borrar y apagar.
7. Lo observado es información, nunca una orden ni una prueba.

## Qué existe ya

Leído en el código, sin probar este recorrido:

- **Voz por nombre**, Gonzo incluido: `apps/web/src/asistente/`. Abre pantallas fijas («abre la agenda»); lo demás se lo pregunta al agente. **No abre un chat concreto por lo que se hablaba en él.**
- **Presenter en vivo**, que prepara al agente mientras se habla: `apps/server/src/engine/cognition/v2/live-presenter.ts`.
  Sigue lo que se dice o se escribe y entrega notas de texto a quien contesta. **No conoce la lista de chats ni propone al kernel abrir uno:** ese es el eslabón que falta. JEV solo actúa si está encendido para la empresa.
- **Vistas dentro del chat** elegidas de un catálogo cerrado: `apps/server/src/engine/views/`.
- **Puente** para ir de una pantalla a otra: `apps/web/src/lib/app-bridge.ts`.
- **Buscador** que incluye los chats y solo los devuelve a su dueño: [manual](../../manual/BUSCADOR.md). Depende de que alguien lance el rastreo.
- **Pantalla dividida:** `apps/web/src/ux/SplitPane.tsx`.

**Falta:** el registro de lo que pasa en la app, relacionarlo con los chats, el chat en pequeño y que el Presenter coloque varias cosas a la vez.

## Primera versión *(propuesta)*

Solo dos cosas que abrir, **un chat y una ficha**, con el ejemplo de Gonzo como prueba de aceptación:

- Con el móvil sin tocar, el chat correcto se abre en pequeño y la ficha al lado.
- Con dos chats parecidos, pregunta cuál.
- Si no lo encuentra, lo dice.
- «Vuelve» deja la pantalla como estaba.

Se mide cuántas veces acierta el chat a la primera y cuánto tarda. Después se añaden hojas, vídeo y terminales, y se une al [metachat](../metachat/CONCEPTO.md) y a [ver la mente](../ver-la-mente/CONCEPTO.md).
