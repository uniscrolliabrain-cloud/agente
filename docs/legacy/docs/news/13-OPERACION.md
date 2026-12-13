# 13 — Operación, preparación predictiva y coste

No generar toda noticia para todos los usuarios antes de que exista intención. Investigar acontecimientos una vez, conservar brief factual permitido y reutilizarlo. Preparar variantes editoriales en función de relevancia, vigencia, presupuesto y probabilidad de consumo. Las variantes con contexto privado se aíslan; únicamente activos y corpus realmente compartibles pueden reutilizarse transversalmente.

## Circuitos de trabajo
| Circuito | Estrategia propuesta |
|---|---|
| Ingestión | Calendario por fuente, frecuencia y vigencia; backoff y cuota |
| Brief común | Dedupe por acontecimiento/revisión y reuso de fuentes |
| Edición personal | Contexto mínimo autorizado, generación por lote o bajo demanda |
| Activos visuales | Biblioteca y composición antes de render único; fallback sin imagen |
| Extensión | Solo cuando se solicita o hay justificación de preparación acotada |
| Corrección | Invalidar versiones, índices, caché y piezas descendientes |

Priorizar lectura rápida: mostrar noticias autorizadas preparadas, no bloquear feed por inferencia o render. La generación se hace en trabajo durable y acotado, no en el hilo del frontend. Limitar tamaño, profundidad, frecuencia, concurrencia, tokens y coste por finalidad. El presupuesto se controla mediante mecanismos nativos; cancelación y recuperación no deben producir doble publicación. Si un proveedor responde ambiguamente, reconciliar antes de repetir un efecto.

## Cache y tiempo
Clave lógica: story revision, template revision, locale, policy scope, context revision, render mode. No incluir contenido privado en identificadores observables. TTL según tipo: noticia urgente, marcador deportivo, análisis estable, agenda, receta. No fijar ventanas numéricas sin fuentes y pruebas. Diferenciar publishedAt, eventTime, observedAt y expiry; mostrar última actualización. Al cambiar perfil o tenant, comprobar pertenencia antes de servir. Al revocar fuente o permiso, invalidar cache incluso si aún no expiró.

## Observabilidad
Medir latencia a primera pieza, carga por scroll y expansión, freshness, errores por fuente, coste por edición/imagen/extensión, cobertura, citas, duplicados, correcciones y reuso. Separar métricas operativas de comportamiento individual; sin textos privados, ubicación exacta o intereses sensibles en etiquetas. No usar métricas de engagement como objetivo único. Reutilizar VIVA/OTel/Observer cuando verificados; no afirmar integración actual. 
