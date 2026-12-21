# WL02 — Patrimonio V00
Snapshot: dcc97e7a3980e40b80ffdf422c0aef23a9de771a (ui/version-00).
Canonical source: apps/web/src/App.tsx and config/visual-composition.tsx.
Canonical composition: today=CommandCenterSpatial via CommandCenterEditorialView; centro-mando=AnalyticsWorkspace; projects=PortfolioWorkspace; team=TeamWorkspace; tasks=TasksAutomationsWorkspace; memory=KnowledgeWorkspace; documents=DocumentsExplorer; apps=AppsLauncher; formation=FormationV4Workspace; whatsapp=ComunicacionesWorkspace; chat=ChatPanel; command-studio=BusinessCommandStudio. Metaapps: CompanyNotebook, CodeApp, ObservabilityApp. Public: Landing, LoginV3.
Historical registry is not canonical: preserve independently, never label its fixtures as production parity.
Studio now exposes full-app.html for both versions; V00 requires separate local build on port 5180.
Inventory: node apps/ui-lab/scripts/census.mjs /tmp/welabs-v00.json from repository with frozen commit available. This enumerates tracked files, not proof of runtime reachability.
Gate remaining: execute inventory, reconcile routes and standalone components, build both versions, verify synthetic session and network isolation, capture parity on mobile and desktop. No certification yet. Main unchanged.