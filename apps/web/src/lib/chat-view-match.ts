// C09 - que vista abre un mensaje del chat en una empresa real. Contrato:
// viewMatchSchema en @agente/domain/circuito. App.tsx ya la llama en cada
// mensaje y abre el resultado; null significa "no abras nada".
import type {ViewMatch} from "@agente/domain/circuito";
export async function matchChatView(_intent:string,_signal:AbortSignal):Promise<ViewMatch["match"]>{
 return null;
}
