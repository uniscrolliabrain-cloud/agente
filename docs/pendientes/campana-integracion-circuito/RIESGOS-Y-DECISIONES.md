# Riesgos y decisiones

## 1. Riesgos

| Riesgo | Hallazgo | Hoy | Qué lo cierra |
|---|---|---|---|
| Un «sí» se pierde y la app dice «incierto» | H01 | **Presente en `main`** | INT-1A |
| Una empresa ve un procedimiento de otra | H02, H03 | Interno; el camino normal lo corta | INT-1B, antes de INT-4 |
| Decir «confirmado» sin estarlo | H10 | Solo si se une Freebuff tal cual | INT-5 |
| Perder avisos de fondo | H09 | Solo si se une Freebuff tal cual | INT-2 |
| Romper propuestas a medias al actualizar | H07, H08 | Solo si se une Freebuff tal cual | INT-3 e INT-4 |
| Perder la versión anterior de un procedimiento | H04 | Presente | INT-4 |
| Procedimientos que no aparecen | H06 | Solo con Freebuff | INT-4 |
| Una empresa deja de aprender por un evento atascado | H15 | Posible | INT-7B |
| Un incierto sin quien lo cierre | H17 | Presente | INT-5 |
| Copia que no se sabe restaurar | — | PENDIENTE de probar | INT-12 |
| `main` cambia mientras se trabaja | — | Seguro que pasa | INT-0 en cada gate |
| Publicar sin querer | — | Unir a `main` publica | Un «sí» por unión |

**Lo que no se puede garantizar:** que un efecto externo ocurra exactamente una vez en todos los casos. Si el proveedor no aclara qué pasó, se enseña la duda.

## 2. Decisiones de Alfonso

| | Pregunta | Mi recomendación | Bloquea |
|---|---|---|---|
| D1 | ¿Apruebas esta campaña y su orden? | Sí | Todo |
| D2 | ¿Arreglamos primero el fallo que pierde aprobaciones? | Sí, solo y cuanto antes: ya está en tu app | INT-1A |
| D3 | ¿Quién puede publicar o retirar un procedimiento? | Solo tú, por ahora | INT-4 |
| D4 | ¿Enciendes que Slow proponga acciones? | Todavía no. Después de INT-8, y con un solo agente | Nada |
| D5 | ¿Va a haber varias empresas en la misma instalación? | Decidirlo antes de INT-9 | Parte de INT-9 |
| D6 | ¿Qué canal se prueba primero? | Correo: ya recibe los avisos de entrega | INT-10 |
| D7 | ¿Hace falta otro idioma ya? | No, hasta que haya quien lo pida | INT-T |
| D8 | ¿Segundo paso al entrar en la cuenta? | Sí para ti, opcional para los demás | Parte de INT-9 |

Sin respuesta se puede hacer INT-0. Lo demás espera a D1.

## 3. Decisiones técnicas ya propuestas

| Decisión | Por qué | Si resulta mal |
|---|---|---|
| Traer Freebuff por trozos y no la rama entera | Lo sano y lo que falla están mezclados en los mismos archivos | Revertir un gate, no todo |
| Reusar `idempotency-claims` como verdad del efecto | Ya tiene reserva, relevo y estado | La vista se puede cambiar sin tocar datos |
| Envoltura para procedimientos | No altera las huellas existentes | Los registros antiguos siguen valiendo |
| Comprobar la empresa en `createGatePorts` | Un solo sitio y pocas líneas | Revertir |
| El arreglo de H02 no es RLS | Demostrado en H03 | — |
| El bus estricto, en unión aparte y al final de INT-2 | Es el paso con más efecto de fondo | Revertir solo ese paso |

## 4. Lo que queda sin saber

- **PENDIENTE.** Cuántas aprobaciones reales se han perdido por H01. Exige mirar datos de producción y no se ha hecho.
- **PENDIENTE.** Qué emisores del bus corren sin ámbito en la práctica.
- **PENDIENTE.** Si hay procedimientos v2 guardados en producción.
- **PENDIENTE.** Tiempo y resultado de una restauración real.
- **PENDIENTE.** Por qué falla la conversación completa (H19).
- **HIPÓTESIS.** Que las revisiones de SOP pendientes se cierren al cambiar la huella (H08).
- **HIPÓTESIS.** Qué pasa si el repaso cae justo durante la ejecución (H01).
- **PENDIENTE.** Comportamiento con proveedores reales.
- **PENDIENTE.** Validez legal: es de un profesional.
