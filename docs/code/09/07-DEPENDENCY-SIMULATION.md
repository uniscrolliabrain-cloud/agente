# C09.07 — Dependency simulation
Static plan, no executable integration. B = freeze source/ownership; X = resolve cross-contract decisions; W01 = canonical projections; P1/P2/P3 = C09.01 parent adapters; UC/UM/UV/UD = independent vertical admissions; UX = shared presentation; TC/TM/TV/TD = vertical presentation acceptance. Gcore is limited core gate, Gfull full scope; disabled vertical never counts as full PASS. Node names refer to C09.01–06; these are consolidation groups not replacement patchset IDs.
## Machine-checked planning DAG
```json
{
  "B": [],
  "S1": [
    "B"
  ],
  "S2": [
    "S1"
  ],
  "S3": [
    "S2"
  ],
  "S4": [
    "S3"
  ],
  "S5": [
    "S4"
  ],
  "I1": [
    "B"
  ],
  "I2": [
    "I1"
  ],
  "I3": [
    "I2"
  ],
  "I4": [
    "I1"
  ],
  "I5": [
    "I3",
    "I4"
  ],
  "CY1": [
    "B"
  ],
  "CY2": [
    "CY1"
  ],
  "M1": [
    "B"
  ],
  "M2": [
    "M1"
  ],
  "V1": [
    "B"
  ],
  "V2": [
    "V1"
  ],
  "D1": [
    "B"
  ],
  "D2": [
    "D1"
  ],
  "X": [
    "B"
  ],
  "W01": [
    "X"
  ],
  "A1": [
    "W01"
  ],
  "A2": [
    "A1"
  ],
  "P1": [
    "S5",
    "X"
  ],
  "A3": [
    "A2",
    "P1"
  ],
  "P2": [
    "A3"
  ],
  "P3": [
    "I5",
    "X",
    "A1"
  ],
  "A4": [
    "A1"
  ],
  "A5": [
    "A4"
  ],
  "A6": [
    "A5"
  ],
  "A7": [
    "A3",
    "P2"
  ],
  "A8": [
    "A4",
    "A7"
  ],
  "A9": [
    "A3",
    "A6",
    "A8"
  ],
  "A10": [
    "A9"
  ],
  "F1": [
    "A1"
  ],
  "F2": [
    "F1"
  ],
  "F3": [
    "F1"
  ],
  "F4": [
    "P2"
  ],
  "F5": [
    "F4"
  ],
  "F6": [
    "F1",
    "F5"
  ],
  "F7": [
    "F2",
    "F3"
  ],
  "F8": [
    "F6",
    "F7"
  ],
  "F9": [
    "F1"
  ],
  "F10": [
    "F2",
    "F3",
    "F5",
    "F8",
    "F9"
  ],
  "K1": [
    "W01",
    "A6",
    "P2"
  ],
  "K2": [
    "K1",
    "A1"
  ],
  "K3": [
    "K2"
  ],
  "K4": [
    "K2",
    "P3"
  ],
  "K5": [
    "K3",
    "K4"
  ],
  "K6": [
    "K5",
    "A7"
  ],
  "K7": [
    "K4"
  ],
  "K8": [
    "K1",
    "K6",
    "K7"
  ],
  "K9": [
    "K8"
  ],
  "UC": [
    "CY2",
    "X"
  ],
  "UM": [
    "M2",
    "X"
  ],
  "UV": [
    "V2",
    "X"
  ],
  "UD": [
    "D2",
    "X"
  ],
  "UX": [
    "W01",
    "A4"
  ],
  "TC": [
    "UC",
    "UX"
  ],
  "TM": [
    "UM",
    "UX"
  ],
  "TV": [
    "UV",
    "UX"
  ],
  "TD": [
    "UD",
    "UX"
  ],
  "Gcore": [
    "A10",
    "F10",
    "K9"
  ],
  "Gfull": [
    "Gcore",
    "TC",
    "TM",
    "TV",
    "TD"
  ]
}
```
Kahn traversal performed on this authored graph: 64 nodes, 18 waves, no cycles or missing references in this graph. Not a source dependency audit or execution proof.
1. B
2. S1, I1, CY1, M1, V1, D1, X
3. S2, I2, I4, CY2, M2, V2, D2, W01
4. S3, I3, A1, UC, UM, UV, UD
5. S4, I5, A2, A4, F1
6. S5, P3, A5, F2, F3, F9, UX
7. P1, A6, F7, TC, TM, TV, TD
8. A3
9. P2
10. A7, F4, K1
11. A8, F5, K2
12. A9, F6, K3, K4
13. A10, F8, K5, K7
14. F10, K6
15. K8
16. K9
17. Gcore
18. Gfull
## Failure scenarios
Sandbox isolation failure blocks A3/P2 and dependent execution; IADev provenance failure blocks P3/K4 and full journal knowledge path, not already confirmed Git commits. Cyber admission failure blocks TC only; IAMotion failure permits static UX but blocks TM; Video and WebDesign failures block TV/TD respectively. Unknown external effect quarantines affected resource until reconciled. LLM outage preserves K3 evidence but blocks K5/K6 document completion. Missing model catalogue blocks A5/A6, not kernel policy. No promotion on wrong digest or skipped required gate. Physical reservations and owner authorization constrain parallel waves; topological independence is not permission to execute. X decisions may be resolved per lane but shared authority/identity/receipt invariants mandatory. No merge/deploy. Next C09.08 handoff.
