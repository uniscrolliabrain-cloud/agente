export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; [key: number]: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

/** ASISTENTE_VOZ_V1 - en Android el micrófono es de uno solo: al dictar, el asistente lo suelta y vuelve al acabar. */
const dictation = { count: 0, listeners: new Set<() => void>() };
export const dictating = () => dictation.count > 0;
export const onDictation = (listener: () => void) => { dictation.listeners.add(listener); return () => { dictation.listeners.delete(listener); }; };
const count = (by: number) => { dictation.count = Math.max(0, dictation.count + by); dictation.listeners.forEach((listener) => listener()); };
const yielding = new WeakMap<object, new () => SpeechRecognitionLike>();
export function speechRecognitionConstructor() {
  if(typeof window==="undefined")return undefined;
  const speechWindow=window as SpeechWindow;
  const Native=speechWindow.SpeechRecognition??speechWindow.webkitSpeechRecognition;
  if(!Native||typeof EventTarget==="undefined"||!(Native.prototype instanceof EventTarget))return Native;
  let Yielding=yielding.get(Native);
  if(!Yielding){
    Yielding=class extends (Native as unknown as new () => { start(): void }) {
      private held=false;
      constructor(){super();(this as unknown as EventTarget).addEventListener("end",()=>this.free());}
      private free(){if(this.held){this.held=false;count(-1);}}
      override start(){if(!this.held){this.held=true;count(1);}try{super.start();}catch(error){this.free();throw error;}}
    } as unknown as new () => SpeechRecognitionLike;
    yielding.set(Native,Yielding);
  }
  return Yielding;
}
export function collectSpeech(event:Parameters<NonNullable<SpeechRecognitionLike["onresult"]>>[0],finalOnly=false):string {
  return Array.from(event.results,result=>!finalOnly||result.isFinal?result[0].transcript.trim():"").filter(Boolean).join(" ");
}
