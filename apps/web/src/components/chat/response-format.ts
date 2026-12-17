export type ResponseFormat = "bold" | "italic" | "heading" | "bullet" | "quote" | "code";
export function formatResponseRange(source: string, start: number, end: number, format: ResponseFormat) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < start || end > source.length)
    throw new RangeError("Invalid selection");
  if (format === "bold" || format === "italic" || format === "code") {
    const marker = format === "bold" ? "**" : format === "italic" ? "*" : "`";
    const selected = source.slice(start, end);
    if (!selected || selected.includes("\n") || selected.includes(marker)) return null;
    const content = source.slice(0, start) + marker + selected + marker + source.slice(end);
    return { content, start: start + marker.length, end: end + marker.length };
  }
  const lineStart = start === 0 ? 0 : source.lastIndexOf("\n", start - 1) + 1;
  const lineEnd = source.indexOf("\n", end > start && source[end - 1] === "\n" ? end - 1 : end);
  const stop = lineEnd < 0 ? source.length : lineEnd;
  const prefix = format === "heading" ? "## " : format === "bullet" ? "- " : "> ";
  const selected = source.slice(lineStart, stop);
  if (!selected.trim()) return null;
  const changed = selected.split("\n").map(line => line.trim() ? prefix + line : line).join("\n");
  return { content: source.slice(0, lineStart) + changed + source.slice(stop), start: lineStart, end: lineStart + changed.length };
}
