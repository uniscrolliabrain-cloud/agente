# Tablero

Única lista de estado de esta campaña. Se actualiza al terminar cada ficha, con su prueba.

Estados: PENDIENTE, EN CURSO, HECHA, FALLIDA, ESPERA AL FOUNDER.

## Fase 0. Que el servidor responda

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F0-01 | Reiniciar la API y guardar los registros | 1 | founder o Claude con permiso | PENDIENTE | |
| F0-02 | Encontrar la causa del cuelgue | 2 | agente | PENDIENTE | |
| F0-03 | Arreglar la causa | 3 | agente | PENDIENTE | |
| F0-04 | Arreglar el workflow «Deploy» | 1 | agente | PENDIENTE | |
| F0-05 | Comprobar las claves de los modelos | 2 | founder | PENDIENTE | |
| F0-06 | Probar LAIA de verdad | 3 | founder | PENDIENTE | |

## Fase 1. Un agente que trabaja por GitHub

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F1-01 | Definir la ficha de trabajo | 1 | agente | PENDIENTE | |
| F1-02 | Comprobador de cambios | 2 | agente | PENDIENTE | |
| F1-03 | Workflow: parte del agente | 2 | agente | PENDIENTE | |
| F1-04 | Workflow: publicar la rama | 3 | agente | PENDIENTE | |
| F1-05 | Workflow: probar el resultado | 4 | agente | PENDIENTE | |
| F1-06 | Recibo final | 5 | agente | PENDIENTE | |
| F1-07 | Conector de GitHub: lanzar | 3 | agente | PENDIENTE | |
| F1-08 | Conector de GitHub: seguimiento | 6 | agente | PENDIENTE | |
| F1-09 | Conector de GitHub: cancelar | 7 | agente | PENDIENTE | |
| F1-10 | Elegir motor: GitHub o Computer | 8 | agente | PENDIENTE | |
| F1-11 | Crear el permiso de GitHub | 1 | founder | PENDIENTE | |
| F1-12 | Primera ejecución real | 9 | agente + founder | PENDIENTE | |

## Fase 2. Terminal que funciona

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F2-01 | Quitar el bloqueo de producción | 1 | agente | PENDIENTE | |
| F2-02 | Crear el procedimiento de código | 2 | agente | PENDIENTE | |
| F2-03 | Crear el rol «coder» e instalarlo | 3 | agente | PENDIENTE | |
| F2-04 | Decir por qué está apagado | 9 | agente | PENDIENTE | |
| F2-05 | Admitir motor, modelo y textos largos | 2 | agente | PENDIENTE | |
| F2-06 | Cancelar de verdad | 8 | agente | PENDIENTE | |
| F2-07 | Guardar salida y enlaces | 7 | agente | PENDIENTE | |
| F2-08 | Pantalla: estado y motivo | 10 | agente | PENDIENTE | |
| F2-09 | Pantalla: controles y salida | 11 | agente | PENDIENTE | |
| F2-10 | Modo comando | 12 | agente | PENDIENTE | |
| F2-11 | Encender el terminal | 12 | founder + Claude | PENDIENTE | |
| F2-12 | Prueba real del terminal | 13 | founder | PENDIENTE | |

## Fase 3. El manager de campaña

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F3-01 | Guardar el doc de campaña | 2 | agente | PENDIENTE | |
| F3-02 | Leer las fichas del doc | 2 | agente | PENDIENTE | |
| F3-03 | Revisor automático del reparto | 3 | agente | PENDIENTE | |
| F3-04 | Rutas del doc | 10 | agente | PENDIENTE | |
| F3-05 | El manager propone fichas | 11 | agente | PENDIENTE | |
| F3-06 | Dos chats a la vez | 1 | agente | PENDIENTE | |
| F3-07 | Panel lateral del manager | 2 | agente | PENDIENTE | |
| F3-08 | Doc al lado del chat | 11 | agente | PENDIENTE | |
| F3-09 | De la conversación al doc | 12 | agente | PENDIENTE | |
| F3-10 | Aprobar y guardar en GitHub | 13 | agente | PENDIENTE | |

