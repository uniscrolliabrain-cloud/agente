# F02 — descomposición atómica inicial
Base 391937de3a1324c2c51cb22843a16b9447e82e62. Blueprint ontológico releído. 87 categorías, 278 ocurrencias de campos conceptuales. No son campos de API ni entidades nuevas. Las correspondencias son propuestas, no bindings semánticos certificados.
## Reglas
- Conservar IDs de categorías. Taxonomías 01–18 del blueprint; Universo queda sin asignación automática porque el blueprint no contiene ontología narrativa específica.
- Campos repetidos son proyecciones de una misma entidad cuando coinciden identidad, tenant y revisión. No sumar vistas como hechos.
- Separar vigencia, fecha efectiva y registro; no convertir cadencia en polling.
- Interacción futura: consulta o propuesta; ningún campo concede autoridad.
## Ejemplo sintético compartido
Factura demo-invoice-C08-M3, cliente demo-C08, importe base 100000 céntimos EUR, pendiente en corte de mes 3. Antonio consulta saldo pendiente; Juan gestoría consulta expediente y justificantes; LAIA consulta excepción de cobro; Marcos solo ve dependencia contractual si autorizada. No afirmar impuestos, vencimiento ni cobro sin registro. No duplicar factura por pantalla. Ejemplo documental, no fixture operativo.
## Gates
G1–G5 parciales: blueprint y categorías contrastados, faltan fuentes por campo, tipos, cardinalidades, reglas de acceso y reloj. G6 publicación documental. Comprobación en memoria de longitud y unicidad; no suite ejecutada. No cambios funcionales.
