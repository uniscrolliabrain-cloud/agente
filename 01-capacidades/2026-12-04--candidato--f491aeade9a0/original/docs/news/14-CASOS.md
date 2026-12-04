# 14 — Casos ilustrativos y aceptación

Todos los casos son sintéticos; no representan noticias ni usuarios actuales. No se han ejecutado pruebas.

## Ediciones
A. Persona que desarrolla software: un acontecimiento técnico con explicación avanzada, noticia de su ciudad elegida, resultado deportivo verificado y receta de interés. Otra persona ve el mismo acontecimiento técnico con lenguaje sencillo. Ambas versiones mantienen cifras, fechas, fuentes y certeza.
B. Una profesional elige aprender un concepto; abre una pieza, amplía el acordeón, consulta un ejemplo y decide guardar material en TRAINING. El clic no se registra como competencia.
C. Un usuario explora preferencias de imagen, elige entre dos estilos, ve preview de la misma noticia y guarda uno. Puede salir sin guardar o cambiarlo después.
D. Una discusión social viral contiene un rumor y un documento verificable. El deep dive diferencia afirmación, evidencia y opiniones; no atribuye representatividad a comentarios.
E. Una noticia local caduca o se corrige. La edición y sus extensiones se invalidan; se muestra la fuente actualizada y se mantiene la posición del feed.
F. Una noticia empresarial relaciona información externa con proyecto privado permitido. Al compartir, la versión pública excluye esa relación. Otro tenant no puede reconstruirla.
G. Usuario sin perfil: feed de actualidad general, posibilidad de configurar preferencias voluntariamente. El usuario silencia un tema y puede revertirlo.

## Gates propuestos
| ID | Aceptación futura |
|---|---|
| G01 | Slide lateral y alternativa accesible; sin romper navegación actual |
| G02 | Scroll y acordeones conservan ancla y estado; extensión cancelable |
| G03 | Dos ediciones con estilo distinto conservan todos los hechos materiales |
| G04 | Fuentes, licencia, tiempos, incertidumbre y correcciones trazables |
| G05 | Noticia viral sin evidencia no pasa como hecho; dedupe de republicaciones |
| G06 | Ciudad elegida, deporte y ocio aparecen sin requerir ubicación precisa |
| G07 | Experiencia de preferencias disfrutable, omisible, editable y con preview |
| G08 | Preferencia explícita prevalece ante inferencia errónea; pausa y reset efectivos |
| G09 | No fuga entre tenants ni perfiles; revocación invalida derivados y cache |
| G10 | Deep dive social distingue evidencia de opiniones, cumple derechos y scopes |
| G11 | Imagen generada identificada, no simula evidencia documental |
| G12 | Presupuesto, cola, timeout, replay y cancelación comprobables |
| G13 | Actualidad, diversidad y descubrimiento sin manipulación personalizada |
| G14 | Reduced motion, teclado, lector de pantalla, móvil y fallback offline |
| G15 | Guardar/aplicar contenido requiere decisión; no autoejecutar SOPs |
| G16 | Operación sin ORACLE o proveedor visual usa fuente/fallback autorizado |

Definir baseline, fixtures, versión, comandos, métricas y umbrales antes de probar. Valorar fidelidad, utilidad declarada, correcciones, variedad, accesibilidad, coste y latencia. Cero fugas en fixtures es gate, no certificación universal. No declarar PASS por documentación.
