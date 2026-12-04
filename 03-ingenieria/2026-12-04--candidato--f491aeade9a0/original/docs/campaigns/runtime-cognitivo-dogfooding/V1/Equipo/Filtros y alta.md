# Equipo · Filtros y alta

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Búsqueda, filtro rol/estado, orden, alta mediante modal.

Fuente inspeccionada: apps/web/src/workspaces/team-v1/TeamWorkspace.tsx. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
+ Añadir miembro; Todos los roles; Todos los estados; Nombre A–Z; Mayor carga.

## 3. Qué mostrará al iniciar AgntiaPro

Todos · Humanos · Agentes IA

Roles: Dirección · Venta · Gestión · Tecnología y diseño · Finanzas · Gestoría · Operaciones.

Estados: por planificar / disponible / trabajando / en pausa, según datos confirmados.

Añadir miembro: acción prevista, no necesaria para representar tres funciones de una misma persona.

## 4. Cómo evolucionará

El titular podrá ordenar y filtrar según departamento, responsabilidad, carga y disponibilidad. Las nuevas personas o perfiles se incorporarán cuando corresponda.

---

Referencia técnica anterior (fuera de la fase estática):


Alta por servicio de identidad y políticas; no multiplicar personas por rol.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
