# 05 · La inteligencia sobre toda la empresa

La inteligencia no es una pantalla aparte ni vive dentro de un cliente. Su mayor valor está **entre líneas**: ver que lo que Carla oye, lo que Marcos audita y lo que Pedro repara es el mismo problema.

## Lo que debe ser capaz de notar

| Situación | Quién gana |
|---|---|
| Tres empresas de una zona comparten un fallo | Ana tiene campaña; Pedro, plantilla |
| Una pregunta se repite en conversaciones | Juan crea ficha; Carla, contenido |
| Una oferta vende bien y deja poco | Antonio avisa; dirección decide |
| Una pieza publicada cita un dato ya corregido | Ana la revisa |
| Dos personas preparan lo mismo | LAIA las junta |
| Una espera no es real | El trabajo sigue por otro lado |
| Una práctica ha funcionado varias veces | Se propone como pieza |

| Parte | Papel | En pantalla | Estado en `main` |
|---|---|---|---|
| **Fast** | Habla con los hechos delante | Conversación | Funciona; falta darle como contexto el asunto abierto |
| **Slow** | Repasa cambios, encuentra huecos y propone el siguiente paso | «He visto algo» + propuesta | Cola y propuestas hechas; necesita proceso de fondo y un rol ejecutor configurado |
| **Kernel** | Decide si un paso puede darse | «Necesita tu OK» | Hecho; toda propuesta de Slow va a revisión |
| **SOP y capacidades** | Hacen el trabajo, combinados en piezas | «En marcha», «Hecho y comprobado» | Hechos; varios paquetes necesitan activación y fuente de datos |
| **RAG** | Trae catálogo, criterios y casos | «Según…» con su documento | Hecho; por profesional si está publicado |
| **Grafo cognitivo** | Une cada idea con su prueba | «¿De dónde sale?» | Solo da por verificada la relación «deriva de» |
| **Grafo de negocio** | Une los objetos de la empresa | El asunto con todo lo aportado | Existe; sin uso en las pantallas |
| **Attention** | Ordena qué mirar primero | «Lo importante ahora» | Existe; ninguna pantalla lo consulta |
| **JEV** | Contrasta y clasifica, sin autoridad | «Contrastado» o «Con dudas» | Construido, sin conectar; actúan reglas simples |
| **Bitácora** | Cuenta los cambios cada diez minutos | Línea de tiempo | Solo diseñada |

## Que un hecho llegue a la memoria

```text
resultado nuevo ─► evento ─► tarjeta con su prueba ─► memoria y grafo
                                                    └─► Slow lo repasa ─► propuesta ─► tu OK
```

El resultado y su evento se guardan juntos. Si el evento se perdiera, la memoria contaría una historia distinta de la pantalla.

**Tarjetas del núcleo, usadas con criterio** (`agntiapro.cards@1.0.0`):

| Tarjeta | Ejemplo |
|---|---|
| observación | «El botón de reservas lleva a una página que no existe» |
| hipótesis | «Puede estar perdiendo citas por la tarde» |
| hueco | «No sabemos quién decide» |
| riesgo | «Promete una fecha que Pedro no ha confirmado» |
| oportunidad | «Tiene dos locales con el mismo problema» |
| decisión | «Opciones de alcance» — no es permiso |
| resultado | «Formulario probado, llegó a su correo» |
| procedimiento | «Cómo arreglamos este caso la otra vez» |

## Attention: decirlo como es

Hoy no usa vectores. Suma relevancia, urgencia, novedad y coincidencia literal de palabras. Tres mejoras, en orden de rendimiento:

1. **Urgencia calculada.** Respuesta sin atender, compañero esperando, anticipo vencido, cita cercana, promesa con fecha. Es determinista y se puede explicar: «primero porque contestó hace tres horas».
2. **Palabras sin tilde y con variantes.** El buscador propio ya lo resuelve; reutilizar su analizador en lugar de comparar literalmente.
3. **Parecido por significado**, cuando haya clave de embeddings y se haya medido que mejora. No antes.

## Slow: propuestas que valgan la pena

Una propuesta se muestra solo si dice **qué**, **por qué** (con su prueba) y **qué pasa si no se hace**. Una por asunto a la vez; si cambian los hechos, caduca. Si se rechaza, se guarda el motivo y no vuelve igual.

## Aprender: de la experiencia a la pieza

El motor ya guarda aprendizajes propuestos (`procedural-learning`) y la fábrica de patrones sabe partir de uno. El recorrido sería: trabajo repetido con buen resultado → propuesta → borrador de pieza → revisión de Juan y del responsable → decisión de dirección → pieza disponible. Es la forma de que la empresa produzca sus propios boilerplates.

## Aprender sin mezclar clientes

El patrón puede reutilizarse; los datos del cliente, no. Juan prepara el aprendizaje sin nombres, lo revisa y tú decides si pasa a procedimiento. Nada se activa solo.

## La bitácora

Usa el planificador existente, con marca de hasta dónde leyó. Un tramo sin novedades se registra y no avisa. Sus frases salen de eventos; el modelo ordena y redacta, no añade.

## El futuro «cada cliente en su caja»

Con `MULTI_TENANT_SHARED=true`, Cognition V2 no se activa a propósito, porque el aislamiento de sus tablas no está certificado. En el uso actual no afecta. Para no pagarlo después:

- todo registro nuevo nace con su empresa y se lee con el almacén que ya la impone;
- ninguna proyección usa un identificador global sin empresa;
- cada corte lleva una prueba con dos empresas;
- la certificación de esas tablas es un trabajo propio y **previo** al primer cliente alojado.
