# Prioridades y coordinación — 21 diciembre
El informe de las 09:32 utilizaba datos del 20; la publicación de las 11:07 del 21 ya existe. No confundir fechas. El 20 se notificaron 46 pruebas desaparecidas, ocho catch vacíos y sondas SKIPPED. Reconciliar identidades exactas de pruebas antes de afirmar pérdida de cobertura. NO_DATA de producción no acredita fallo ni éxito.
## Orden propuesto (no autorización de implementación)
1. Patrimonio: inventariar copias y ramas integradas, comprobar respaldo restaurable antes de poda. Separar manual de archivo histórico.
2. Frontend: verificar rutas realmente montadas y consumidores de los 18 espacios vigentes; separar WeLabs; medir CSS y eliminar sólo sustituciones demostradas.
3. Certificación: comparar pruebas por identidad y contrato, localizar catch nuevos por diff, evaluar exposición de vulnerabilidades. No silenciar gates.
4. Composición: medir arranque y turno Hola, contar instancias, consultas, transacciones, llamadas a modelos, timers y workers. Comparar perfiles. No inferir coste por número de archivos.
5. Convergencia computacional: tras campañas de persistencia, revisar legacy y gobernado, autoridad, memoria y SOPs; conservar contratos y datos. No introducir motores nuevos.
## Exclusiones de intervención
Persistencia Agente/Fly/Termux, empleados, Agntia Code y WeLabs están en desarrollo. Informar de cruces y riesgos sin modificar sus ramas. No fusionar, desplegar ni cambiar configuración.
## Criterio de informe útil
Ruta y SHA, productor/consumidor, coste medido si procede, candidato a conservar/podar/consolidar/recuperar, dependencia de campaña, prueba de equivalencia y rollback. Si no hay evidencia suficiente, marcar pendiente. No repetir descripciones de arquitectura.
## Próxima investigación focal
Localizar consumidores reales de vistas históricas y duplicados de UI; inventariar rutas de arranque y servicios duplicados sin tocar persistencia. Entregar evidencia verificable, no otro listado genérico.
