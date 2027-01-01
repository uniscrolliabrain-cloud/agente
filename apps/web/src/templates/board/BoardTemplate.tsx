import { txt } from "../../i18n";
import type { RuntimeViewSpec } from "@agente/domain/views";
import { ago } from "../format";
import { Empty, Frame, type TemplateProps } from "../Frame";

type BoardSpec = Extract<RuntimeViewSpec, { kind: "board" }>;

/** En estrecho se recorre columna a columna; la página no se desplaza de lado. */
export default function BoardTemplate({ spec, bare, limit }: TemplateProps<BoardSpec>) {
  return (
    <Frame spec={spec} bare={bare}>
      {spec.columns.length === 0 ? <Empty>{txt("No hay columnas para mostrar.")}</Empty> : (
        <div className="vw-board" role="group" aria-label={txt("{title}, por columnas", { title: spec.title })} tabIndex={0}>
          {spec.columns.map((column) => {
            const cards = spec.cards.filter((card) => card.columnId === column.id), shown = cards.slice(0, limit);
            return (
              <section className="vw-col" key={column.id} aria-label={column.label}>
                <h4>{column.label}<span>{cards.length}</span></h4>
                {shown.map((card) => (
                  <article className="vw-item" key={card.id}>
                    <strong>{card.title}</strong>
                    {(card.subtitle || card.updatedAt) && <span>{[card.subtitle, ago(card.updatedAt)].filter(Boolean).join(" · ")}</span>}
                  </article>
                ))}
                {cards.length > shown.length && <p className="vw-more">y {cards.length - shown.length}{" "}{txt("más")}</p>}
              </section>
            );
          })}
        </div>
      )}
    </Frame>
  );
}
