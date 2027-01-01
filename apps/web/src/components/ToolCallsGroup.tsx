// B2_TOOLCALLSGROUP_V1 - tool calls agrupadas en un details.
import { useNow, fmtDur } from "../hooks/useNow";
import { txt } from "../i18n";
import { toolName } from "../lib/tool-names";
import type { ToolCall } from "../lib/toolsReducer";

interface Props {
  tools: ToolCall[];
}

export default function ToolCallsGroup({ tools }: Props) {
  const running = tools.some((t) => t.status === "running");
  const now = useNow();
  if (tools.length === 0) return null;
  const t0 = Math.min(...tools.map((t) => t.startedAt));
  const t1 = running
    ? now
    : Math.max(...tools.map((t) => t.endedAt ?? t.startedAt));
  const hasError = tools.some((t) => t.status === "error");
  const icon = running ? "◐" : hasError ? "!" : "✓";

  return (
    <details className="steps" open={running}>
      <summary>
        <span aria-hidden>{icon}</span>{" "}
        {tools.length} {tools.length === 1 ? txt("paso") : txt("pasos")} · {fmtDur((t1 - t0) / 1000)}
      </summary>
      <ul>
        {tools.map((t) => (
          <li key={t.id} data-status={t.status}>
            {toolName(t.name)}
            <span>
              {t.status === "running"
                ? "…"
                : t.status === "error" ? txt("No se pudo")
                : fmtDur(((t.endedAt ?? now) - t.startedAt) / 1000)}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}