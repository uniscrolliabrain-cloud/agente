# MT10 · Cierre documental y handoff al supervisor

> 2026-12-11 · Campaña BA, fase 3.
> Main observado: d5cb375cac2804f620bc09340081599b6a0c8298.
> HEAD previo: 68822158e8a5b601900a649ec1c311460c1c10fc.
> Resultado: diseño cerrado en alcance acordado; implementación NO_GO.
> Mantener rama campaign/business-automation-contracts; no merge directo.

## 1. Resumen ejecutivo

El objetivo era preparar 100 automatizaciones útiles para AgntiaPro,
reutilizando sus contratos y código, sin interferir con el desarrollo.
Se completan los diez macroturnos de diseño y el mapa de los cien casos.
La guía del supervisor reduce el diseño detallado a cuatro pilotos.
Los 96 restantes son backlog trazado, no especificaciones ejecutables.

- 100 IDs únicos en catálogo MT01, 100 en matriz MT02, 100 en MT07–09.
- 9 SOPs relacionados, 43 primitivas parciales, 48 no verificados (MT02).
- 20 fichas atómicas del piloto: 12 reutilizaciones/adaptaciones, 8 brechas.
- Cuatro composiciones detalladas, principal/transversal/móvil y handoff Code.
- 139 escenarios de aceptación propuestos: 39 + 20 + 20 + 16 + 20 + 24.
- Ningún código, test, configuración, workflow o archivo de producción editado.
- Ninguna prueba funcional ejecutada por BA, ningún proveedor certificado.

Los escenarios son inventario editorial, pueden solaparse con tests C1.
No son 139 tests escritos ni ejecutados. No imponerlos como gate extra
a la oleada 2. Tampoco decir que las 100 capacidades están implementadas.

## 2. Índice de entrega

| Documento | Uso para el integrador |
| --- | --- |
| [README](README.md) | Contexto histórico MT01 y arquitectura. |
| [Catálogo](CATALOGO-100.md) | 100 casos, entrada, secuencia, salida y efecto. |
| [Auditoría](MT02-AUDITORIA.md) | Evidencia histórica y límites de API. |
| [Matriz](MT02-MATRIZ-REUTILIZACION.md) | Reutilización y huecos individuales. |
| [Supervisor](INFORME-SUPERVISOR-2026-12-10.md) | Decisiones y límites originales. |
| [MT03](MT03-CONTRATOS-ATOMICOS.md) | 20 fichas O01–O20. |
| [MT04](MT04-COMPOSICION-SOPS.md) | Cuatro SOPs piloto y 39 casos. |
| [MT05](MT05-CHAT-PRINCIPAL-TRANSVERSAL.md) | Equivalencia de chat y A19. |
| [MT06](MT06-AGNTIA-CODE-HANDOFF.md) | Frontera Code y handoff revisable. |
| [MT07](MT07-CRM-VENTAS-COMUNICACIONES-AGENDA.md) | BA-001…040. |
| [MT08](MT08-INGESTION-DOCUMENTOS-FINANZAS.md) | BA-051…060, 071…080. |
| [MT09](MT09-VERTICALES-Y-ACTIVACION.md) | BA-041…050, 061…070, 081…100. |

MT10 reformatea los dos documentos históricos aún con líneas largas,
conservando contenido y orden. Los snapshots previos se mantienen en Git.
Para decisiones actuales prevalece MT10, luego el último MT relevante,
y por encima de todos el plano vigente y el código certificado.

## 3. Trazabilidad y correcciones

Comprobaciones estáticas del remoto antes del cierre:
- Catálogo: 100 filas BA distintas; matriz: 100 IDs distintos, 9/43/48.
- Mapas MT07/08/09: 40/20/40, unión 100, sin ausencias ni duplicados.
- Los 20 O de MT03 son referencias editoriales, no IDs registrados.
- Casos de prueba de MT04–09 suman 139; no se ejecutaron.
- Compare main...BA: 13 commits exclusivos, 49 detrás, 12 ficheros añadidos.
  Todos bajo docs/campaigns/business-automation-contracts y extensión md.

Correcciones acumuladas que deben prevalecer sobre inferencias tempranas:
- A19 ya está integrado por PR #64; no migró filas globales históricas.
- A01 tiene criterio de salida parcial y modo de prueba explícito.
  El informe de A01 distingue 21 capacidades verificadas, no 100 BA.
- businessSchemaV2Schema está en packages/domain/src/business-schema.ts.
  Su existencia no acredita persistencia V2 completa (A11/A12).
