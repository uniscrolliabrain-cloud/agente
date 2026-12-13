# Conocimiento · Editor

Estado: especificación de preparación, no implementación ni dato operativo certificado.

## 1. Qué hace actualmente
Edición de bloques text, heading, link, note, list, quote y referencias.

Fuente inspeccionada: apps/web/src/workspaces/knowledge-v1/KnowledgeWorkspace.tsx + model.ts. Las citas siguientes son etiquetas o ejemplos del código, no captura de sesión real.

## 2. Qué dice ahora
Nueva página; Añadir bloque; Referencias entrantes.

## 3. Qué mostrará al iniciar AgntiaPro

**Editar artículo** — Auditoría digital gratuita

Bloques iniciales: propósito, criterios, fuentes, entregable, decisiones pendientes y páginas relacionadas.

Tipos disponibles en el diseño: párrafo, encabezado, nota, lista, cita y página vinculada.

## 4. Cómo evolucionará

El titular podrá corregir, mover, duplicar y ampliar los bloques. Una decisión nueva deberá reflejarse también en la oferta y los procedimientos relacionados, sin diseñar todavía esa automatización.

---

Referencia técnica anterior (fuera de la fase estática):


Versionar bloques y enlaces; actualización con control de permisos y procedencia.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Lecturas y cambios respetan tenant, permisos, procedencia y estado real. Relacionar registros con V2; no duplicar datos. Contratos y wiring pendientes de convergencia.

## 5. Aceptación
El bloque conserva su finalidad; el contenido distingue hechos, propuestas y pendientes, permite localizar el siguiente trabajo y no muestra fixtures como realidad. Pruebas focales y recorrido real pendientes.
