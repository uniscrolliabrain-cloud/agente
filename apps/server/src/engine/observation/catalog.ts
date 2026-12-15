// OBSERVATION_CATALOG_V1 - informes de observacion como datos. Un informe es una
// pregunta, una seleccion de lentes y un periodo por defecto. Anadir un informe
// es anadir una entrada aqui; las lentes ya saben leer y escribirse.
import type { CensusLens } from "./census.ts";

export interface ObservationReport {
  id: string;
  title: string;
  question: string;
  lenses: readonly CensusLens[];
  defaultDays: number;
}

export const OBSERVATION_REPORTS: readonly ObservationReport[] = [
  { id: "taller", title: "Taller del director", question: "Qué he hecho hoy con la empresa: cada conversación con los agentes y lo que provocó, los SOPs que existen y cómo se ejecutan, y qué decidió el kernel.",
    lenses: ["notebook", "evolution", "sessions", "learning", "sops", "operations", "effects", "cards", "memory", "slow"], defaultDays: 1 },
  { id: "empresa-compilada", title: "Cómo se está compilando la empresa", question: "Qué ejercicios del cuaderno tienen contenido, qué métodos están confirmados, qué capacidades hay instaladas y qué SOPs pueden usarlas.",
    lenses: ["evolution", "notebook", "capabilities", "sops", "company"], defaultDays: 7 },
  { id: "entrenamiento", title: "¿Aprenden los agentes de mí?", question: "Qué métodos he confirmado, cuántas veces los usan los agentes, con qué revisión y si alguno está obsoleto; y cuánto pensamos (consumo estimado).",
    lenses: ["learning", "notebook", "sessions"], defaultDays: 7 },
  { id: "efectos", title: "¿Qué se ha hecho de verdad fuera?", question: "Efectos de negocio por capacidad: confirmados, aceptados sin confirmar, pendientes, sin efecto o inciertos, y qué hay que reconciliar.",
    lenses: ["effects", "operations", "procedures"], defaultDays: 7 },
  { id: "circuito-determinista", title: "El corazón determinista", question: "Cómo se transporta todo por el bus, qué clasifica JEV, qué thoughts nacen, cómo crece el grafo por capas y qué decide el kernel.",
    lenses: ["bus", "jev", "thoughts", "graph", "slow", "operations", "circuit"], defaultDays: 1 },
  { id: "procesos", title: "Arquitectura de procesos", question: "Qué SOPs hay escritos, qué hace cada paso, qué los dispara, qué efectos tendrían y cómo han ido sus ejecuciones.",
    lenses: ["sops", "procedures", "operations"], defaultDays: 30 },
  { id: "circuito", title: "¿Pasa todo por el runtime?", question: "Cada turno de Fast es observado por Slow, cada propuesta decide el kernel y cada efecto lo ejecuta el runtime con recibo.",
    lenses: ["circuit", "slow", "operations", "journal"], defaultDays: 7 },
  { id: "inteligencia-distribuida", title: "¿Los chats piensan juntos?", question: "Qué personas hablan, cuánto observa Slow, qué tarjetas y memorias nacen de esas conversaciones.",
    lenses: ["personas", "agents", "circuit", "cards", "memory"], defaultDays: 7 },
  { id: "agentes", title: "Quiénes son nuestros empleados digitales", question: "Identidad, tono, objetivo, memorias propias, SOPs, herramientas y permisos de cada agente, y cuántas veces ha cambiado su personalidad en los chats.",
    lenses: ["agents", "personas"], defaultDays: 30 },
  { id: "conocimiento", title: "Cómo crece el conocimiento", question: "Grafo multicapa, atención y de qué se alimenta la memoria de cada agente.",
    lenses: ["graph", "attention", "memory", "cards"], defaultDays: 30 },
  { id: "dogfooding", title: "Dogfooding de la empresa", question: "Qué datos genera la empresa, cómo van tareas y aprobaciones, y si el trabajo pasa por el runtime.",
    lenses: ["company", "circuit", "personas"], defaultDays: 7 },
  { id: "panorama", title: "Panorama cognitivo completo", question: "Todas las lentes a la vez.",
    lenses: ["evolution", "notebook", "sessions", "learning", "effects", "sops", "capabilities", "circuit", "slow", "procedures", "consumption", "operations", "personas", "agents", "cards", "memory", "graph", "attention", "journal", "company"], defaultDays: 30 },
  { id: "procedimientos", title: "¿Qué SOPs y workflows se ejecutan?", question: "Qué SOPs se disparan, cómo terminan, cuánto tardan los runs de cada rol y qué skills usa Slow.",
    lenses: ["procedures", "slow", "operations"], defaultDays: 7 },
  { id: "consumo", title: "¿Cuánto pensamos?", question: "Llamadas a modelos por carril y día, y el trabajo de Slow que generan.",
    lenses: ["consumption", "slow", "circuit"], defaultDays: 30 },
];

export function findReport(id: string): ObservationReport | undefined {
  return OBSERVATION_REPORTS.find((r) => r.id === id);
}