- LeadsService es Places/email; no CRM omnicanal certificado.
- Files admite ZIP 10 MiB por extensión; extracción segura no demostrada.
- prepare_event y Google Calendar no garantizan exclusión de recurso.
- WhatsApp accepted no es delivered; C5 accepted tampoco es éxito.
- El when actual no es evaluador de expresiones; no fingir C7 genérico.
- C8 y child-bindings validan estructura/pins, no ejecución certificada.
- El mapa de comandos gobernados permanece vacío en el main leído.

## 4. Decisiones y dependencias

| Decisión o bloqueo | Responsable |
| --- | --- |
| Elegir 3–5 pilotos y alcance comercial | Founder. |
| Identidad y mandato cron/evento sin falsificar C4 | Founder + A04/A05/A07. |
| Propuesta de cita o reserva exclusiva | Founder + dueño agenda. |
| Adaptar identidad/seguimiento email a WhatsApp | LeadsService + clientes/ventas. |
| Handoff revisable de Code | Founder + Code/A10/A19. |
| Guardias tipadas, aprobación/resume y outcome | A05/A06/A07/A08. |
| Paquetes C8, pin, executor y bundle | A08, C1, A11/A12. |
| ZIP/OCR/VM/conectores | A20/B08/A09. |
| Visibilidad y procedencia conocimiento | A03/A14/B02. |
| Dueños ecommerce/logística/RRHH | Founder + A11/A12. |

El piloto recomendado continúa siendo FAQ, primera respuesta,
propuesta de cita (perfil A) y seguimiento tras adaptación.
No empezar BA-012 automático sin mandato de trigger ni BA-032 completo
sin exclusión certificada. No seleccionar un tenant real aquí.

## 5. Handoff de ejecución futura (no autorización)

1. Esperar A01–A08 en main y dependencias de cada caso.
2. Obtener clon real con historial, base actual y ramas de los agentes.
   Repetir auditoría de cinco días y verificar cambios acumulados.
3. Elegir piloto, revisar MT03/04 contra C4–C8 actualizados.
4. Resolver ID/digest/executor/owner y reutilización por operación.
   No convertir Oxx o BA-xxx en IDs activos por nombre.
5. Crear incremento sobre main actualizado y coordinar ficheros calientes.
   AG1 es propietario exclusivo de worker/service; solicitar cambios.
6. Test real con dos tenants, rojo/verde para arreglos, arnés C1,
   typecheck, suite, arquitectura y QA/latencia cuando corresponda.
7. Publicar candidato certificado y validar base/diff nuevamente.
8. Compilar empresa con C9, aprobación de publicación y bundle selectivo.
9. Activar sólo bajo autorización del founder y policy vigente.
10. Conciliar efectos inciertos y preservar recibos; no repetir a ciegas.

No instalar paquetes ni ejecutar scripts históricos install:parent.
No conectar secretos desde BA ni añadir un scheduler, store o runner.
Fast no ejecuta; Slow propone; Kernel autoriza; Runtime ejecuta.
Si una puerta no está disponible, marcar NO_GO de ese efecto.

## 6. Decisión de integración de esta documentación

El founder autoriza integrar si no interfiere negativamente.
El diff de BA es exclusivamente documental y aditivo respecto a main.
Sin embargo, la rama está divergida y main es base de cinco carriles.
No se puede hacer fast-forward directo desde la rama BA.
La nueva coordinación exige SHA candidato certificado y base actual.
Un push a main ejecuta CI completa: ci.yml incluye main y no excluye
docs/campaigns. La rama BA no coincide con sus patrones de push.
Deploy.yml de Fly se dispara por tag v* o dispatch, no por push main.
No se ha comprobado el ajuste externo de despliegue Vercel/Pages.
La coordinación bloquea promociones automáticas no autorizadas.
No se ha verificado CI del candidato ni clon local.
Conclusión: dejar rama, no crear commit en main ni modificar workflows.

Cuando el supervisor tenga una ventana de integración:
- Tomar main actualizado y copiar únicamente los md de esta carpeta
  en candidato documental, sin tocar otros ficheros ni reescribir BA.
- Verificar compare: sólo adiciones de la carpeta, sin cambios de código.
- Certificar el candidato y confirmar ausencia de promoción involuntaria.
- Integrar sin force y sólo si main sigue siendo la base certificada.
- Conservar SHA de origen y referencias históricas para trazabilidad.
No es una orden de integración automática ni un PR pendiente obligatorio.

## 7. Estado final

Diseño documental completado en el alcance reducido aprobado por supervisor.
Auditoría exhaustiva con clon real sigue pendiente antes de código.
No se han verificado todos los repos hijos, proveedores, latencias,
egress de Code ni extractores. No atribuir CI de otros agentes a BA.
Los snapshots por MT reflejan el main leído en su fecha, no estado live.
No se tocó infraestructura, credenciales, despliegue ni ramas ajenas.
Se conserva la rama como backlog utilizable para fase 3.
