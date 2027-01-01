# Una aplicación por modelo

En Apps, carpeta **Modelos IA**. Cada casa tiene la suya: GPT, Claude, Gemini, Grok, Muse, DeepSeek, Qwen, Ergo, Mistral, MiniMax, GLM, Nemotron, Particle, Flint y Salamandra.

Se habla con el modelo directamente. Va sin conectores, sin internet y sin datos de la empresa. La única herramienta es GitHub, y solo con **Coding** encendido en ese chat. Solo se le dice quién es, qué día es y lo que la persona haya escrito en sus ajustes o en el proyecto.

## Qué se puede hacer

- Chats: abrir, buscar, renombrar, fijar, borrar y descargar.
- Proyectos: juntan chats y les dan instrucciones comunes. Quitar un proyecto no borra sus chats.
- Mensajes: parar, corregir, pedir otra respuesta, copiar, compartir, escuchar, dictar y añadir una foto si el modelo ve fotos.
- Ajustes: modelo, cuánto piensa, largo, forma de contestar (si el modelo lo admite) e instrucciones propias.

## Reglas

- Solo gasta cuando una persona envía un mensaje. El título sale de la primera frase, sin otra llamada.
- Contesta el modelo elegido o se dice que ha fallado. Nunca otro en su lugar.
- Los modelos «Caro» solo los usa quien dirige.
- Cada persona ve solo sus chats.
- 90 mensajes por hora y persona. Cada respuesta tiene un tope de largo y de cuatro minutos (diez con Coding).
- A los de pago se les pide que no guarden los datos. Los gratis pueden guardarlos, y la pantalla lo avisa.
- El gasto del mes es el que devuelve OpenRouter. Salamandra y los gratis no suman.

## GitHub

Se enciende con **Coding**, dentro del «+» de escribir; viene apagado y cada chat lo recuerda. Hace falta la cuenta conectada en Ajustes › GitHub. Entonces el modelo lee los repositorios de esa persona, crea ramas, guarda archivos y abre pull requests.

- Escribe solo en ramas con su nombre: `claude/…`, `qwen/…`, `gpt/…`. Lo impone el [servidor](../../apps/server/src/github.ts), no el modelo.
- No puede escribir en la rama principal, fusionar, borrar ni cambiar la carpeta `.github`.
- Al final sale «Guardado en GitHub» con lo que GitHub ha confirmado. Si no sale, no se ha guardado nada.
- Una respuesta da como mucho doce vueltas, diez minutos y unos 0,50 $; al llegar, cuenta lo hecho y para.
- Salamandra no maneja herramientas. Si otro modelo no las admite, contesta sin ellas.
- Con Coding, cada mensaje gasta más: lleva la lista de herramientas y relee la charla en cada paso. Apagado, no.

## Dónde está

- Lista de aplicaciones y modelos: [modelos-chat.ts](../../packages/domain/src/modelos-chat.ts). Para añadir un modelo basta una línea.
- Servidor, en `/api/modelos`: [modelos-chat.ts](../../apps/server/src/modelos-chat.ts).
- Pantallas: `apps/web/src/workspaces/modelos-v1`.
- Llaves: las de [motores.ts](../../apps/server/src/motores.ts).
