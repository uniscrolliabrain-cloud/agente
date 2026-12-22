# 03 · Día 1 de Marcos, de verdad

Es el primer recorrido porque termina en algo útil: empresas reales diagnosticadas y borradores listos. No depende de que nadie conteste.

| Ventana | Qué pasa | Pieza existente | Qué falta | Queda guardado |
|---|---|---|---|---|
| 1 · Segmentos y zonas | Marcos propone dos o tres segmentos y dice qué no sabe | buscador, RAG | Paso que los guarde como hipótesis | Segmentos elegidos por ti |
| 2 · Recuperar empresas | Busca, muestra candidatas y **tú aceptas** | `POST /api/leads/discover` y `/accept` | Pantalla; crear expediente al aceptar | Fichas + expedientes «Descubierta» |
| 3 · Cualificar | Puntúa el encaje y señala datos que faltan | `investigar-leads` (hasta 50 fichas) | Escribir el resultado en cada expediente | «Cualificada» |
| 4 · Auditar su web | Tres hallazgos: hecho o hipótesis | `auditar-web-lead` | Una tarea por empresa; caso «sin web» | «Diagnosticada» |
| 5 · Elegir intervención | Relaciona hallazgo con uno de los cinco servicios | `agency.json`, RAG | Petición a Pedro y a Antonio | Oferta candidata, sin precio si no está aprobado |
| 6 · Preparar contacto | Juan revisa el permiso; Marcos redacta | `verificar-base-contacto`, `primer-contacto` | Consultar oposición antes; borrador ligado al expediente | Borradores esperando tu OK |
| 7 · Organizar demos | Solo si alguien ha respondido | `agendar-discovery-call` | Disponibilidad real, hora de Canarias | Propuestas de cita, o «sin respuestas todavía» |
| 8 · Cerrar el día | Cuenta lo ocurrido con cifras calculadas | `revisar-pipeline` | Leer expedientes en vez de `business-records` | Parte del día y siguiente lote |

## Detalles que deciden si funciona

- **Puntuación no es necesidad.** La nota actual mide reseñas, web, teléfono y palabras. Un negocio puede encajar y no necesitar nada. Se enseñan por separado.
- **El diagnóstico cita lo que vio.** Si la web no carga, se dice; no se deduce un problema.
- **No se prueban formularios ajenos** ni se buscan fallos de seguridad.
- **Un teléfono público no es permiso.** El permiso es un paso propio, con responsable.
- **Fallo de una empresa, no del lote.** Cada una va en su tarea; las demás siguen.
- **Google Places cuesta dinero.** Antes de cada búsqueda se ve cuántas consultas va a gastar y hay un tope que fijas tú.
- **Las ventanas no frenan.** Si termina antes, sigue con lo siguiente.

## Lo que verás al terminar

En «Hoy», una frase calculada y no redactada de memoria: empresas aceptadas, diagnosticadas, borradores esperando tu OK y qué quedó sin saber. Si fue cero, dirá cero.

## Terminado significa

1. Se hace con un segmento real, en el teléfono, sin tocar la base a mano.
2. Se cierra la app y todo sigue en el mismo punto.
3. Repetir la búsqueda no duplica empresas ni expedientes.
4. Una empresa con oposición no llega a tener borrador.
5. Nada sale fuera sin tu OK.
6. Marcos responde en el chat por una de esas empresas con datos correctos, y dice lo que no sabe.
