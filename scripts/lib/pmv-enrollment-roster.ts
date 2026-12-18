/** Select a strict subset for initial enrollment, never an identity revision. */
export function selectEnrollmentRoster<T extends {folder:string;personaId:string}>(roster: readonly T[], only?: readonly string[]): T[] {
  if (only === undefined) return [...roster];
  if (!only.length) throw Error("PMV_ENROLLMENT_EMPTY");
  const selected = new Set<T>();
  for (const raw of only) {
    const key = raw.trim();
    const matches = roster.filter(r => r.folder === key || r.personaId === key);
    if (!key || matches.length !== 1) throw Error("PMV_ENROLLMENT_UNKNOWN: " + key);
    if (selected.has(matches[0]!)) throw Error("PMV_ENROLLMENT_DUPLICATE: " + key);
    selected.add(matches[0]!);
  }
  return roster.filter(r => selected.has(r));
}
