// SOP_FORMACION_V1 - recetas deterministas para el curso de reels de Agntia
// Formacion (fichas, guion, aprendizaje, derechos y editor).
//
// Cada receta ejecuta UNA capacidad concreta del paquete C8 `agntia-formacion`
// por el CapabilityRunner (permisos, recibo y ambito de empresa) y guarda la
// propuesta como artefacto. No usan modelo: el resultado es lectura o propuesta
// local; nada se publica, se sube, se envia, se firma ni se certifica. La
// revision es de una persona. El paso de capacidad es opcional para que la
// receta se pueda validar en modo muestra sin el paquete instalado; en modo
// gobernado se ejecuta.
import type { SOP } from "../../../packages/domain/src/sop.ts";
import { guardar, receta } from "./base.ts";

type RecetaFormacion = {
  id: string;
  name: string;
  para: string;
  cuando: string;
  capabilityId: string;
  inputDesc: string;
  falta: string;
  decision: string;
};

function formacion(spec: RecetaFormacion): SOP {
  const capability = spec.capabilityId;
  return receta({
    id: spec.id,
    name: spec.name,
    para: spec.para,
    cuando: spec.cuando,
    category: "Formación",
    assignedTo: "carla",
    alimentaA: [],
    inputs: [{ name: "datos", description: spec.inputDesc }],
    steps: [
      {
        id: "resultado",
        title: `Ejecutar ${capability} con los datos indicados`,
        tool: "capability",
        required: false,
        when: "{{input.datos}}",
        params: { capabilityId: capability, input: "{{input.datos}}" },
      },
      guardar("guardar", spec.capabilityId, `Propuesta de ${spec.name.toLowerCase()}; no se publica, no se sube ni se certifica.`, {
        capability,
        resultado: "{{resultado}}",
        falta: spec.falta,
        decision: spec.decision,
      }),
    ],
  });
}

