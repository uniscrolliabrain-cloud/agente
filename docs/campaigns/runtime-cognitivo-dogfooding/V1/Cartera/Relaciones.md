# Cartera · Relaciones

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Filtra registros por igualdad del nombre de cliente.
Fuente: apps/web/src/workspaces/cartera-v1/ (PortfolioWorkspace.tsx).

## Qué dice ahora
Relaciones; botones con títulos del mismo cliente.

## 3. Qué mostrará al iniciar AgntiaPro

**Relaciones de la ficha — Oferta y auditoría gratuita**

- Marca y presencia digital: identidad visual y materiales para la auditoría.
- Prospección piloto: empresas que cumplen criterios.
- Finanzas: coste por auditoría útil y precio de intervención.
- Conocimiento: criterios de cualificación y procedimiento de auditoría.
- Documentos: plantilla, ficha comercial y página individual.
- Equipo: perfiles de dirección, comercial, diseño y finanzas.
- Tareas: definir alcance, preparar plantilla, revisar primera entrega.

Clientes relacionados: sin expedientes incorporados.

## 4. Cómo evolucionará

Las relaciones irán incluyendo clientes, propuestas, contratos y resultados. El usuario podrá consultar y reorganizar vínculos sin duplicar la misma actividad en diferentes vistas.

---

Referencia técnica anterior (fuera de la fase estática):


Resolver relaciones por IDs y tipo de arista, no por nombre; permiso de lectura y navegación por entidad.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
