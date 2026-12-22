# 04 · La inteligencia dentro del expediente

La inteligencia no es una pantalla aparte: es lo que hace que el expediente se entienda y avance.

| Pieza | Papel en el expediente | En pantalla | Estado en `main` |
|---|---|---|---|
| **Fast** | Habla de él con los hechos delante | Conversación | Funciona; falta darle el expediente como contexto |
| **Slow** | Repasa cambios, encuentra huecos y propone el siguiente paso | «He visto algo» + propuesta | Cola y propuestas hechas; necesita proceso de fondo y un rol ejecutor configurado |
| **Kernel** | Decide si un paso puede darse | «Necesita tu OK» | Hecho; toda propuesta de Slow va a revisión |
| **SOP y capacidades** | Hacen el trabajo | «En marcha», «Hecho y comprobado» | Hechos; varios paquetes necesitan activación y fuente de datos |
| **RAG** | Trae catálogo, criterios y casos | «Según…» con su documento | Hecho; por profesional si está publicado |
| **Grafo cognitivo** | Une cada idea con su prueba | «¿De dónde sale?» | Solo da por verificada la relación «deriva de» |
| **Grafo de negocio** | Une empresa, propuesta, dinero y entrega | Recorrido y pestañas | Existe; sin uso en las pantallas |
| **Attention** | Ordena qué mirar primero | «Lo importante ahora» | Existe; ninguna pantalla lo consulta |
| **JEV** | Contrasta y clasifica, sin autoridad | «Contrastado» o «Con dudas» | Construido, sin conectar; actúan reglas simples |
| **Bitácora** | Cuenta los cambios cada diez minutos | Línea de tiempo | Solo diseñada |

## Que un hecho llegue a la memoria

```text
cambia el expediente ─► evento ─► tarjeta con su prueba ─► memoria y grafo
                                                    └─► Slow lo repasa ─► propuesta ─► tu OK
```

El cambio de paso y su evento se guardan juntos. Si el evento se perdiera, la memoria contaría una historia distinta de la pantalla.

**Tarjetas del núcleo, usadas con criterio** (`agntiapro.cards@1.0.0`):

| Tarjeta | Ejemplo en un expediente |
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

1. **Urgencia calculada del expediente.** Respuesta sin atender, anticipo vencido, cita cercana, promesa con fecha. Es determinista y se puede explicar: «primero porque contestó hace tres horas».
2. **Palabras sin tilde y con variantes.** El buscador propio ya lo resuelve; reutilizar su analizador en lugar de comparar literalmente.
3. **Parecido por significado**, cuando haya clave de embeddings y se haya medido que mejora. No antes.

## Slow: propuestas que valgan la pena

Una propuesta se muestra solo si dice **qué**, **por qué** (con su prueba) y **qué pasa si no se hace**. Una por expediente a la vez; si cambian los hechos, caduca. Si se rechaza, se guarda el motivo y no vuelve igual.

## Aprender sin mezclar clientes

El patrón puede reutilizarse; los datos del cliente, no. Juan prepara el aprendizaje sin nombres, lo revisa y tú decides si pasa a procedimiento. Nada se activa solo.

## La bitácora

Usa el planificador existente, con marca de hasta dónde leyó. Un tramo sin novedades se registra y no avisa. Sus frases salen de eventos; el modelo ordena y redacta, no añade.

## El futuro «cada cliente en su caja»

Con `MULTI_TENANT_SHARED=true`, Cognition V2 no se activa a propósito, porque el aislamiento de sus tablas no está certificado. En el uso actual no afecta. Para no pagarlo después:

- todo registro nuevo nace con su empresa y se lee con el almacén que ya la impone;
- ninguna proyección usa un identificador global de expediente sin empresa;
- cada corte lleva una prueba con dos empresas;
- la certificación de esas tablas es un trabajo propio y **previo** al primer cliente alojado.
