// FAMILIA_V1 - SOP «Bienvenida en familia»: LAIA recibe a un hijo del fundador, paso a paso y en este orden.
// Cada paso es una escena con voz y texto. El navegador la reproduce y el servidor apunta hasta dónde ha llegado.
// Aquí no van datos de nadie: el nombre y el mensaje sobre el cole los escribe el fundador en Ajustes.
export type Speaker = "laia" | "gonzo";
export interface WelcomeStep { id: string; speaker: Speaker; title: string; text: string; ask?: "idioma" | "color" }
export const WELCOME_SOP = { id: "bienvenida-familia", version: 1 } as const;
export const SCHOOL_DEFAULT = "Tu papá me ha contado que alguna asignatura se te hace cuesta arriba. Tranquilo, la vamos a ir desmontando juntos, pieza a pieza.";

export function welcomeSteps({ name, school }: { name: string; school?: string }): WelcomeStep[] {
  return [
    { id: "hola", speaker: "laia", title: `Hola, ${name}`,
      text: `Hola, ${name}. Soy LAIA. ¡Feliz Navidad! Tu papá ha preparado este sitio para ti y me ha pedido que te lo enseñe yo. No soy una persona, soy una inteligencia artificial, y estoy aquí para echarte una mano.` },
    { id: "cole", speaker: "laia", title: "Con el cole",
      text: "Cuando quieras, cuéntame qué estás dando en el cole. Te lo explico de otra manera, preparamos un examen o miramos dónde te has atascado. Los deberes no te los voy a hacer yo: los sacamos juntos, y así se te quedan." },
    { id: "idiomas", speaker: "laia", title: "Tres idiomas", ask: "idioma",
      text: "También podemos practicar idiomas. On peut parler français. We can speak English. Y español, claro. Si te equivocas no pasa nada, así se aprende. ¿Por cuál te apetece empezar?" },
    { id: "reto", speaker: "laia", title: "Lo que cuesta", text: school?.trim() || SCHOOL_DEFAULT },
    { id: "espacio", speaker: "laia", title: "Tu espacio", ask: "color",
      text: "Este espacio es tuyo. Hoy empieza sencillo, y lo iremos haciendo más guapo juntos: tú tienes las ideas y vamos construyéndolo. Para estrenarlo, elige tu color." },
    { id: "gonzo", speaker: "laia", title: "Falta una sorpresa",
      text: "Y ahora, la sorpresa. Quiero presentarte a alguien que hace videojuegos. Gonzo, todo tuyo." },
    { id: "juego", speaker: "gonzo", title: "Soy Gonzo",
      text: `¡Buenas, ${name}! Soy Gonzo. Tu papá ha montado esto para que aprendas a crear juegos y a usar la inteligencia artificial de verdad. Tú pones las ideas y yo te ayudo a convertirlas en un mundo. Todavía está en obras, así que llegas justo a tiempo para diseñarlo conmigo.` },
    { id: "final", speaker: "laia", title: "Antes de empezar",
      text: "Una última cosa. A veces me equivoco, así que comprueba lo que te diga. No me cuentes contraseñas ni datos privados. Y si algo te preocupa de verdad, habla con tu papá o con alguien de confianza. Y ahora sí, ¿por dónde empezamos?" },
  ];
}
