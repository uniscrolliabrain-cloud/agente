# Ensayo: la campaña simulada

30 de diciembre de 2026. Se hizo una puerta de prueba en una copia aparte, con una empresa inventada y sin red a proveedores. **Ese código se tira:** servía para aprender, no para entregar.

«Ejecutado» es lo que se probó de verdad. «Sobre el papel» es lo que se recorrió leyendo el código.

| Turno | Qué se simuló | Cómo | Qué salió | Consecuencia |
|---|---|---|---|---|
| 0 | Punto de partida | Ejecutado | Tipos y siete auditorías bien. 45 pruebas de arquitectura y contratos y 36 de lo cercano, todas pasan | La base está sana |
| 1 | Crear una llave | Ejecutado | Se guarda su huella, no la llave | Sirve el modelo de las sesiones |
| 2 | Entrar mal | Ejecutado | Sin llave 401. Con una sesión de persona 401. La llave en `/api/agenda` 401 | Las dos puertas quedan separadas |
| 3 | Entrar en empresa ajena | Ejecutado | 403 | Vale el permiso de siempre |
| 4 | Mirar | Ejecutado | 15 herramientas, unos 7.800 caracteres de lista. Unos 21 ms por consulta en local | Cabe de sobra |
| 5 | Llave de mirar que intenta escribir | Ejecutado | «Herramienta desconocida» | Se decide en el servidor, no en el cliente |
| 6 | Trabajar | Ejecutado | 26 herramientas, unos 18.900 caracteres. Apunta en la agenda y crea una ficha | **F1:** firmado por LAIA |
| 7 | Arreglar la firma | Ejecutado | «Claude, para Alfonso» en la ficha, y Claude en el diario de fichas, hojas, Drive y agenda. Dos archivos cambiados. 38 pruebas cercanas, 45 de arquitectura, tipos y auditorías siguen pasando | G5 es pequeña |
| 8 | Repetir la misma orden | Ejecutado | Dos fichas, dos hojas y dos documentos | **F2.** G6 va antes de dejarle escribir |
| 9 | Quitar la llave | Ejecutado | 401 en la petición siguiente | Se corta al momento |
| 10 | Desactivar a la persona | Ejecutado | 403 | La llave no sobrevive a su dueño |
| 11 | Petición desde otra web | Ejecutado | 403 | Ya lo cubre el servidor |
| 12 | Conectar Claude Code de verdad (2.1.358) | Ejecutado, **a medias** | El servidor vio el saludo, la conexión y la petición de la lista, todo bien. La orden `claude mcp list` no terminó en 30 segundos y no enseñó «conectado» | Se entienden, pero falta verlo entero. Se exige en G2 |
| 13 | Correo del fundador | Sobre el papel | Solo una parte de los buzones | **F3** |
| 14 | Encargar a un profesional | Sobre el papel | No aparece sin mensaje, y podría quedarse en cola | **F5 y F6** |
| 15 | Recordar | Sobre el papel | Se niega sin mensaje | **F4** |
| 16 | Relevo a otro Claude | Sobre el papel | No hay dónde dejarlo | G8 |
| 17 | Quitar a alguien de la empresa con llave viva | Sobre el papel | La misma comprobación que el turno 3 | Prueba propia en G1 |
| 18 | Volver atrás | Sobre el papel | Sin el interruptor, la ruta no existe | Prueba propia en G2 |

## Lo que cambió en el plan

1. **OAuth pasa al final.** Iba a hacer falta para este chat; ya no.
2. **La defensa contra repetir va en la puerta,** una vez para todas las herramientas, y no en cada una.
3. **Escribir espera** a tener firma y defensa: G5 y G6 antes que cualquier llave de trabajar.
4. **Una llave no es una sesión.** Se descarta alargar las sesiones de persona.

## Lo que el ensayo no demuestra

Google, correo y WhatsApp reales. PostgreSQL de verdad. La empresa real con sus datos. Un modelo usando las herramientas por su cuenta. Este chat conectado. Todo eso son pruebas de aceptación de las puertas.
