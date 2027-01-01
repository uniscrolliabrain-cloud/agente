// El nombre de una pieza en el idioma de la persona. El español sigue siendo el que se guarda y se busca.
import { idioma, txtDato } from "../../../i18n";
import { PALABRAS } from "./names";

/** Las mismas palabras de los packs, en francés. Lo que falte se queda en español. */
const FRANCES: Record<string, string> = Object.fromEntries(`edificio:bâtiment|rascacielos:gratte-ciel|casa:maison|chimenea:cheminée|árbol:arbre|pino:pin|arbusto:buisson|flor:fleur|hierba:herbe|roca:rocher|piedra:pierre|piedras:pierres|acantilado:falaise|cactus:cactus|cultivo:culture|cultivos:cultures|seta:champignon|tronco:tronc|tocón:souche|planta:plante|helecho:fougère|trébol:trèfle|guijarro:galet|pétalo:pétale|nenúfar:nénuphar|calle:rue|puente:pont|baldosa:dalle|señal:panneau|farola:lampadaire|valla:clôture|camino:chemin|entrada:entrée|jardinera:jardinière|coche:voiture|camión:camion|taxi:taxi|policía:police|furgoneta:camionnette|tractor:tracteur|ambulancia:ambulance|bomberos:pompiers|kart:kart|carreras:course|berlina:berline|todoterreno:tout-terrain|reparto:livraison|rueda:roue|cono:cône|caja:boîte|barril:tonneau|cajón:caisse|banco:banc|cama:lit|silla:chaise|mesa:table|escritorio:bureau|sofá:canapé|sillón:fauteuil|lámpara:lampe|alfombra:tapis|cojín:coussin|estantería:étagère|librería:bibliothèque|libros:livres|libro:livre|armario:armoire|cocina:cuisine|nevera:frigo|fogones:plaques|horno:four|fregadero:évier|baño:salle de bain|bañera:baignoire|ducha:douche|váter:toilettes|lavadora:machine à laver|secadora:sèche-linge|televisión:télévision|ordenador:ordinateur|puerta:porte|ventana:fenêtre|pared:mur|suelo:sol|escaleras:escalier|techo:plafond|ventilador:ventilateur|espejo:miroir|plato:assiette|cuenco:bol|sartén:poêle|olla:casserole|tarro:bocal|comida:nourriture|hamburguesa:hamburger|tomate:tomate|queso:fromage|zanahoria:carotte|lechuga:laitue|cebolla:oignon|patata:pomme de terre|jamón:jambon|filete:steak|pan:pain|tienda:tente|hoguera:feu de camp|canoa:canoë|estatua:statue|plataforma:plateforme|contenedor:conteneur|boca de riego:bouche à incendie|semáforo:feu tricolore|tráfico:circulation|basura:poubelle|depósito:réservoir|agua:eau|torre:tour|molino:moulin|tanque:réservoir|sombrilla:parasol|toldo:auvent|electricidad:électricité|poste:poteau|cables:câbles|obra:chantier|barrera:barrière|espada:épée|escudo:bouclier|hacha:hache|arco:arc|flecha:flèche|ballesta:arbalète|daga:dague|bastón:bâton|varita:baguette|jarra:chope|libro mágico:grimoire|carcaj:carquois|caballero:chevalier|maga:magicienne|bárbaro:barbare|ladrona:voleuse|encapuchada:à capuche|oso:ours|grande:grand|pequeño:petit|mediano:moyen|alto:haut|corto:court|largo:long|ancho:large|bajo:bas|redondo:rond|cuadrado:carré|esquina:angle|curva:courbe|recta:droite|paso:passage|codo:coude|cruce:croisement|rotonda:rond-point|final:bout|lado:côté|doble:double|individual:simple|abierto:ouvert|cerrado:fermé|rojo:rouge|amarillo:jaune|morado:violet|azul:bleu|verde:vert|blanco:blanc|oscuro:sombre|naranja:orange|madera:bois|metal:métal|otoño:automne|nieve:neige|palmera:palmier|roble:chêne|seco:sec|común:commun|grupo:groupe|con detalle:détaillé|decorada:décoré|moderno:moderne|redondeado:arrondi|con cojín:avec coussin|deportivo:de sport|de lujo:de luxe|futurista:futuriste|con pala:avec pelle|plana:plat|panel:panneau|solar:solaire|de carga:de fret|lejano:au loin`.split("|").map((x) => x.split(":") as [string, string]));
/** Del español al inglés se vuelve por la misma lista; si dos palabras dan la misma, vale la primera. */
const INGLES: Record<string, string> = {};
for (const [en, es] of Object.entries(PALABRAS)) INGLES[es] ??= en;
INGLES["boca de riego"] = "fire hydrant"; INGLES["libro mágico"] = "spellbook"; INGLES.bomberos = "fire truck"; INGLES.depósito = "water tower";

/** El nombre entero si está traducido; si no, palabra a palabra. Con una que no se conoce se deja entero: puede ser un nombre puesto por la persona. */
export function nombrePieza(nombre: string): string {
  const entero = txtDato(nombre), lengua = idioma();
  if (lengua === "es" || entero !== nombre) return entero;
  const mapa = lengua === "fr" ? FRANCES : INGLES, palabras = nombre.toLocaleLowerCase("es").split(" "), sale: string[] = [];
  for (let i = 0; i < palabras.length;) {
    let n = Math.min(3, palabras.length - i);
    while (n > 1 && !mapa[palabras.slice(i, i + n).join(" ")]) n--;
    const trozo = palabras.slice(i, i + n).join(" "); if (!mapa[trozo] && !/^\d+$/.test(trozo)) return nombre; sale.push(mapa[trozo] ?? trozo); i += n;
  }
  const t = sale.join(" "); return t.charAt(0).toLocaleUpperCase() + t.slice(1);
}
