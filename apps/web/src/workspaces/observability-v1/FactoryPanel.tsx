// OBSERVATION_INTEGRATION_FACTORY_V0 - embudo de la fábrica de integraciones (APIs, SDK,
// Composio, MCP, webhooks). La fábrica aún está en diseño: se muestra el embudo vacío como
// "sin fuente", nunca como cero. Contrato: infra/observability/FABRICA-INTEGRACIONES.md.
const PHASES:[string,string][]=[
  ["F0","Selección: intención, proveedor y límites"],["F1","Adquisición: snapshot del catálogo del proveedor (almacén)"],
  ["F2","Normalización determinista"],["F3","Diseño semántico (Slow, opcional)"],["F4","Revisión independiente"],
  ["F5","Compilación a contrato C8"],["F6","Pruebas"],["F7","Aprobación del paquete"],["F8","Instalación (pin)"],
  ["F9","Publicación en empresa y rol"],["F10","Ejecución: kernel → runtime → resultado"],
];
export default function FactoryPanel(){
  return <section className="ob-panel"><h2>Fábrica de integraciones</h2>
    <p>Todo lo que llega de APIs, SDK, Composio, MCP y webhooks entra primero en un almacén y pasa por estas fases antes de convertirse en una capacidad que una empresa puede usar.</p>
    <table className="ob-table"><tbody>{PHASES.map(([id,label])=><tr key={id}><td><b>{id}</b> · {label}</td><td>{id==="F8"||id==="F9"||id==="F10"?"visible en Kernel y Replay":"sin fuente"}</td></tr>)}</tbody></table>
    <h3>En construcción</h3>
    <p>Aquí se verán el almacén por proveedor y transporte, el embudo con sus atascos, las conexiones de cada empresa (sin tokens), la deriva de catálogos y los efectos inciertos pendientes de reconciliar.</p>
  </section>;
}
