// OBSERVATION_CODE_V1 - desarrollo del codigo. El informe diario lo genera el workflow
// observe-code en GitHub Actions; traerlo aqui necesita un token de GitHub en el
// servidor (pendiente). Lanzar auditorias o biopsias desde aqui: stub.
import { txt } from "../../i18n";
const REPO="https://github.com/uniscrolliabrain-cloud/agente";
export default function CodePanel(){
  return <section className="ob-panel"><h2>{txt("Desarrollo del código")}</h2>
    <p>{txt("Cada día a las 05:17 UTC el workflow")}{" "}<b>{txt("observe-code")}</b>{" "}{txt("resume los commits de main, las ramas activas (por delante y por detrás de main), las áreas tocadas, los autores y los tests fuera de sitio.")}</p>
    <p><a href={`${REPO}/actions/workflows/observe-code.yml`} target="_blank" rel="noreferrer">{txt("Abrir los informes en GitHub Actions")}</a></p>
    <p>{txt("En la misma ejecución, el")}{" "}<b>{txt("observatorio de campañas")}</b>{" "}{txt("calcula qué archivos tocan a la vez varios PR (los puntos de cirugía de la próxima convergencia), qué ha cambiado main desde que salió cada rama, las entregas de cada agente por macroturno, los pendientes de cada CONV y cómo avanza el archivo legacy.")}</p>
    <h3>{txt("Conexión pendiente")}</h3>
    <table className="ob-table"><tbody>
      <tr><td>{txt("Informe diario dentro de la app")}</td><td>{txt("Necesita un token de GitHub de solo lectura en el servidor.")}</td></tr>
      <tr><td>{txt("Lanzar auditoría o biopsia")}</td><td><button className="ob-btn" disabled>{txt("Lanzar (en construcción)")}</button></td></tr>
    </tbody></table>
  </section>;
}
