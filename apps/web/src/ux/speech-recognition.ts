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

export function speechRecognitionConstructor() {
  if(typeof window==="undefined")return undefined;
  const speechWindow=window as SpeechWindow;
  return speechWindow.SpeechRecognition??speechWindow.webkitSpeechRecognition;
}
export function collectSpeech(event:Parameters<NonNullable<SpeechRecognitionLike["onresult"]>>[0],finalOnly=false):string {
  return Array.from(event.results,result=>!finalOnly||result.isFinal?result[0].transcript.trim():"").filter(Boolean).join(" ");
}
