# Campaña: la ventana dentro del juego

30 de diciembre de 2026. **Es un plan. No hay nada programado y no autoriza a programar.** Cada ola necesita su propio «sí» del fundador.

Una ventana a la derecha del juego, como la de Netflix en Android: se agranda, se encoge, se mueve y se esconde. Dentro, Agntia, vídeos y un navegador que usáis tú y la IA. El mundo sigue funcionando.

![Maqueta con el móvil tumbado](capturas/maqueta-tumbado.webp)

*Maqueta pintada encima del juego real. No funciona: sirve para decidir el sitio.*

## En un minuto

- **La mitad difícil ya existe.** El Estudio tiene un navegador que manejáis tú y Agntia Code, con turnos. No hay que crear otro.
- **Pero antes hay que arreglarlo.** Aunque pongas «conduzco yo», hoy la IA puede leer la página, guardarle una foto y recuperar el mando. Con una contraseña o un banco delante, eso no vale.
- **El juego se queda con el teclado.** Si escribes en un campo, se pierden los espacios y el muñeco anda. Con una ventana encima, sería constante.
- **No todo puede ir por el mismo camino.** Agntia, los vídeos y las webs necesitan tres formas distintas de abrirse.
- **Hay límites que no son nuestros.** Google no deja entrar en su cuenta desde un navegador manejado por un programa. TikTok solo deja poner vídeos sueltos. Lo detalla el [diagnóstico](DIAGNOSTICO.md#4-lo-que-no-depende-de-nosotros).

## Las olas

| Ola | Qué se gana | Tamaño | ¿Se ve? |
|---|---|---|---|
| [0. Cimientos](OLAS.md#ola-0--cimientos) | El mando es de verdad tuyo y se puede escribir jugando | Pequeño | No |
| [1. La ventana](OLAS.md#ola-1--la-ventana-vacía) | Se abre, se mueve, se agranda y se esconde | Medio | Sí |
| [2. Agntia dentro](OLAS.md#ola-2--agntia-dentro) | Laia, documentos, hojas y agenda mientras juegas | Medio | Sí |
| [3. Vídeos](OLAS.md#ola-3--vídeos) | YouTube y vídeos sueltos de TikTok | Pequeño | Sí |
| [4. Tu navegador](OLAS.md#ola-4--tu-navegador) | Webs a tamaño de móvil, contraseñas a salvo y olvido real | Medio | Sí |
| [5. La IA trabaja y tú miras](OLAS.md#ola-5--la-ia-trabaja-y-tú-miras) | Relevo de mando, freno y permiso por pasos | Grande | Sí |
| [6. Prueba dura y cierre](OLAS.md#ola-6--prueba-dura-y-cierre) | Todo junto aguanta golpes en tu móvil | Medio | No |

```mermaid
flowchart LR
  O0[Ola 0 Cimientos] --> O1[Ola 1 Ventana]
  O1 --> O2[Ola 2 Agntia]
  O1 --> O3[Ola 3 Vídeos]
  O0 --> O4[Ola 4 Navegador]
  O1 --> O4
  O4 --> O5[Ola 5 IA]
  O2 --> O6[Ola 6 Cierre]
  O3 --> O6
  O5 --> O6
```

Las olas 2 y 3 se pueden hacer a la vez. Se puede parar después de cualquiera y lo hecho sirve.

**La ola 0 merece la pena aunque no se haga nada más:** corrige fallos que ya están en producción.

## Lo que decides tú

| | Pregunta | Recomendación |
|---|---|---|
| D1 | ¿Dónde se abre? | Una casilla más en el menú morado. No añade botones a la pantalla |
| D2 | Con la ventana abierta, los botones de la derecha se apartan a la izquierda. ¿Vale? | Sí. Si no, la ventana los tapa: están justo ahí |
| D3 | ¿Qué ancho? | Un cuarto de pantalla, con un mínimo de 280 puntos. En tu móvil un cuarto justo son 211 y no se lee |
| D4 | ¿El navegador recuerda tus sesiones al cerrarlo? | No, de fábrica. Más adelante, web por web |
| D5 | ¿Cuánto puede hacer la IA sola en una web? | Leer, sola. Tocar o escribir, con tu «sí» en cada paso. Tú puedes soltarla en una web concreta |
| D6 | ¿Quién conduce? | Agntia Code, que ya sabe. Laia hoy solo lee webs; darle el volante es otra campaña |
| D7 | ¿Sale en Sol World? | No. Es un espacio con un menor |

Para la ola 0 no hace falta ninguna de estas respuestas. Para la ola 1, D1, D2 y D3.

## Cómo quedaría

| Hoy, tumbado | Propuesta, tumbado |
|---|---|
| ![Hoy](capturas/antes-tumbado.webp) | ![Propuesta tumbado](capturas/maqueta-tumbado.webp) |

| De pie, flotante | En ordenador |
|---|---|
| ![De pie](capturas/maqueta-de-pie.webp) | ![Ordenador](capturas/maqueta-ordenador.webp) |

El globo de Luna se corta bajo la ventana: es el hallazgo V08, y se arregla en la ola 1.

## Documentos

| Documento | Para qué |
|---|---|
| [Diagnóstico](DIAGNOSTICO.md) | Qué hay, qué falla y cómo se ha comprobado |
| [Diseño](DISENO.md) | Las piezas, cómo se cablean y lo que se descarta |
| [Olas](OLAS.md) | Archivos, cambios, pruebas, puertas y vuelta atrás de cada ola |
| [Encargo](HANDOFF.md) | Para el agente que la ejecute |
| [Parches](parches/) | Dos arreglos de la ola 0, ya probados en una copia. Sin aplicar |

## Fuera de esta campaña

Gafas Quest y paneles en 3D, un navegador dentro de la aplicación de Android, que Laia conduzca, compras automáticas y ventana en la sala de dos jugadores.
