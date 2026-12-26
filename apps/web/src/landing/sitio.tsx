import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import LegalV1 from "../components/legal/LegalV1";
import Landing from "./Landing.jsx";
import { siteLinks } from "./sitio-enlaces";
import "./preview.css";

const { base, login, legal } = siteLinks(window.location);

createRoot(document.getElementById("root")!).render(
  <StrictMode>{legal ? <LegalV1 home={base} /> : <Landing loginHref={login} legalBase={base} />}</StrictMode>,
);
