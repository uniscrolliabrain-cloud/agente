# Limitaciones del contrato congelado

1. TurnOrchestration no contiene colecciones de encargos ni entregas. El camino status puede consultar ambos puertos, pero no transportar sus resultados a Fast mediante la salida tipada. Solicitar campos autorizados y filtrados en cableado.
2. HumanChannel no dispone de openConversation. Se usa una solicitud de conversación durable a través de send tras autorización y disponibilidad; no equivale a conexión ni lectura confirmada.
3. ContextBridgeBuilder requiere TransferReceipt; un encargo sin transferencia no dispone de ese recibo. Se pasa bridge:null de momento. No fabricar recibos.
4. Las presentaciones se devuelven como colección al terminar orchestrateTurn. El evento connecting no puede emitirse en tiempo real antes de apply/build con la interfaz actual. Resolver en cableado mediante mecanismo de presentación autorizado.
5. El estado posterior a apply puede haber cambiado aunque falle bridge. Se requiere reconciliación y degradación explícita, no rollback ficticio.

No se modifican los contratos congelados. AG11 continúa con MT2/MT3.
