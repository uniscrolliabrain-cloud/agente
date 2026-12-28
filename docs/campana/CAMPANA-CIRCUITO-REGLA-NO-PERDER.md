# Regla de la campaña — el repo no pierde nada, solo gana

Dictada por Alfonso, 2026-12-28 noche. Aplica a toda la campaña y a su ejecución futura.

## La regla

1. **Prohibido acortar o cambiar código existente** para "arreglar". No se reescribe lo que funciona, no se borra lo que estorba, no se simplifica a costa de perder capacidad.
2. **Solo se puede terminar lo interminado y recablear**: conectar el último metro, cerrar circuitos abiertos, unir piezas existentes.
3. **Intervención grande = diagnóstico primero.** Si algo exige tocar mucho, se deja como diagnóstico escrito para auditarlo cruzadamente por varias IA de frontera antes de tocar nada. Ninguna IA sola decide una intervención grande.
4. **El repo no pierde nada, solo gana.** Cada paso añade: capacidad, prueba, conexión, memoria. Si un paso resta algo, está mal planteado.

## Revisión de los gates 1-4 contra la regla

- **Gate 1, mapa**: diagnóstico puro. Cumple.
- **Gate 2, identidad**: plantea borrar fallbacks. Matiz bajo la regla: no se borra código, se recablea la resolución a un punto único y los fallbacks quedan inalcanzables pero presentes hasta auditoría cruzada que autorice retirarlos. La bandeja de no resueltos es ganancia neta. Cumple con ese matiz.
- **Gate 3, atribución**: añade campos y causa; lo viejo se marca desconocido, no se reescribe. Outbox es recableado del emit existente. Cumple.
- **Gate 4, Slow SOPs**: quitar el filtro kind es recablear el catálogo, no acortar. Matiz: la semántica de aprobación v1 no se borra; queda sin uso y su retirada es diagnóstico para auditoría cruzada. Aprobación por riesgo es política nueva que se suma. Cumple con ese matiz.
- Ningún gate propone borrar capacidad, acortar código ni reescribir piezas que funcionan. Todo es terminar y recablear.

## Cómo se aplica desde aquí

Cada gate declara qué termina, qué recablea y qué deja como diagnóstico para auditoría cruzada. Si una pieza exige intervención grande, el gate la diagnostica y para ahí.
