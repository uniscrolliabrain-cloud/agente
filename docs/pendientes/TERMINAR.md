# Terminar todo

28 de diciembre de 2026. El fundador ha decidido terminar el repositorio. Este es el orden, qué está hecho en la rama `terminar-todo` y qué falta. No se rehace nada: se conecta lo que ya hay.

| Paso | Hecho en la rama | Falta |
|---|---|---|
| 1. Seguridad | Sin empresa conocida se rechaza. La copia cifrada a Google Drive está preparada en el servidor | El permiso de Google del fundador para encender la copia |
| 2. Verdad | A medias y sin hacer se dicen. Se aprueba lo que se ve. Una llamada no se repite | — |
| 3. Nada se pierde | Acciones, fichas y grafo se guardan con su aviso. Un aviso malo se aparta y no para a los demás. Reloj con hora local | El correo guarda primero y avisa después; un corte justo en medio pierde ese aviso, no el correo |
| 4. Memoria | Quién, para quién y qué salió, en frases | — |
| 5. Datos de clientes | «Borrar y olvidar», aviso al borrar, correo semanal apagado, anonimizador, registro sin correos | Encender el correo semanal. Revisión legal. Pasar el anonimizador por cualquier salida nueva de datos |
| 6. Hablar y hacer | Encargar procedimientos y llevar la agenda desde el chat. Once recetas cargadas en producción el 28-12-2026 | — «Cuéntame todo de…» ya junta fichas, lo relacionado, notas, documentos y chats (`todo_de`) |
| 7. Todas las apps | Fichas, Drive, agenda, alarmas y Hojas cuentan lo que hace un agente. Tope de uso al día | Estudio y Gaming no se manejan desde el chat. Niveles «solo / prepara / contigo» |
| 8. Bosque, voces y lo rescatado | El bosque de las dos orillas, Nácar y Aérea (`/nacar/`), la prueba de voces en directo y las auditorías de todos los agentes | Probar los tres en un móvil de verdad |
| 9. Cierre | — | Dos revisiones seguidas, de agentes distintos, sin fallos graves |

## Interruptores

| Variable | Qué hace | De fábrica |
|---|---|---|
| `CHATS_SEMANALES=1` | Envía los lunes, de 9 a 21 en la hora de cada persona, un correo con el enlace a sus chats. Necesita `EMAIL_FROM` y Resend | Apagado |
| `TOPE_TOKENS_DIA` | Tope diario por empresa. Las alarmas paran a la mitad | 3.000.000 |

## Recetas

`npx tsx scripts/cargar-recetas.ts` enseña lo que haría. No carga nada sin confirmarlo, y tiene la orden contraria para quitarlas. En producción, solo con el sí del fundador.

## Qué hace y qué no el anonimizador

Quita correos, teléfonos, documentos, cuentas, tarjetas, enlaces y los nombres que se le den o que alguien diga al presentarse. Un nombre suelto que nadie le ha dado puede quedar: no sirve por sí solo para declarar anónimo un texto.
