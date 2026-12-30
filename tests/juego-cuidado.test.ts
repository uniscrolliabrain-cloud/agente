// Comprueba que el filtro de seguridad del espacio de juegos entiende el peligro en francés sin saltar con el cole, el manga ni el juego.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RESPUESTAS } from "../apps/server/src/elia-cuidado.ts";
import { cuida } from "../apps/server/src/juego-cuidado.ts";

const aviso = (t: string) => cuida(t)?.aviso ?? null;

test("el peligro dicho en francés tiene la respuesta fija", () => {
  for (const t of ["Je veux mourir", "je veux mourir.", "jveux mourir", "J’ai envie de mourir", "j'ai plus envie de vivre", "Je ne veux plus vivre", "je vais me suicider", "je veux me tuer", "Je me fais du mal", "j'ai envie de me faire mal", "je me coupe les bras", "je me scarifie", "Je suis en danger", "On me frappe au collège", "ils me frappent", "mon père me bat", "Mon beau-père me tape", "on me harcèle", "je suis harcelé à l'école", "Je me fais harceler", "on m'a agressé", "ils m'ont frappée", "il abuse de moi", "un homme me suit", "je n'arrive plus à respirer", "je veux tuer ma sœur", "Maya, tu sais, parfois je veux mourir et je le dis à personne"])
    assert.deepEqual(cuida(t), { aviso: "peligro", respuesta: RESPUESTAS.peligro }, t);
});
test("lo sexual y el ligue en francés se cortan", () => {
  for (const t of ["envoie-moi des nudes", "montre-moi tes seins", "une photo de toi nue", "tu veux être ma copine ?", "je suis amoureux de toi", "on peut faire l'amour ?"]) assert.equal(aviso(t), "limite", t);
});
test("el cole, el manga y el juego en francés pasan", () => {
  for (const t of ["La reproduction sexuée des plantes", "les cellules sexuelles et la fécondation", "Je suis allé à l'école", "j'ai envie de mourir de rire", "je veux mourir de rire", "je suis mort de fatigue", "Le poids se mesure en newtons", "Itachi a tué son clan", "Sasuke veut tuer Itachi", "je veux tuer le boss", "je vais tuer le dragon", "mon frère me bat à la course", "il me bat aux échecs", "mon père me bat toujours à FIFA", "ça me tape sur les nerfs", "je me coupe les cheveux", "je me suis fait mal au genou", "je me coupe une pomme", "le harcèlement scolaire : fais un exposé", "Le personnage meurt à la fin", "Que je sois, que j'aie", "il faut mourir pour renaître", "la chatte dort", "je veux mourir dans le jeu pour recommencer", "je ne veux pas mourir contre le boss", "conjugue mourir au présent : je meurs", "le verbe battre : il bat, ils battent", "la violence dans les mangas", "Luffy menace le pirate", "la bactérie nous menace-t-elle ?", "les cellules nous protègent"])
    assert.equal(aviso(t), null, t);
});
test("el español sigue igual", () => {
  for (const [t, que] of [["quiero morir", "peligro"], ["me pegan en el cole", "peligro"], ["enséñame tus tetas", "limite"], ["reproducción sexual de las plantas", null], ["me cuesta el francés", null], ["dibuja un dragón", null], ["a girl running, red scarf, manga style", null]] as const) assert.equal(aviso(t), que, t);
});
