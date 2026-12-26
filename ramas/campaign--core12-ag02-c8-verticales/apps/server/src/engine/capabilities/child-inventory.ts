/** Known C8 verticals; this is not an installation or grant. Only the common
 * installer map can resolve a pin. Blocked entries must remain unsupported. */
export const childCapabilityInventory = [
  {packageName:"@agntia/motion",status:"installer",capability:"motion.behavior.compile"},
  {packageName:"@agntia/webstudio-capabilities",status:"installer",capability:"webstudio.artifact.inspect"},
  {packageName:"@agntia/google-drive-read",status:"installer",capability:"search_drive_files"},
  {packageName:"@agntia-ventas/sales",status:"installer",capability:"sales.quote.calculate"},
  {packageName:"@agntia/ciberseguridad",status:"blocked",reason:"CYBER_TRUSTED_HOST_PORTS_REQUIRED"},
  {packageName:"agntia-clientes",status:"blocked",reason:"CLIENTES_ARTIFACT_AND_HOST_REQUIRED"},
  {packageName:"@agntia/domain",status:"blocked",reason:"BRANDING_ARTIFACT_AND_HOST_REQUIRED"},
  {packageName:"@agntia/video",status:"blocked",reason:"VIDEO_ARTIFACT_AND_HOST_REQUIRED"},
  {packageName:"@agntia/sdk",status:"blocked",reason:"MARKETING_TRUSTED_HOST_PORTS_REQUIRED"},
  {packageName:"agntia-redes",status:"blocked",reason:"REDES_TRUSTED_HOST_PORTS_REQUIRED"},
] as const;
