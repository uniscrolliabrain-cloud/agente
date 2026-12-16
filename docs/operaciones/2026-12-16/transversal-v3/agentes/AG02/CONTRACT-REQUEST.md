# Solicitud de contrato — JEV conversacional

El contrato existente JevEgressGate y SemanticEvaluationContext restringen ontologyId a agntiapro.cards y ontologyVersion a 1.0.0. El adaptador OpenRouterJevClassifier emite preguntas fijas de familias y polos, no una pregunta de intención. Reutilizar ese permiso para enviar turnos humanos con otra finalidad sería incorrecto.

En cableado: ampliar explícitamente la autorización de salida y el transporte existente para una pregunta choice de intención conversacional, con minimización, identidad autenticada, reserva de cuota, revisión vigente, recibo y contabilidad. No reutilizar un grant de tarjetas ni inventar evidencia. Mantener el puerto IntentClassifier congelado. El adaptador gobernado se inyecta mediante createIntentClassifier; por defecto no hay red.

Pendiente adicional: acordar cómo transmitir al orquestador una intención ambigua que requiera aclaración sin fabricar destino. Actualmente se devuelve none con confianza baja.
