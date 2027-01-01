# Cuándo llama AgntiaPro a un modelo

Los nombres y claves efectivos vienen de la configuración de los carriles y
de la empresa. Lo que quien dirige elige en
[Ajustes › Modelos](06-CONFIGURACION.md) va delante en el chat y en Slow. La lista recoge los caminos encontrados en el código de la
aplicación. Las operaciones de prueba se simulan sin usar estas claves.

| Camino | Qué lo inicia y qué proveedor usa | Límite y actividad de fondo |
|---|---|---|
| Fast V2, con o sin herramientas | Turno de chat de una persona. Perfil Fast efectivo, adaptado mediante `language-model.ts`. | Cuatro huecos y 1.000 admisiones por empresa y día. 15 s sin herramientas y 180 s con ellas. La salida por llamada se limita a 2.048 tokens o 8.192 con herramientas y algunos perfiles. |
| Chat anterior | Turno de una persona. Cadena configurada de chat, con las herramientas de su ámbito. | Usa topes del carril y del proveedor según la configuración anterior. El cierre conserva esta ruta y sus modelos. |
| Slow V2 y recados | Una conversación previa o un encargo durable. Perfil Slow. El observador deriva notas y resúmenes bajo el mismo circuito. | Dos huecos, 45 s, 100 admisiones diarias por empresa para el carril Slow. Sin nadie delante, Slow acaba lo pendiente con esos límites y el tope del día; `COGNITION_V2_SLOW_ALONE_PER_DAY` lo limita más, y con 0 espera. Los recados y los resúmenes sí esperan presencia. |
| Clasificador JEV | Opcional al clasificar una salida candidata de Slow, con credencial y contrato de salida para la empresa. TypeSafe u OpenRouter según perfil. | Permiso de salida y recibo independiente. Slow acota el tiempo del clasificador entre 100 ms y 8 s. |
| Presenter de llamada y respuesta adelantada | Llamada activa. Perfil Fast para adelantamiento y perfil de representación cuando está disponible. | Presenter, tres huecos, 12 s y 600 admisiones diarias. Adelantamiento, 24 huecos, 12 s y 2.000 admisiones diarias. La campaña conserva voz y llamadas. |
| Tareas de agente, planes, documentos y monitores | Tarea durable. La cadena puede depender del rol. | Antes de inferir se consultan los límites de uso disponibles. La ejecución de modelo anterior tiene un máximo de cinco minutos. De fábrica las tareas de estos tipos esperan presencia. |
| Paso de modelo de un procedimiento | Una receta solicita `llm_generate`, directamente o como operación autorizada. | Hereda los límites del generador y de la ejecución que la admite. El disparador automático de una receta con modelo requiere presencia por defecto. Los pasos de Agntia Code conservan su circuito. |
| Búsqueda e indexado de documentos | Búsqueda, carga o recuperación de vectores pendientes. Gemini `gemini-embedding-001` de fábrica si hay clave, o perfil de embeddings configurado. | Hasta 10.000 caracteres y 15 s por llamada ordinaria. La ingesta limita el paralelismo, con una llamada por fragmento. El indexado y la reparación de fondo esperan presencia. |
| Preparar correo | Petición de la persona en el chat o en el asistente de correo. OpenRouter, perfiles de la persona y reserva DeepSeek; el proveedor recibe la política de no recoger los datos. | 60 s por intento. La redacción es un borrador y el envío pasa por su propio control. No comparte el cupo de Fast. |
| Grabación de conocimiento | Una grabación admitida por la empresa y una capacidad activada por su propietario. Perfil de generación Gemini propio de la empresa. | Comprueba tamaño, integridad y alcance. 120 s por llamada, sin proveedor de reserva. Sin perfil o activación queda apagada. |
| Elia | Una persona le escribe. Salamandra en esta máquina de fábrica, o el motor elegido en Ajustes › Modelos ([motores.ts](../../apps/server/src/motores.ts)). | 90 s por llamada y 120 mensajes por hora. Abrir su pantalla solo prepara el modelo local. |
| Aplicación de cada modelo | Una persona envía un mensaje en su chat. El modelo elegido en esa aplicación, sin reserva ([guía](MODELOS-CHAT.md)). | 90 mensajes por hora y persona, cuatro minutos y tope de salida por respuesta. Con GitHub conectado, hasta doce vueltas, diez minutos y unos 0,50 $. Sin actividad de fondo. |
| Agntia Code, voz y vídeo | Sus superficies y perfiles existentes. | Sus interruptores y proveedores están fuera de la limpieza. Las pruebas de cierre no conectan esos proveedores. |

