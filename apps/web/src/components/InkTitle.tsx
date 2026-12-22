// MOTION_V3 - título editorial: cada palabra es una pieza que la dirección de
// escena revela por separado. El texto, los saltos y el énfasis no cambian.
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

function split(node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      return String(child).split(/(\s+)/).map((part, i) =>
        part && !/^\s+$/.test(part) ? <span className="ink-t" key={`${i}-${part}`}>{part}</span> : part);
    }
    if (isValidElement(child)) {
      const el = child as ReactElement<{ children?: ReactNode }>;
      return el.props.children == null ? el : cloneElement(el, undefined, split(el.props.children));
    }
    return child;
  });
}

export default function InkTitle({ children }: { children: ReactNode }) {
  return <>{split(children)}</>;
}
