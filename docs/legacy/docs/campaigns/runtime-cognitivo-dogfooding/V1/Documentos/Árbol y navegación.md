# Documentos · Árbol y navegación

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Árbol, ruta, historial atrás/adelante, vistas, carpetas hijas, ámbitos.
Fuente: apps/web/src/workspaces/documents-explorer/ (DocumentsExplorer.tsx; useExplorer.ts).

## Qué dice ahora
Inicio / Recientes / Favoritos / Compartidos / Papelera / Explorar mi empresa.

## 3. Qué mostrará al iniciar AgntiaPro

- Empresa
  - Identidad y organización
  - Marca y comunicación
  - Productos y precios
  - Administración y finanzas
- Equipo humano
  - Dirección
  - Venta
  - Gestión
- Agentes IA
  - LAIA
  - Marcos
  - Pedro
  - Antonio
  - Juan
- Proyectos
  - Conectar nuestra empresa
  - Construir nuestra empresa
  - Lanzar nuestra empresa
  - Operar nuestra empresa
  - Replicar nuestra empresa
- Clientes
- SOPs
  - Integraciones y canales
  - Auditorías y captación
  - Venta y onboarding
  - Entrega y soporte

## 4. Cómo evolucionará

El titular podrá añadir, mover y renombrar carpetas conforme trabaje. El árbol irá reflejando expedientes, entregables y procedimientos sin multiplicar copias innecesarias.

---

Referencia técnica anterior (fuera de la fase estática):


Mapear carpetas reales y referencias a V2; permisos heredados, IDs estables, historial local de navegación; no crear árbol paralelo si Drive es fuente.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
