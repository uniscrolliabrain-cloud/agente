# Registro semilla europeo: cobertura de todos los Estados
Fuentes verificadas a nivel de documentación/índice el 27-12-2026: [API Funding & Tenders](https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/support/apis), [FSTP](https://webgate.ec.europa.eu/funding-tenders-opportunities/pages/viewpage.action?pageId=141492513), [portales nacionales de la Comisión](https://commission.europa.eu/funding-and-tenders/find-funding/funding-management-mode/national-single-portals_en), [CORDIS servicios](https://cordis.europa.eu/about/services/en), [TED API](https://ted.europa.eu/en/simap/developers-corner-for-reusers), [Cohesion Open Data](https://cohesiondata.ec.europa.eu/). No se invocaron endpoints ni comprobaron robots/contratos de cada sitio. El resto de nombres/dominos son candidatos de descubrimiento; cada fuente deberá pasar validación individual y alta. Buscar TODAS las listas europeas, pero elegibilidad no es automática por ser UE; aplicar beneficiario/establecimiento/consorcio y regla de fondos. Véase [Horizon Programme Guide](https://ec.europa.eu/info/funding-tenders/opportunities/docs/2021-2027/horizon/guidance/programme-guide_horizon_en.pdf).

## Nivel supranacional (prioridad de ingesta, no de concesión)
| Fuente/colección | Acceso propuesto | Frecuencia inicial |
|---|---|---|
| Funding & Tenders Grants & Tenders, Topic Details, Grant Updates, FAQ, Partner Search, Projects & Results | API REST oficial JSON, paginar y retener IDs/ediciones | 2–4 h nuevas/modificadas; diario reconcile |
| FSTP/cascade en F&T (filtro oficial) | API si soporta filtro, de otro modo índice permitido; seguir proyecto emisor | 4 h |
| CORDIS | descargas dataset/SPARQL donde proceda; filtrar proyectos activos y FSTP | semanal, consultas cambios diarias |
| TED | API de búsqueda; eForms, CPV/NUTS; tipo contrato, no grant | diario |
| Cohesion Open Data, Kohesio | dataset/programas, proyectos ya financiados, hitos futuros | semanal |
| EUR-Lex, Diario Oficial UE, Publications Office, data.europa.eu | feeds/datasets según licencia, avisos legales y discovery | diario |
| Interoperable Europe, Ideal-ist, Cascade Funding Hub, F6S, EuroAccess | índices secundarios, no autoridad de fechas, seguir bases oficiales | diario |
| EIC, EIC Fund, EIT, EIT Digital, EIT Urban Mobility, EIT Manufacturing, EIT Culture & Creativity, EIT Food, EIT Health, EIT Climate-KIC, EIT RawMaterials, EIT InnoEnergy, EIT Jumpstarter | convocatorias y work programmes | diario |
| Horizon clusters 2/3/4, ERC, MSCA, COST, European Innovation Ecosystems, EIT HEI | temas/ediciones/participación empresarial | diario |
| Digital Europe, ECCC, ENISA UE (agencia ciberseguridad, no préstamo español), AI Factories/EuroHPC, EDIH, TEFs, ADRA, AI-on-Demand | convocatorias, servicios de experimentación y compute | diario |
| EISMEA, CINEA, HaDEA, REA, ERC Executive Agency, EACEA | programas ejecutivos y noticias | diario |
| Eureka/Eurostars/Globalstars/ITEA/CELTIC-NEXT/Xecs/SMART | calendarios coordinados y financiación nacional complementaria | diario |
| Interreg MAC, Atlantic Area, Europe, SUDOE, NEXT MED, ESPON, URBACT, European Urban Initiative, I3 | portal transnacional + autoridad gestora; elegibilidad por territorio | diario |
| Creative Europe MEDIA/Culture/Cross-sectoral, Erasmus+, LIFE, InvestEU, Access to EU Finance, EIF, EIB, STEP | ayudas, préstamos, garantías, formación, equity | diario/ semanal según publicación |
| ESA BIC, ESA Business Applications, CASSINI, EUSPA, Copernicus, Chips JU, SNS JU, Innovative Health Initiative, Clean Hydrogen JU | convocatorias por sector; no asumir aplicabilidad | diario |
| Enterprise Europe Network, NCP Horizon Europe, EU IP Helpdesk, EUIPO SME Fund, European Cluster Collaboration Platform | socios, intermediarios, formación, ayudas IP | semanal/diario |
| NGI/NLnet, NGI Zero, RESTACK, CodeSupply, TrustChain, Sovereign Tech Agency | subvenciones a software abierto y seguridad | diario |

## Los 27 Estados miembros
La primera columna de portales procede del índice de la Comisión indicado arriba; conservar URL exacta del índice y actualizar cambios, no asumir endpoint técnico. Segunda columna añade **semillas** de organismos del catálogo y otros buscadores; descubrir API oficial/feed, boletín, calendarios, registro de ayudas regionales y portal de compra pública de cada Estado. Revisitar índices nacionales todos los días (condicional HTTP donde se permita); si fuentes publican semanalmente, escalonar respetando límites. 
| País | Portal nacional de fondos UE | Otras semillas nacionales (candidatos) |
|---|---|---|
| AT Austria | https://www.oerok.gv.at/eu-fonds-2021-2027 | FFG, aws Austria, Wirtschaftsagentur Wien |
| BE Bélgica | https://www.europeinbelgium.be/fr/ | VLAIO, Innoviris, Wallonie Entreprendre, hub.brussels |
| BG Bulgaria | https://www.eufunds.bg/bg | National Innovation Fund, BSMEPA |
| CY Chipre | https://eufunds.com.cy/ | Research and Innovation Foundation, Ministry of Energy Commerce and Industry |
| CZ Chequia | https://www.dotaceeu.cz/cs/uvod | CzechInvest, TAČR, API Czechia |
| DE Alemania | https://www.bmwk.de/Redaktion/DE/Artikel/Europa/eu-kohaesions-und-strukturpolitik.html | Förderdatenbank, ZIM, EXIST, SPRIND, KfW, Länder |
| DK Dinamarca | https://eufonde.dk/ | Innovation Fund Denmark, Danish Business Authority, EIFO |
| EE Estonia | https://www.rtk.ee/ | EIS, Estonian Research Council |
| ES España | https://fondoseuropeos.gob.es | BDNS, CDTI, Red.es, 17 comunidades + Ceuta/Melilla |
| FI Finlandia | https://www.eurahoitusneuvonta.fi/etusivu | Business Finland, Academy of Finland, ELY |
| FR Francia | https://www.europe-en-france.gouv.fr/fr | aides-entreprises.fr, Bpifrance, France 2030, ADEME, ANR, régions |
| GR Grecia | https://www.espa.gr | Elevate Greece, HDB, GSRI |
| HR Croacia | https://eufondovi.gov.hr | HAMAG-BICRO, HBOR |
| HU Hungría | https://www.palyazat.gov.hu/ | NKFIH, Hungarian Development Bank |
| IE Irlanda | https://www.eufunds.ie/ | Enterprise Ireland, Research Ireland, Local Enterprise Offices |
| IT Italia | https://opencoesione.gov.it/it/ | Incentivi.gov.it, Invitalia, Smart&Start, MIMIT, regionali |
| LT Lituania | https://lrv.lt/lt | Innovation Agency Lithuania, ES investicijos |
| LU Luxemburgo | https://fonds-europeens.public.lu/fr.html | Luxinnovation, Guichet.lu, FNR |
| LV Letonia | https://www.esfondi.lv | LIAA, ALTUM |
| MT Malta | https://fondi.eu/ | Malta Enterprise, MCST |
| NL Países Bajos | https://www.europaomdehoek.nl/ | RVO, NWO, regional development agencies |
| PL Polonia | https://www.funduszeeuropejskie.gov.pl/ | PARP, NCBR, PFR, BGK |
| PT Portugal | https://portugal2030.pt/ | COMPETE2030, ANI, IAPMEI, Startup Portugal, PRR |
| RO Rumanía | https://www.fonduri-ue.ro/ | UEFISCDI, MIPE, regional agencies |
| SE Suecia | https://eufonder.se/ | Vinnova, Tillväxtverket, Almi |
| SI Eslovenia | https://www.evropskasredstva.si/ | Slovenian Enterprise Fund, SPIRIT Slovenia, ARIS |
| SK Eslovaquia | https://www.eurofondy.gov.sk/ | SIEA, Slovak Business Agency, APVV |

## Expansión sistemática
Por país, a partir de portales oficiales: 1) subvenciones nacionales, 2) innovación y digitalización, 3) banco/garantía público, 4) financiación científica, 5) agencias regionales (NUTS2 y NUTS3 relevantes), 6) diarios oficiales, 7) compra pública, 8) open data, 9) puntos nacionales UE y Eureka, 10) aceleradoras y fundaciones. Capturar avisos previos, consultas, convocatorias, anexos, correcciones, preguntas y respuestas y resultados por separado. Detectar cambios de URL/idioma. Los directorios generan candidatos, nunca alta sin revisión. Así se escala a cientos de fuentes, sin prometer que una empresa española pueda ser beneficiaria en cada país.
