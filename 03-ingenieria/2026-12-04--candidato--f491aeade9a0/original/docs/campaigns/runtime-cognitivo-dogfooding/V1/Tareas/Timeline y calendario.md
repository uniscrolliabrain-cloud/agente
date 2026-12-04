# Tareas · Timeline y calendario

Estado: preparación documental, contenido propuesto no validado ni ejecutado.

## Qué hace actualmente
Agrupación por etiquetas Hoy, Mañana, Esta semana; no calendario persistido.
Fuente: apps/web/src/workspaces/tasks-automations-v1/ (TaskBoard.tsx).

## Qué dice ahora
Timeline / Calendario / Hoy / Mañana / Esta semana.

## 3. Qué mostrará al iniciar AgntiaPro

**Timeline**

| Orden propuesto | Trabajo | Dependencia |
|---|---|---|
| 1 | Lectura Gmail y primer documento Drive | Conexiones disponibles |
| 2 | Selección documental y organización empresarial | Acceso a documentos |
| 3 | Identidad, marca, oferta de entrada | Selección de materiales y decisiones |
| 4 | Plantilla de auditoría y criterios de cualificación | Alcance de oferta |
| 5 | Primera muestra comercial | Criterios y plantilla revisados |
| 6 | Contacto y seguimiento | Auditorías útiles revisadas |

No se trata de una secuencia rígida: marca, documentación y oferta pueden avanzar en paralelo.

**Calendario:** sin citas incorporadas ni fechas de entrega comprometidas.

## 4. Cómo evolucionará

Se podrán distribuir trabajos y reuniones a lo largo de la jornada, ajustar dependencias y fechas y observar cómo afecta un cambio al resto de la planificación.

---

Referencia técnica anterior (fuera de la fase estática):


Fechas absolutas, zona horaria, dependencias y calendario autorizado; distinguir fecha objetivo de ejecución.
Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. V2 aporta contexto empresarial; no constituye una segunda fuente de estado.

## Aceptación
Verificar origen, permisos, estado y consistencia transversal; sin fixtures en tenant real ni ejecución simulada como resultado. Contratos y wiring pendientes de convergencia.