## Presencia

Para los caminos de fondo cubiertos de fábrica, una escritura autenticada
que pide trabajo abre diez minutos para su empresa. Abrir la aplicación
o consultar una vista no abre esa ventana. Las tareas esperan en la cola y
las proyecciones deterministas de solo lectura pueden continuar.

`AGENT_PAUSE_AFTER_MINUTES` permite cambiar el plazo. Si se configura
expresamente, conserva su efecto anterior sobre el worker completo. Un valor
vacío explícito desactiva la pausa. El flujo de respuesta del chat y sus
modelos configurados quedan igual.

### Alarmas

Es la única excepción: una tarea de la Agenda con «Despertarle a esa hora».
La pone una persona, con agente, hora y un máximo de minutos despierto
(hasta 240). Vive en [despertador.ts](../../apps/server/src/despertador.ts).

- Usa el mismo chat, modelo y herramientas de ese agente. Lo demás del
  trabajo de fondo sigue esperando a que haya alguien, menos Slow, que acaba
  lo que quedó pendiente.
- Suena una sola vez por día previsto, con el reloj de quien la puso. Si el
  servidor estaba parado o había tres despiertos, vale hasta una hora tarde.
- Se apaga al acabar, al llegar al tope, si falla, si contesta dos veces sin
  usar ninguna herramienta o si se quita la alarma. No se repite sola.
- En GitHub solo puede escribir en ramas con su nombre, como
  `cuaderno/marcos`. Correos y citas siguen necesitando aprobación.
- La Agenda enseña lo guardado según GitHub, no según el agente. Limita el
  tiempo, no el dinero: el coste depende del modelo de cada uno.
- `TASK_WORKER_ENABLED=false` calla el reloj, como en la antesala. Allí se
  puede probar con «Despertar ahora».

La cuenta por carril, el presupuesto de embeddings y el coste del proveedor
son medidas distintas. Este censo no acredita un límite monetario conjunto
para todas. La pausa cubre las recetas automáticas retiradas o programadas
por el camino censado. Una operación de una integración instalada sigue
sujeta a sus propios contratos y comprobaciones de gasto.

[Cognición](09-COGNICION.md) · [Runtime](08-RUNTIME.md)

## Elegir modelo en Agntia Code

La lista fija está en [providers.ts](../../apps/server/src/code/providers.ts) y sale siempre primero. Con `CODE_MODELS_OPEN=1` ([coder-service.sh](../../apps/computer/coder-service.sh)) el puente añade los de OpenRouter que escriben texto y manejan herramientas ([modelos-abiertos.ts](../../apps/server/src/code/modelos-abiertos.ts)): los pide sin llave, los guarda seis horas y, si OpenRouter no contesta, quedan los fijos. La app los pide una vez al conectar, en `/open-models`.

- Todos pasan por la llave `AGNTIA_CODE`. Codex solo habla la API Responses, así que un proveedor compatible que solo tenga `chat/completions` (NVIDIA, Gemini…) se usa a través de OpenRouter, no con su llave.
- El precio es el que publica OpenRouter, por millón de palabras partidas. No hay tope por modelo: el tope es el que tenga la llave.
- Los gratis se llenan a menudo: entonces el turno falla y basta con elegir otro.
- El modelo se cambia dentro del chat; de Ethical Hacker no se sale ni se entra.

![Elegir modelo en Agntia Code](ux-estilo/referencias/38-modelos-en-agntia-code.jpg)

### Terminal «Servidor»

Entra con el usuario que diga `CODE_TERMINAL_SERVER`. Como puede tener permisos de administrador, el modelo lee ese terminal si se le pide, pero [no puede escribir en él](../../apps/server/src/code/terminal-control.ts). Solo lo abre el fundador.

Corre en [su propio proceso](../../apps/computer/coder-servidor.sh), con otro usuario, otra carpeta (`/workspace/servidor`) y otra llave que los demás terminales; el puente [los junta en una sola lista](../../apps/server/src/code/terminal-client.ts). Su llave se crea en `/workspace/servidor/.ssh/agntia-server`, con el archivo `agntia-server-known-hosts` al lado. Si queda una llave de antes en la carpeta de los terminales normales, este terminal no arranca hasta que se quite.
