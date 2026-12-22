// CHAT_FLOW_V1 - todos los valores del texto del asistente, en un solo sitio.
// Tiempos en milisegundos. La demo (/chat-flow-demo.html) los mueve en vivo.
export const CHAT_FLOW = {
  /** RITMO */
  wordsPerSecond: 10,
  /** Nunca más de esto por detrás de lo recibido. */
  maxLag: 1500,
  /** A lo que se apunta para no llegar nunca a ese límite. */
  aimLag: 1200,
  /** Con la respuesta completa, lo pendiente sale en este tiempo como máximo. */
  drain: 600,
  /** Suavidad al acelerar y frenar. */
  ease: 160,
  /** Cuando casi no queda texto, baja a esta parte de la velocidad base. */
  coast: 0.7,
  pauseComma: 40,
  pauseSentence: 90,
  pauseParagraph: 140,

  /** ANIMACIÓN: solo opacidad. */
  wordFade: 180,
  blockFade: 220,

  /** DESPLAZAMIENTO */
  /** Más alto, más pegado a la última línea. */
  rollStiffness: 5,
  /** Tras tocar la pantalla, no se mueve sola durante este tiempo. */
  handsOff: 600,
  /** Distancia al final, en píxeles, que cuenta como «estar al final». */
  atEnd: 48,
};
export type ChatFlowConfig = typeof CHAT_FLOW;
