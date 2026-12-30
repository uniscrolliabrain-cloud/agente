# Pruebas y riesgos

## Pruebas que tienen que existir

| | Situación | Tiene que pasar | Puerta |
|---|---|---|---|
| P01 | Sin llave, falsa, caducada o quitada | 401 | G1, G2 |
| P02 | Llave usada en `/api/*`, y sesión usada en `/mcp` | 401 las dos | G2 |
| P03 | Persona apagada, fuera de la empresa o empresa suspendida | 403 en la petición siguiente | G1, G2 |
| P04 | La base no responde | 503, nunca dentro | G1 |
| P05 | Dos empresas a la vez con el mismo nombre de ficha | Cada una ve lo suyo | G2 |
| P06 | Espacio de juegos | 403 | G2 |
| P07 | Llave de mirar que pide cambiar | Se niega en el servidor | G2 |
| P08 | Herramienta nueva sin clasificar | La prueba falla y no se publica | G2 |
| P09 | Interruptor quitado | `/mcp` no existe | G2 |
| P10 | Demasiadas peticiones, entrada enorme o salida enorme | Se corta y se dice | G2 |
| P11 | Correo o documento con órdenes dentro | Llega marcado como dato | G4 |
| P12 | Una parte de `al_dia` falla | Lo dice y da el resto | G4 |
| P13 | Cualquier cambio | Firmado «Claude, para…» | G5 |
| P14 | Intentar aprobar, pagar, firmar, archivar o borrar | Se niega | G5, G6 |
| P15 | La misma orden repetida, o dos a la vez | Un solo cambio | G6 |
| P16 | Corte entre hacer y contestar | «No se sabe»; no se repite | G6 |
| P17 | Preparar correo, WhatsApp o cita | Nada sale | G6 |
| P18 | Encargo con el profesional en pausa o sin tope | Se dice; no se ejecuta | G7 |
| P19 | Mirar durante una hora | Ningún agente se despierta | G7 |
| P20 | Segundo Claude sin el chat del primero | Sigue el trabajo | G8 |
| P21 | «Borrar y olvidar» | Se borran relevos y órdenes guardadas; la memoria no se para | G6, G8 |
| P22 | La llave en registros y errores | No aparece | G1, G2 |

P05, P15, P16 y P21 se pasan también con PostgreSQL de verdad, no solo con la base de pruebas.

## Aceptación con clientes reales

Las hace el fundador con quien lleve la campaña. Hasta entonces: NO EJECUTADAS.

1. Claude Code en una terminal: «ponte al día y dime qué me espera hoy».
2. Este chat, con el conector puesto: lo mismo.
3. «Apunta una llamada mañana a las diez y deja preparada la respuesta a ese correo». Se ve en la agenda con su nombre, y el correo espera.
4. «Encarga a Marcos…». Se ejecuta y se cuenta lo que salió, sin adornos.
5. Cerrar, abrir otro Claude y seguir.
6. Quitar la llave mientras trabaja. Se corta.

## Riesgos

| Riesgo | Qué lo frena | Qué queda |
|---|---|---|
| Roban la llave | Se quita al momento, caduca, no abre `/api/*`, no aprueba y no envía | Quien la tenga lee lo que tú ves hasta que la quites |
| Un correo engaña a Claude | Lo leído va marcado como dato; lo que sale fuera espera el sí | Podría cambiar una ficha o un documento. Queda firmado, y los documentos guardan versiones |
| Dos Claude a la vez | Versiones en agenda y fichas; órdenes reservadas | El segundo puede tener que volver a mirar |
| Gasto | Mirar no despierta a nadie; tope diario | Los encargos gastan, como hoy |
| Un permiso nuevo se cuela | Catálogo cerrado y su prueba | Revisar cada cambio del catálogo |
| La memoria aprende algo falso | Origen y autor propios; no cuenta como dicho por la persona | Puede hacer falta retirar una nota |
| Cambia el protocolo | Versiones aceptadas en una lista y prueba con un cliente real | Mantenerlo |

## Volver atrás

1. **Una llave:** quitarla. Efecto inmediato.
2. **Todo:** quitar `MCP_EMPRESA_ENABLED` y reiniciar. La ruta desaparece.
3. **El código:** revertir el PR. Los datos nuevos son aparte y no estorban; no hay que tocar ninguna tabla.

Lo ya hecho en fichas, agenda o documentos no se deshace solo: se busca por su firma en el diario.

## Cuándo se para

- Una prueba de aislamiento entre empresas falla.
- Algo sale fuera sin el sí.
- Hace falta cambiar permisos, tablas o el contrato de la memoria.
- Tres arreglos distintos no funcionan.
