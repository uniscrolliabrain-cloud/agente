# Documentos · Tarjetas y metadatos

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Muestra nombre, ruta, autor IA/humano, fecha, tamaño, favoritos y menú; arrastre.
Fuente: apps/web/src/workspaces/documents-explorer/ (ExplorerParts.tsx; model.ts).

## Qué dice ahora
Nombre y ubicación / Autor / Modificado / tamaño; Propuesta comercial — ACME.pdf; Informe financiero mensual.xlsx.

## 3. Qué mostrará al iniciar AgntiaPro

**Por incorporar al explorador**

| Documento | Ubicación propuesta | Estado |
|---|---|---|
| Matriz de coherencia transversal y cierre técnico | Proyectos / Conectar | Localizar versión vigente |
| Documentación de DOGFOODING | Proyectos | Disponible en rama documental; pendiente de importar |
| Dossier de LAIA | Agentes IA / LAIA | Seleccionar versión |
| Materiales visuales de AgntiaPro | Empresa / Marca | Seleccionar activos aprobados |
| Ficha de auditoría digital gratuita | Empresa / Productos | Por redactar |
| Ficha de intervención de entrada | Empresa / Productos | Por definir |
| Guía de revisión de conexiones | SOPs / Integraciones | Por consolidar |

No rellenar tamaño, fecha de modificación ni autor con datos ficticios.

## 4. Cómo evolucionará

Las tarjetas pendientes se convierten en documentos reales al incorporarlos. Las versiones y revisiones sustituyen el estado inicial de preparación.

---

Referencia técnica anterior (fuera de la fase estática):


Separar autor real de presentador; metadatos del proveedor y versión; no inventar tamaños, fechas ni archivos.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
