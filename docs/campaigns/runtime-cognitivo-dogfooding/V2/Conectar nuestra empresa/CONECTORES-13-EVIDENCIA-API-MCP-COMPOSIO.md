# 13 — Evidencia de interfaces de proveedores

> v1 · 2026-12-03 · Estado: draft

Esta matriz añade evidencia de superficie al [manual administrativo](MANUAL-ADMINISTRACION-PROVEEDORES.md). El manual conserva las operaciones por proveedor y la [matriz 02](CONECTORES-02-MATRIZ-PROPAGACION-48.md) conserva su mapeo funcional. Los enlaces API son referencias inspeccionables de la familia de proveedor. Los recuentos se extrajeron de las fichas públicas Markdown de Composio en la fecha del informe. Representan las acciones y triggers anunciados para esa versión; el alcance efectivo depende de la cuenta, el plan, el auth config, la política y los scopes. No se conectaron cuentas ni se invocaron herramientas.

En la columna Agente, «módulo» significa contrato o handlers locales en `packages/workspaces`; «cliente» significa código de transporte en `packages/integrations`. Una celda sin evidencia indica que el contraste dirigido no atribuyó una integración a esa fila. Los nombres de los módulos no prueban conectividad externa.

| ID | Proveedor | Referencia API/CLI | Composio (auth, herramientas, triggers, versión) | Evidencia dirigida en main |
|---|---|---|---|---|
| 01 | GitHub | [Referencia](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app) | [`GITHUB`](https://docs.composio.dev/toolkits/github.md) · OAUTH2 · 905 / 46 · `20261129_00` | Dependencia CODE; onboarding gobernado en rama CODE, véase 12. |
| 02 | GitLab | [Referencia](https://docs.gitlab.com/cli/authentication/) | [`GITLAB`](https://docs.composio.dev/toolkits/gitlab.md) · OAUTH2, API_KEY · 317 / 0 · `20261116_00` | — |
| 03 | Linear | [Referencia](https://linear.app/developers) | [`LINEAR`](https://docs.composio.dev/toolkits/linear.md) · OAUTH2, API_KEY · 48 / 12 · `20261116_00` | Módulo `07-linear`. |
| 04 | Sentry | [Referencia](https://docs.sentry.io/api/permissions/) | [`SENTRY`](https://docs.composio.dev/toolkits/sentry.md) · OAUTH2 · 212 / 0 · `20261116_00` | — |
| 05 | Supabase | [Referencia](https://supabase.com/docs/reference/api/introduction) | [`SUPABASE`](https://docs.composio.dev/toolkits/supabase.md) · OAUTH2, API_KEY · 235 / 0 · `20261124_00` | — |
| 06 | Vercel | [Referencia](https://vercel.com/docs/cli) | [`VERCEL`](https://docs.composio.dev/toolkits/vercel.md) · OAUTH2, API_KEY · 414 / 0 · `20261118_00` | — |
| 07 | PostHog | [Referencia](https://posthog.com/docs/api/scopes) | [`POSTHOG`](https://docs.composio.dev/toolkits/posthog.md) · API_KEY · 690 / 11 · `20261124_00` | — |
| 08 | Gmail | [Referencia](https://developers.google.com/workspace/guides/create-credentials) | [`GMAIL`](https://docs.composio.dev/toolkits/gmail.md) · OAUTH2, S2S_OAUTH2 · 63 / 2 · `20261125_00` | Módulo `01-gmail`; `GoogleClient` lee, envía y obtiene recibo en `google.ts`. |
| 09 | Google Calendar | [Referencia](https://developers.google.com/workspace/guides/mcp-server-tools) | [`GOOGLECALENDAR`](https://docs.composio.dev/toolkits/googlecalendar.md) · OAUTH2, S2S_OAUTH2 · 50 / 6 · `20261125_00` | Módulo `06-google-calendar`; `GoogleClient` lista, crea, modifica y borra eventos. |
| 10 | Slack | [Referencia](https://docs.slack.dev/admins/) | [`SLACK`](https://docs.composio.dev/toolkits/slack.md) · OAUTH2 · 174 / 9 · `20261116_01` | — |
| 11 | Outlook | [Referencia](https://learn.microsoft.com/en-us/graph/permissions-overview) | [`OUTLOOK`](https://docs.composio.dev/toolkits/outlook.md) · OAUTH2, S2S_OAUTH2 · 336 / 5 · `20261125_00` | — |
| 12 | Discord | [Referencia](https://support.discord.com/hc/es/articles/115002192352) | [`DISCORD`](https://docs.composio.dev/toolkits/discord.md) · OAUTH2 · 28 / 1 · `20261116_00` | — |
| 13 | Microsoft Teams | [Referencia](https://learn.microsoft.com/en-us/graph/permissions-reference) | [`MICROSOFT_TEAMS`](https://docs.composio.dev/toolkits/microsoft_teams.md) · OAUTH2, S2S_OAUTH2 · 253 / 0 · `20261120_00` | — |
| 14 | Zoom | [Referencia](https://developers.zoom.us/docs/internal-apps/create/) | [`ZOOM`](https://docs.composio.dev/toolkits/zoom.md) · OAUTH2 · 113 / 11 · `20261125_00` | — |
| 15 | Notion | [Referencia](https://www.notion.com/help/create-integrations-with-the-notion-api) | [`NOTION`](https://docs.composio.dev/toolkits/notion.md) · OAUTH2, API_KEY · 62 / 8 · `20261123_00` | Módulo `32-notion`. |
| 16 | Google Docs | [Referencia](https://developers.google.com/workspace/guides/mcp-server-tools) | [`GOOGLEDOCS`](https://docs.composio.dev/toolkits/googledocs.md) · OAUTH2, S2S_OAUTH2 · 48 / 10 · `20261125_00` | `GoogleClient.readDriveFile` usa Drive para lectura/exportación; edición Docs no demostrada. |
| 17 | Google Sheets | [Referencia](https://developers.google.com/workspace/guides/create-credentials) | [`GOOGLESHEETS`](https://docs.composio.dev/toolkits/googlesheets.md) · OAUTH2, S2S_OAUTH2 · 58 / 16 · `20261125_00` | `GoogleClient.readDriveFile` usa Drive para lectura/exportación; edición Sheets no demostrada. |
| 18 | Airtable | [Referencia](https://support.airtable.com/articles/9934989703-Creating-personal-access-tokens) | [`AIRTABLE`](https://docs.composio.dev/toolkits/airtable.md) · OAUTH2, API_KEY · 28 / 6 · `20261116_00` | Módulo `09-airtable`. |
| 19 | Asana | [Referencia](https://developers.asana.com/docs/authentication) | [`ASANA`](https://docs.composio.dev/toolkits/asana.md) · OAUTH2 · 247 / 6 · `20261116_01` | — |
| 20 | ClickUp | [Referencia](https://developer.clickup.com/docs/authentication) | [`CLICKUP`](https://docs.composio.dev/toolkits/clickup.md) · OAUTH2, API_KEY · 165 / 21 · `20261116_00` | — |
| 21 | Google Drive | [Referencia](https://developers.google.com/workspace/guides/mcp-server-tools) | [`GOOGLEDRIVE`](https://docs.composio.dev/toolkits/googledrive.md) · OAUTH2, S2S_OAUTH2 · 105 / 7 · `20261125_00` | Módulo `05-google-drive`; `GoogleClient` lista, lee/exporta, renombra y mueve a papelera. |
| 22 | Dropbox | [Referencia](https://www.dropbox.com/developers/documentation/http/teams) | [`DROPBOX`](https://docs.composio.dev/toolkits/dropbox.md) · OAUTH2 · 178 / 0 · `20261116_00` | — |
| 23 | OneDrive | [Referencia](https://learn.microsoft.com/en-us/graph/permissions-reference) | [`ONE_DRIVE`](https://docs.composio.dev/toolkits/one_drive.md) · OAUTH2, S2S_OAUTH2 · 103 / 9 · `20261129_00` | — |
| 24 | Box | [Referencia](https://github.com/box/boxcli/blob/main/docs/authentication.md) | [`BOX`](https://docs.composio.dev/toolkits/box.md) · OAUTH2 · 286 / 20 · `20261116_01` | — |
| 25 | SharePoint | [Referencia](https://learn.microsoft.com/en-us/graph/permissions-reference) | [`SHARE_POINT`](https://docs.composio.dev/toolkits/share_point.md) · OAUTH2, S2S_OAUTH2 · 153 / 0 · `20261116_00` | — |
| 26 | Canva | [Referencia](https://www.canva.com/help/set-up-admin-api/) | [`CANVA`](https://docs.composio.dev/toolkits/canva.md) · OAUTH2 · 53 / 0 · `20261116_00` | Módulo `22-canva`. |
| 27 | HubSpot | [Referencia](https://developers.hubspot.com/changelog/hubspot-agent-cli-available-in-public-beta) | [`HUBSPOT`](https://docs.composio.dev/toolkits/hubspot.md) · OAUTH2, API_KEY · 355 / 2 · `20261116_01` | Módulo `03-hubspot`. |
| 28 | Salesforce | [Referencia](https://developer.salesforce.com/docs/platform/api-metadata/guide/meta-quickstart.html) | [`SALESFORCE`](https://docs.composio.dev/toolkits/salesforce.md) · OAUTH2, S2S_OAUTH2 · 595 / 7 · `20261124_00` | — |
| 29 | Attio | [Referencia](https://docs.attio.com/) | [`ATTIO`](https://docs.composio.dev/toolkits/attio.md) · OAUTH2 · 114 / 0 · `20261116_00` | — |
| 30 | Pipedrive | [Referencia](https://developers.pipedrive.com/) | [`PIPEDRIVE`](https://docs.composio.dev/toolkits/pipedrive.md) · OAUTH2, API_KEY · 408 / 3 · `20261129_00` | — |
| 31 | Zendesk | [Referencia](https://developer.zendesk.com/documentation/authentication/oauth-vs-api-tokens/) | [`ZENDESK`](https://docs.composio.dev/toolkits/zendesk.md) · OAUTH2 · 484 / 2 · `20261120_00` | Módulo `14-zendesk`. |
| 32 | Intercom | [Referencia](https://developers.intercom.com/docs/build-an-integration/learn-more/authentication) | [`INTERCOM`](https://docs.composio.dev/toolkits/intercom.md) · OAUTH2 · 138 / 0 · `20261123_00` | Módulo `25-intercom`. |
| 33 | Stripe | [Referencia](https://docs.stripe.com/keys) | [`STRIPE`](https://docs.composio.dev/toolkits/stripe.md) · API_KEY, OAUTH2 · 435 / 40 · `20261116_00` | Módulo `21-stripe`; `stubs/stripe.ts` crea cliente y enlace de pago y lista facturas; `apps/server/src/app.ts` usa clave de configuración. |
| 34 | Square | [Referencia](https://developer.squareup.com/docs/build-basics/access-tokens) | [`SQUARE`](https://docs.composio.dev/toolkits/square.md) · OAUTH2 · 122 / 0 · `20261103_00` | — |
| 35 | QuickBooks | [Referencia](https://static.developer.intuit.com/output_html/qbo/docs/mcp-connector/mcp-capabilities.html) | [`QUICKBOOKS`](https://docs.composio.dev/toolkits/quickbooks.md) · OAUTH2 · 119 / 0 · `20261120_00` | — |
| 36 | Brex | [Referencia](https://developer.brex.com/) | [`BREX`](https://docs.composio.dev/toolkits/brex.md) · OAUTH2, API_KEY · 84 / 0 · `20261101_00` | — |
| 37 | Gumroad | [Referencia](https://gumroad.com/help/article/67-the-settings-menu) | [`GUMROAD`](https://docs.composio.dev/toolkits/gumroad.md) · OAUTH2 · 13 / 0 · `20261113_00` | — |
| 38 | Google Analytics | [Referencia](https://developers.google.com/analytics/devguides/config/admin/v1/quickstart) | [`GOOGLE_ANALYTICS`](https://docs.composio.dev/toolkits/google_analytics.md) · OAUTH2, S2S_OAUTH2 · 84 / 0 · `20261201_00` | — |
| 39 | Mixpanel | [Referencia](https://developer.mixpanel.com/) | [`MIXPANEL`](https://docs.composio.dev/toolkits/mixpanel.md) · BASIC · 107 / 0 · `20261104_00` | — |
| 40 | Amplitude | [Referencia](https://amplitude.com/docs/apis/developer) | [`AMPLITUDE`](https://docs.composio.dev/toolkits/amplitude.md) · API_KEY · 54 / 0 · `20261101_00` | — |
| 41 | Google Ads | [Referencia](https://developers.google.com/google-ads/api/docs/api-policy/developer-token) | [`GOOGLEADS`](https://docs.composio.dev/toolkits/googleads.md) · OAUTH2 · 78 / 0 · `20261125_00` | — |
| 42 | Meta Ads | [Referencia](https://developers.facebook.com/docs/business-management-apis/system-users/overview/) | [`METAADS`](https://docs.composio.dev/toolkits/metaads.md) · OAUTH2, API_KEY · 102 / 0 · `20261129_00` | — |
| 43 | Perplexity AI | [Referencia](https://docs.perplexity.ai/) | [`PERPLEXITYAI`](https://docs.composio.dev/toolkits/perplexityai.md) · API_KEY · 28 / 0 · `20261202_00` | — |
| 44 | Exa | [Referencia](https://docs.exa.ai/) | [`EXA`](https://docs.composio.dev/toolkits/exa.md) · API_KEY, BEARER_TOKEN · 65 / 0 · `20261120_00` | — |
| 45 | Tavily | [Referencia](https://docs.tavily.com/) | [`TAVILY`](https://docs.composio.dev/toolkits/tavily.md) · API_KEY · 5 / 0 · `20261103_00` | — |
| 46 | Firecrawl | [Referencia](https://docs.firecrawl.dev/) | [`FIRECRAWL`](https://docs.composio.dev/toolkits/firecrawl.md) · API_KEY · 246 / 0 · `20261119_00` | — |
| 47 | ElevenLabs | [Referencia](https://elevenlabs.io/docs/api-reference/service-accounts/create) | [`ELEVENLABS`](https://docs.composio.dev/toolkits/elevenlabs.md) · API_KEY · 396 / 0 · `20261124_00` | — |
| 48 | OpenAI | [Referencia](https://platform.openai.com/docs/) | [`OPENAI`](https://docs.composio.dev/toolkits/openai.md) · API_KEY · 128 / 0 · `20261111_00` | Módulo `08-chatgpt`; no acredita administración de organizaciones OpenAI. |
| 49 | Custom MCP | [Especificación](https://modelcontextprotocol.io/specification/) | Una sesión Composio y el MCP del proveedor son interfaces distintas | Dependencias indirectas MCP en lockfile; cliente gobernado pendiente de evidenciar. |

## Operaciones de ejemplo publicadas por Composio

Los slugs de esta tabla permiten abrir directamente el esquema de una operación candidata en la ficha enlazada arriba. Los ejemplos se seleccionaron por los verbos publicados en la ficha. Antes de admitir una capacidad, revisar sus efectos y permisos reales. Un nombre de consulta por sí solo resulta insuficiente para clasificar el efecto.

| ID y proveedor | Consulta o recuperación | Operación funcional o de cambio |
|---|---|---|
| 01 GitHub | Get GitHub Actions cache retention limit for an organization · `GITHUB_ACTIONS_GET_ACTIONS_CACHE_RETENTION_LIMIT_FOR_ORG` | Add a self-hosted runner to a group for an organization · `GITHUB_ACTIONS_ADD_SELF_HOSTED_RUNNER_TO_GROUP_FOR_ORG` |
| 02 GitLab | Get Commit Diff · `GITLAB_GET_COMMIT_DIFF` | Add Group Member · `GITLAB_ADD_GROUP_MEMBER` |
| 03 Linear | Get a comment · `LINEAR_GET_COMMENT` | Create attachment · `LINEAR_CREATE_ATTACHMENT` |
| 04 Sentry | Get activation of alert rule for organization · `SENTRY_GET_ACTIVATION_OF_ALERT_RULE_FOR_ORGANIZATION` | Add a symbol source to a project · `SENTRY_ADD_A_SYMBOL_SOURCE_TO_A_PROJECT` |
| 05 Supabase | Get a third-party integration · `SUPABASE_ALPHA_GET_THIRD_PARTY_INTEGRATION` | Create project api key · `SUPABASE_ALPHA_CREATE_API_KEY` |
| 06 Vercel | Get Active Attack Status · `VERCEL_GET_ACTIVE_ATTACK_STATUS` | Create System Bypass Rule · `VERCEL_ADD_BYPASS_IP` |
| 07 PostHog | Get Action References · `POSTHOG_GET_ACTION_REFERENCES` | Add dashboard collaborators with access level · `POSTHOG_ADD_DASHBOARD_COLLABORATORS_WITH_ACCESS_LEVEL` |
| 08 Gmail | Get Gmail attachment · `GMAIL_GET_ATTACHMENT` | Create email draft · `GMAIL_CREATE_EMAIL_DRAFT` |
| 09 Google Calendar | Get ACL Rule · `GOOGLECALENDAR_ACL_GET` | Create ACL Rule · `GOOGLECALENDAR_ACL_INSERT` |
| 10 Slack | Search for channels in Enterprise organization · `SLACK_ADMIN_CONVERSATIONS_SEARCH` | Add call participants · `SLACK_ADD_CALL_PARTICIPANTS` |
| 11 Outlook | Get specific calendar · `OUTLOOK_GET_CALENDAR` | Add event attachment · `OUTLOOK_ADD_EVENT_ATTACHMENT` |
| 12 Discord | Get Application Command Permissions · `DISCORD_GET_APPLICATION_COMMAND_PERMISSIONS` | Update User Application Role Connection · `DISCORD_UPDATE_USER_APPLICATION_ROLE_CONNECTION` |
| 13 Microsoft Teams | Get all chats · `MICROSOFT_TEAMS_CHATS_GET_ALL_CHATS` | Add chat member · `MICROSOFT_TEAMS_ADD_CHAT_MEMBER` |
| 14 Zoom | Get a meeting · `ZOOM_GET_A_MEETING` | Add a meeting registrant · `ZOOM_ADD_A_MEETING_REGISTRANT` |
| 15 Notion | Get about user · `NOTION_GET_ABOUT_USER` | Add multiple content blocks (bulk, user-friendly) · `NOTION_ADD_MULTIPLE_PAGE_CONTENT` |
| 16 Google Docs | Get Drive File Metadata · `GOOGLEDOCS_GET_DOCS_DRIVE_FILE_METADATA` | Create and Populate Table in Google Doc · `GOOGLEDOCS_CREATE_AND_POPULATE_TABLE` |
| 17 Google Sheets | Get conditional format rules · `GOOGLESHEETS_GET_CONDITIONAL_FORMAT_RULES` | Add Sheet to Existing Spreadsheet · `GOOGLESHEETS_ADD_SHEET` |
| 18 Airtable | Get Attachment Info · `AIRTABLE_GET_ATTACHMENT_INFO` | Create base · `AIRTABLE_CREATE_BASE` |
| 19 Asana | Get Access Requests · `ASANA_GET_ACCESS_REQUESTS` | Add a custom field to a goal · `ASANA_ADD_CUSTOM_FIELD_SETTING_FOR_GOAL` |
| 20 ClickUp | Get authorized teams workspaces · `CLICKUP_AUTHORIZATION_GET_WORK_SPACE_LIST` | Add dependency · `CLICKUP_ADD_DEPENDENCY` |
| 21 Google Drive | Get about · `GOOGLEDRIVE_GET_ABOUT` | Create Comment · `GOOGLEDRIVE_CREATE_COMMENT` |
| 22 Dropbox | Search files and folders · `DROPBOX_FILES_SEARCH` | Add file member · `DROPBOX_ADD_FILE_MEMBER` |
| 23 OneDrive | Get document comments · `ONE_DRIVE_GET_DOCUMENT_COMMENTS` | Add Workbook Worksheet · `ONE_DRIVE_ADD_WORKBOOK_WORKSHEET` |
| 24 Box | Get AI Agent by ID · `BOX_GET_AI_AGENT` | Add domain to list of allowed collaboration domains · `BOX_ADD_ALLOWED_COLLABORATION_DOMAIN` |
| 25 SharePoint | Get All SharePoint Folders · `SHARE_POINT_GET_ALL_FOLDERS` | Add Attachment to List Item · `SHARE_POINT_ADD_ATTACHMENT_TO_LIST_ITEM` |
| 26 Canva | Get designs designid comments threadid · `CANVA_GET_DESIGNS_DESIGNID_COMMENTS_THREADID` | Create Asset Upload Job · `CANVA_CREATE_ASSET_UPLOAD_JOB` |
| 27 HubSpot | Get the variation of an A/B marketing email · `HUBSPOT_GET_AB_EMAIL_VARIATION` | Add asset association · `HUBSPOT_ADD_ASSET_ASSOCIATION` |
| 28 Salesforce | Get account · `SALESFORCE_GET_ACCOUNT` | Create Salesforce Account · `SALESFORCE_ACCOUNT_CREATION_WITH_CONTENT_TYPE_OPTION` |
| 29 Attio | Get Attribute Details · `ATTIO_GET_ATTRIBUTE` | Create Attribute · `ATTIO_CREATE_ATTRIBUTE` |
| 30 Pipedrive | Get all ActivityFields · `PIPEDRIVE_CTIVITYIELDS_GET_ALL_ACTIVITYFIELDS` | Add new activity type · `PIPEDRIVE_ADD_ACTIVITY_TYPE` |
| 31 Zendesk | Get Zendesk About Me · `ZENDESK_GET_ABOUT_ME` | Create Access Rule · `ZENDESK_CREATE_ACCESS_RULE` |
| 32 Intercom | Get a contact · `INTERCOM_GET_A_CONTACT` | Add subscription to a contact · `INTERCOM_ADD_SUBSCRIPTION_TO_A_CONTACT` |
| 33 Stripe | Retrieve Account · `STRIPE_GET_ACCOUNT` | Add lines to invoice · `STRIPE_ADD_INVOICE_LINES` |
| 34 Square | Get Booking · `SQUARE_GET_BOOKING` | Add Group to Customer · `SQUARE_ADD_GROUP_TO_CUSTOMER` |
| 35 QuickBooks | Get Attachable · `QUICKBOOKS_GET_ATTACHABLE` | Create Account · `QUICKBOOKS_CREATE_ACCOUNT` |
| 36 Brex | Get Account Statements · `BREX_GET_ACCOUNT_STATEMENTS` | Add Webhook Group Members · `BREX_ADD_WEBHOOK_GROUP_MEMBERS` |
| 37 Gumroad | Get Product · `GUMROAD_GET_PRODUCT` | Create Product · `GUMROAD_CREATE_PRODUCT` |
| 38 Google Analytics | Get Account · `GOOGLE_ANALYTICS_GET_ACCOUNT` | Create Audience · `GOOGLE_ANALYTICS_CREATE_AUDIENCE` |
| 39 Mixpanel | Get Aggregated Event Property Values · `MIXPANEL_AGGREGATED_EVENT_PROPERTY_VALUES` | Add Service Accounts To Projects · `MIXPANEL_ADD_SERVICE_ACCOUNTS_TO_PROJECTS` |
| 40 Amplitude | Search Amplitude User · `AMPLITUDE_FIND_USER` | Create Chart Annotation in Amplitude · `AMPLITUDE_CREATE_ANNOTATION` |
| 41 Google Ads | Get Campaign By Id · `GOOGLEADS_GET_CAMPAIGN_BY_ID` | Add or remove to customer list · `GOOGLEADS_ADD_OR_REMOVE_TO_CUSTOMER_LIST` |
| 42 Meta Ads | Get Ad Accounts · `METAADS_GET_AD_ACCOUNTS` | Create Ad · `METAADS_CREATE_AD` |
| 43 Perplexity AI | Get Agent Response · `PERPLEXITYAI_GET_AGENT_RESPONSE` | Create Async Chat Completion · `PERPLEXITYAI_CREATE_ASYNC_CHAT_COMPLETION` |
| 44 Exa | Get Agent Run · `EXA_GET_AGENT_RUN` | Generate an answer · `EXA_ANSWER` |
| 45 Tavily | Get Tavily usage · `TAVILY_GET_USAGE` | — |
| 46 Firecrawl | Get batch scrape status · `FIRECRAWL_BATCH_SCRAPE_GET` | Create interact session · `FIRECRAWL_CREATE_INTERACT_SESSION` |
| 47 ElevenLabs | Get similar library voices · `ELEVENLABS_CREATE_SIMILAR_VOICES` | Add a pronunciation dictionary from file · `ELEVENLABS_ADD_A_PRONUNCIATION_DICTIONARY` |
| 48 OpenAI | Get ChatKit thread · `OPENAI_GET_CHATKIT_THREAD` | Add Upload Part · `OPENAI_ADD_UPLOAD_PART` |

## Alcance administrativo de una presencia web

Estas dependencias complementan los 48 IDs. Cada operación futura debe reconciliarse con la configuración del proveedor y su identificador remoto.

| Infraestructura | Operaciones documentadas y frontera | Referencia |
|---|---|---|
| GitHub | Instalaciones de GitHub App permiten autorizar repositorios y permisos por categoría. Contents, pull requests, Actions y administración usan permisos diferenciados. El catálogo Composio describe scopes OAuth más amplios y autorización adicional de la organización. | [Permisos de GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app) · [Toolkit](https://docs.composio.dev/toolkits/github.md) |
| Vercel | La REST API distingue proyectos, despliegues y dominios; la cuenta/equipo de contexto importa. Añadir dominio al proyecto, validarlo y publicar apuntando a producción requieren evidencias separadas. | [REST API](https://vercel.com/docs/rest-api) |
| Supabase | Management API gestiona organización y proyectos y expone configuración y operaciones de infraestructura. Separar la identidad de ese plano de la identidad que lee/escribe datos de una aplicación mediante PostgREST, RLS o PostgreSQL. | [Management API](https://supabase.com/docs/reference/api/introduction) |
| Google Workspace | Directory API expone usuarios, grupos y miembros, roles, unidades y dominios en recursos separados. Los grants operativos de Gmail, Calendar y Drive aplican sus propios ámbitos y políticas. | [Directory API](https://developers.google.com/workspace/admin/directory/reference/rest) |
| Search Console | Search Analytics, Sitemaps, Sites y URL Inspection tienen operaciones diferenciadas. La inspección informa estado de indexación; la verificación de titularidad y el alta de DNS requieren permisos y evidencias aparte. | [Search Console API](https://developers.google.com/webmaster-tools/v1/api_reference_index) |
| Google Business Profile | Las referencias distribuyen cuenta, información empresarial, rendimiento y notificaciones. El cliente `stubs/gmb.ts` solo aporta listado de perfiles/ubicaciones/reseñas y creación de post. La disponibilidad de cada operación exige acceso al producto y a la ubicación. | [Business Profile APIs](https://developers.google.com/my-business/reference/rest) |
| Fly.io | Machines API gestiona el ciclo de vida de máquinas y volúmenes con autorización propia. Persistir región, app y resultado remoto. | [Machines API](https://fly.io/docs/machines/api/) |
| Doppler | La referencia documenta proyectos, entornos, configuraciones, secretos y tokens. La proyección operativa conserva referencia, versión y auditoría; los valores quedan bajo custodia del proveedor. | [API](https://docs.doppler.com/reference/api) |

## Composio y MCP como puertos gobernados

- Composio Platform separa proyecto, configuración de autenticación, cuenta conectada y sesión. Vincular el usuario delegado de Composio con un principal local y resolver la cuenta conectada desde el grant vigente. Restringir cada sesión a herramientas, cuentas y scopes admitidos. Tratar el toolkit y su versión como dependencias revisables. [Sessions](https://docs.composio.dev/docs/sessions.md) · [Authentication](https://docs.composio.dev/docs/authentication.md) · [Tool access](https://docs.composio.dev/docs/sessions/tool-access.md)
- Proxy Execute permite usar la credencial gestionada para peticiones autenticadas a endpoints adicionales. Cada método, ruta, esquema y efecto debe estar declarado por capacidad y ligado al grant, incluyendo cuenta y recurso. Una URL o token proporcionado por el modelo carece de autoridad. Soporte de tool, soporte de endpoint nativo y scopes son comprobaciones independientes. [Proxy Execute](https://docs.composio.dev/docs/extending-sessions/proxy-execute.md)
- Para MCP, registrar origen, versión de protocolo y tipo de transporte. Descubrir con `tools/list` y verificar esquema y revisión al publicar una capacidad. Ejecutar mediante `tools/call` con las comprobaciones del Kernel y el Runtime. Tratar anotaciones y resultados como datos remotos. El resultado transportado por MCP requiere interpretación según el contrato de proveedor para reconocer confirmación. [MCP](https://modelcontextprotocol.io/specification/) · [Composio Sessions via MCP](https://docs.composio.dev/docs/sessions-via-mcp.md)
- Probar primero cuentas de las empresas propias con un grant explícito y evidencia de titularidad por recurso. Repetir con tenants cliente, cuentas delegadas, scopes separados, revocación y auditoría cruzada. Los ámbitos A–J del manual siguen pendientes de certificación por cuenta, interfaz y operación. Registrar en el patchset una operación concreta con método o tool slug, schema, auth, recurso, plan, efecto, límites y referencia verificable.
