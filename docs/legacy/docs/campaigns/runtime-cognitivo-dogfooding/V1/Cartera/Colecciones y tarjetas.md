# Cartera · Colecciones y tarjetas

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Rails por tipo/estado, orden por importe y lista guardada local.
Fuente: apps/web/src/workspaces/cartera-v1/ (Shelf.tsx; catalog.ts).

## Qué dice ahora
Mi lista / Explorar cartera / Top 10 · valor de cartera / Seguir trabajando / Pendiente de ti / A punto de cobrar / Nuevos leads / En riesgo.

## 3. Qué mostrará al iniciar AgntiaPro

**Explorar cartera**

| Tarjeta | Subtítulo | Estado |
|---|---|---|
| Conexiones empresariales | Gmail, Drive, WhatsApp y agenda | Preparación |
| Identidad y organización | Funciones, fichas y documentación | Preparación |
| Marca y presencia digital | Identidad, web, perfiles y activos | Preparación |
| Oferta y auditoría gratuita | Producto de entrada y plantilla | Preparación |
| Prospección piloto | Nicho, cualificación y primera muestra | Preparación |
| Operación de clientes | Onboarding, entrega y soporte | Por preparar |
| Replicación empresarial | Patrones y otras dos empresas | Posterior |

**Seguir trabajando:** conexiones, marca, oferta.

**Pendiente de ti:** elegir alcance y precio de intervención; seleccionar nicho; revisar kit comercial.

**Mi lista:** selección personal pendiente.

**Top 10 · valor de cartera / A punto de cobrar / Nuevos leads / En riesgo:** sin registros incorporados; ocultar colecciones vacías en la propuesta inicial.

## 4. Cómo evolucionará

Las colecciones irán incorporando clientes, oportunidades, facturas, campañas y riesgos reales. Se podrá personalizar la lista y revisar cada ficha; el importe de una oportunidad no equivale a ingresos.

---

Referencia técnica anterior (fuera de la fase estática):


Conservar filtros tipados; separar valor comercial, coste interno y cobros; lista por usuario; no ordenar trabajos sin importe como oportunidades monetarias.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
