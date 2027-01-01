# Campaña: Claude maneja AgntiaPro

Validada por el fundador el 31-12-2026. Sale del [audit](AUDIT-ENTRADA-DE-AGENTES.md) y del [registro](REGISTRO.md).

**Qué es:** el fundador crea la entrada (API, MCP y SDK) y da una clave. Claude opera el software como lo haría él. «Auditor» es el nombre y el sitio de Claude dentro. No es otro agente con otro modelo.

**Permisos:** ve todo Agntia Pro y puede trabajar, sin caducidad. Queda escrito que fue Claude. Al quitar la clave, deja de entrar. Tarjeta solo para pagar y borrar para siempre.

| Fase | Qué | Hecha cuando |
|---|---|---|
| 1. La clave | Se crea y se quita en Ajustes. Dice quién conduce, para quién y en qué empresa | Claude entra con ella y, al quitarla, deja de entrar |
| 2. API y MCP para ver | Chats, correo, Drive, agenda, fichas, proyectos, procesos y observación | Claude dice desde fuera cómo va la empresa, con pruebas |
| 3. Manejar | Crear, cambiar, mandar trabajo a los agentes, lanzar procesos, preparar o enviar. Todo pasa por el kernel | Termina entero un trabajo real |
| 4. El chat de dentro, el coche | Un chat en AgntiaPro donde contesta Claude con las mismas herramientas. Lo hablado y lo hecho se guarda en AgntiaPro y se lee desde los dos sitios | Lo dicho allí se sabe aquí |
| 5. SDK | La misma entrada para programar: Claude Code, Codex y, más adelante, clientes | Un programa pequeño hace un trabajo completo |

**Regla de la fase 4: el contexto se ve, no manda.** En el chat de Claude, lo que preparan Slow y el Presenter no entra en sus instrucciones. Llega aparte, con su etiqueta, como un dato que se puede auditar. Se guarda lo entregado tal cual, para comparar qué dijo la persona, qué entregó el Presenter y qué contestó cada uno. Hecha cuando: un contexto falso puesto a propósito no cambia lo que Claude hace, y Claude lo señala.

**Cómo se trabaja:** primero la 1. Después, la 2 y la pantalla del chat a la vez, en ramas y worktrees separados. Cada fase cierra con simulaciones, tests y CI. El código se cambia solo por GitHub.

**Dónde va la clave:** en el entorno o Doppler para Claude Code y Codex; en un conector para el chat de Claude. Nunca escrita en una conversación.

**Sin cambiar:** las conversaciones de otras personas con cuenta propia siguen sin verse, como hoy.