## Fase 4. De 1 a 12 agentes

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F4-01 | Guardar a quién le toca qué | 3 | agente | PENDIENTE | |
| F4-02 | Un chat por agente | 4 | agente | PENDIENTE | |
| F4-03 | Destino verificado | 9 | agente | PENDIENTE | |
| F4-04 | Repartidor automático | 14 | agente | PENDIENTE | |
| F4-05 | Resultado en el chat del agente | 15 | agente | PENDIENTE | |
| F4-06 | Informe de vuelta al manager | 16 | agente | PENDIENTE | |
| F4-07 | Turnos automáticos opcionales | 17 | agente | PENDIENTE | |
| F4-08 | Panel de agentes | 15 | agente | PENDIENTE | |
| F4-09 | Parar y repetir | 16 | agente | PENDIENTE | |
| F4-10 | Límite de gasto | 15 | agente | PENDIENTE | |
| F4-11 | Prueba real con 1 agente | 17 | founder | PENDIENTE | |
| F4-12 | Prueba real con 3 y con 12 | 18 | founder | PENDIENTE | |

## Fase 5. Unir el trabajo sin caos

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F5-01 | Orden de unión | 4 | agente | PENDIENTE | |
| F5-02 | Unir las ramas | 5 | agente | PENDIENTE | |
| F5-03 | Los choques son fichas | 15 | agente | PENDIENTE | |
| F5-04 | Un solo PR | 6 | agente | PENDIENTE | |
| F5-05 | Botón de fusionar | 17 | agente | PENDIENTE | |

## Fase 6. Todo lo demás, hecho desde Code

| Ficha | Trabajo | Turno | Quién | Estado | Prueba |
|---|---|---|---|---|---|
| F6-01 | Cerrar repositorios y ramas (PR 158) | 18 | agente | PENDIENTE | |
| F6-02 | Modelos, gasto y permisos | 19 | agente | PENDIENTE | |
| F6-03 | Consola instantánea | 14 | agente | PENDIENTE | |
| F6-04 | Editor y archivos | 19 | agente | PENDIENTE | |
| F6-05 | Revisión de cambios | 20 | agente | PENDIENTE | |
| F6-06 | Alta de otros repositorios | 20 | agente | PENDIENTE | |
| F6-07 | Ordenar las ramas | 19 | agente | PENDIENTE | |

## Reparto por turnos

Las fichas del mismo turno pueden ir en paralelo: el generador comprobó que no comparten archivos declarados. F0-03 y F0-04 se revisan cuando se sepan sus archivos.

| Turno | Fichas |
|---|---|
| 1 | F0-01, F0-04, F1-01, F1-11, F2-01, F3-06 |
| 2 | F0-02, F0-05, F1-02, F1-03, F2-02, F2-05, F3-01, F3-02, F3-07 |
| 3 | F0-03, F0-06, F1-04, F1-07, F2-03, F3-03, F4-01 |
| 4 | F1-05, F4-02, F5-01 |
| 5 | F1-06, F5-02 |
| 6 | F1-08, F5-04 |
| 7 | F1-09, F2-07 |
| 8 | F1-10, F2-06 |
| 9 | F1-12, F2-04, F4-03 |
| 10 | F2-08, F3-04 |
| 11 | F2-09, F3-05, F3-08 |
| 12 | F2-10, F2-11, F3-09 |
| 13 | F2-12, F3-10 |
| 14 | F4-04, F6-03 |
| 15 | F4-05, F4-08, F4-10, F5-03 |
| 16 | F4-06, F4-09 |
| 17 | F4-07, F4-11, F5-05 |
| 18 | F4-12, F6-01 |
| 19 | F6-02, F6-04, F6-07 |
| 20 | F6-05, F6-06 |
