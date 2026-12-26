# CONVERGENCIA — DOGFOODING-02
Corte: 2026-12-15. Orquestación de recepción; no certificación productiva.
## Recepción y refs verificadas
|Agente|Repo|PR|HEAD|
|---|---|---|---|
|AG01|agntia-ciberseguridad|20|8877b1ae1e778d5849f190347a332eec51d97505|
|AG02|agntia-iamotion|5|aec591c8aa8d503d92365fef99947ddcc61c3cff|
|AG03|agntia-webstudio|2|266ba9dbbdd34677b1a7ce0632f001f34f3c182c|
|AG04|agntia-clientes|16|6dde936cbc538e7b7ba5f5975474bce86bfac5ff|
|AG05|agntia-branding|5|79b7284b439b3fc3fd6169d0c4d00b9bc9f65886|
|AG06|agntia-video|3|3628c04ec7939e6431c2b17df85e9b8a96ed4870|
|AG07|agente|117|4b813a456f834b59ccdc774374572905bdb14b19|
|AG08|agntia-marketing|6|3fb2e80acd8e80851a414dd2ab9bba992532503c|
|AG09|agntia-redes|4|cf698c61dac8e7ce29d9415394874ce1cac56bbb|
|AG10|agntia-ventas|5|64025ea4fc38ab1d228192d5e7d361af6baf325c|
|AG11|agente|no localizado|16ca55c73fe1265a20035446c09b2399cd83a4b2|
|AG12|agente|116|c605d37eb11d1b6d6d0c7b9163fbc1cb52dd1000|
11 FINAL localizados; AG11 último recibo MT02, HEAD posterior incorpora vendor/agntia-webstudio-capabilities-0.3.0.tgz. 11 PR consultados abiertos/no merged y mergeable=true al corte; no equivale a aprobación. AG07 CI 49612038483 success; AG12 CI 49612354224 y RLS 49612354222 success. Estados de CI hijos según FINAL, deben comprobarse por SHA antes de merge, AG05 último run pendiente según recibo. 
## Orden
1. Congelar artefactos exactos de FINAL y sus SHA256; verificar expiración, bytes, exports, dependencias y manifest C8 del padre. No reconstruir ni sustituir por versión igual.
2. AG07 y AG12: serializar PR hacia cierre (no main), verificar CI de la combinación. AG11 termina composición en su rama y entrega PR hacia cierre. No montar puertos inventados.
3. AG11: vendor/lock/pins/registro/ejecutores en lote coherente; API/worker/cognition worker paritarios. Priorizar Webstudio bytes ya recibidos; después candidatos con puertos de lectura/cálculo autorizados; efectos externos (video, apertura de caso) requieren pruebas gobernadas específicas. AG12: proyección instalada/publicada/autorizable, recibos exactos, no grants.
4. Gate conjunto: instalación, publicación, autorización, ejecución fixture y recibos, negativos tenant/actor/revocación/cancelación/idempotencia; CI completo, Cloudflare y PG17. Main únicamente tras revisión de orquestador.
## Decisión
NO GO producción. No se ha realizado merge en este corte; AG11 conserva ownership de composición central. Handoff a AG11: FINAL restantes, tarballs, montaje ProfessionalProjectionPorts y prueba createApp. Los informes individuales son fuentes de los pins, no copiar sus digests a un manifiesto de padre sin validación normalizada.