const DEFS: RecetaFormacion[] = [
  {
    id: "listar-fichas-reel", name: "Listar fichas de reel",
    para: "Listar y filtrar las fichas simples del curso de reels por bloque, área, Odoo o texto.",
    cuando: "Al planificar qué bloque del curso se escribe o se produce primero.",
    capabilityId: "formacion.ficha.listar",
    inputDesc: "bloque, area, requiere_odoo, q y limite (todos opcionales)",
    falta: "Elegir el bloque o área que se quiere preparar.",
    decision: "El equipo decide qué bloque produce primero; la receta no matricula a nadie.",
  },
  {
    id: "obtener-ficha-reel", name: "Obtener ficha de reel",
    para: "Leer una ficha simple del curso por su id (G-001 u O-001).",
    cuando: "Antes de escribir o revisar el guion de un reel.",
    capabilityId: "formacion.ficha.obtener",
    inputDesc: "id de la ficha (G-001 u O-001)",
    falta: "Revisar la ficha antes de escribir el guion.",
    decision: "El equipo usa la ficha como fuente de verdad; la receta no cambia nada.",
  },
  {
    id: "revisar-ficha-reel", name: "Validar ficha de reel",
    para: "Comprobar una ficha simple contra el esquema y el catálogo de fichas.",
    cuando: "Cuando se ha editado una ficha o antes de pasar al guion.",
    capabilityId: "formacion.ficha.validar",
    inputDesc: "id de la ficha (G-001 u O-001) o ficha completa a revisar",
    falta: "Corregir los errores de la ficha antes de escribir el guion.",
    decision: "El equipo valida la ficha; una ficha inválida no pasa a guion.",
  },
  {
    id: "preparar-guion-reel", name: "Preparar borrador de guion",
    para: "Preparar un borrador de guion de 41 s a partir de una ficha, sin inventar datos.",
    cuando: "Al empezar el guion de un reel o para tener una base que revisar.",
    capabilityId: "formacion.guion.borrador",
    inputDesc: "ficha (id de la ficha)",
    falta: "Una persona revisa el borrador, escribe la voz definitiva y completa medios.",
    decision: "El equipo decide el guion final; el borrador no se publica tal cual.",
  },
  {
    id: "validar-guion-reel", name: "Validar guion de reel",
    para: "Comprobar un guion reel-guion/1 contra su ficha: escenas, tiempos, textos, límite y verbos permitidos.",
    cuando: "Antes de montar el reel en el editor o al corregir un guion.",
    capabilityId: "formacion.guion.validar",
    inputDesc: "ficha (id) y guion completo reel-guion/1",
    falta: "Corregir los errores del guion y revisar los avisos.",
    decision: "El equipo aprueba el guion antes de montar; nada se publica desde la receta.",
  },
  {
    id: "preparar-objetivo-reel", name: "Proponer objetivo de aprendizaje",
    para: "Proponer objetivo general, objetivos específicos y criterio de logro a partir de una ficha.",
    cuando: "Al diseñar el bloque formativo o la ficha didáctica de un reel.",
    capabilityId: "formacion.objetivo.proponer",
    inputDesc: "ficha (id de la ficha)",
    falta: "Validar el objetivo con quien produce el curso.",
    decision: "El equipo aprueba el objetivo educativo; no es acreditación ni certificado.",
  },
  {
    id: "preparar-pistas-reel", name: "Dar pistas de aprendizaje",
    para: "Dar de una a tres pistas graduadas para escribir o mejorar el reel de una ficha.",
    cuando: "Al acompañar a alguien que está escribiendo el guion de un reel.",
    capabilityId: "formacion.pistas.dar",
    inputDesc: "ficha (id) y nivel de pista (1 a 3)",
    falta: "Ajustar las pistas al grupo antes de usarlas.",
    decision: "El equipo decide cuándo dar cada pista; no sustituye la práctica.",
  },
  {
    id: "preparar-rubrica-reel", name: "Proponer rúbrica de evaluación",
    para: "Proponer una rúbrica de 6 criterios y 3 niveles para revisar un reel educativo.",
    cuando: "Al revisar guiones o al preparar la evaluación de una práctica.",
    capabilityId: "formacion.rubrica.proponer",
    inputDesc: "ficha (id de la ficha)",
    falta: "Ajustar los criterios al público del curso.",
    decision: "El equipo usa la rúbrica para revisión humana; no es nota oficial.",
  },
  {
    id: "revisar-licencias-reel", name: "Revisar licencias de medios",
    para: "Revisar una lista de medios (stock, música o voz) contra las reglas de licencias del curso.",
    cuando: "Antes de montar o publicar un reel con medios nuevos.",
    capabilityId: "formacion.licencias.revisar",
    inputDesc: "medios: lista con tipo (stock, musica o voz), licencia, autor, fuente_url y archivo",
    falta: "Completar autor, fuente y licencia en reels/media/licencias.csv.",
    decision: "El equipo decide si completa los derechos; sin licencia no se publica el reel.",
  },
  {
    id: "preparar-plan-editor-reel", name: "Preparar plan parcial para el editor",
    para: "Convertir un guion reel-guion/1 en briefing, ajustes verticales y overlays con tiempos.",
    cuando: "Al pasar un guion aprobado al editor de vídeo de Agntia Code.",
    capabilityId: "formacion.editor.plan",
    inputDesc: "guion completo reel-guion/1",
    falta: "Subir los medios y fusionar el plan parcial en el editor con revisión humana.",
    decision: "El equipo monta y exporta en el editor; la receta no sube ni renderiza.",
  },
  {
    id: "preparar-temario-reel", name: "Preparar temario del curso de reels",
    para: "Agrupar las fichas por bloque y devolver el orden recomendado del curso.",
    cuando: "Al cerrar la temporada o el orden de bloques de un curso.",
    capabilityId: "formacion.curso.temario",
    inputDesc: "bloques (opcional) e incluir_odoo (opcional)",
    falta: "Elegir los bloques que entran en la primera temporada.",
    decision: "El equipo decide el orden del curso; la receta no matricula ni certifica.",
  },
];

export const formacionSops: SOP[] = DEFS.map(formacion);
