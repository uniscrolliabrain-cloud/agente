// OBSERVATION_INTEGRATION_FACTORY_V0 - embudo de la fábrica de integraciones (APIs, SDK,
// Composio, MCP, webhooks). La fábrica aún está en diseño: se muestra el embudo vacío como
// "sin fuente", nunca como cero. Contrato: infra/observability/FABRICA-INTEGRACIONES.md.
import { txt } from "../../i18n";
const PHASES:[string,string][]=[
  ["F0",txt("Selección: intención, proveedor y límites")],["F1",txt("Adquisición: snapshot del catálogo del proveedor (almacén)")],
  ["F2",txt("Normalización determinista")],["F3",txt("Diseño semántico (Slow, opcional)")],["F4",txt("Revisión independiente")],
  ["F5",txt("Compilación a contrato C8")],["F6",txt("Pruebas")],["F7",txt("Aprobación del paquete")],["F8",txt("Instalación (pin)")],
  ["F9",txt("Publicación en empresa y rol")],["F10",txt("Ejecución: kernel → runtime → resultado")],
];
export default function FactoryPanel(){
  return <section className="ob-panel"><h2>{txt("Fábrica de integraciones")}</h2>
    <p>{txt("Todo lo que llega de APIs, SDK, Composio, MCP y webhooks entra primero en un almacén y pasa por estas fases antes de convertirse en una capacidad que una empresa puede usar.")}</p>
    <table className="ob-table"><tbody>{PHASES.map(([id,label])=><tr key={id}><td><b>{id}</b> · {label}</td><td>{id==="F8"||id==="F9"||id==="F10"?txt("visible en Kernel y Replay"):txt("sin fuente")}</td></tr>)}</tbody></table>
    <h3>{txt("En construcción")}</h3>
    <p>{txt("Aquí se verán el almacén por proveedor y transporte, el embudo con sus atascos, las conexiones de cada empresa (sin tokens), la deriva de catálogos y los efectos inciertos pendientes de reconciliar.")}</p>
  </section>;
}
