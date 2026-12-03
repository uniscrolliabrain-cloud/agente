# Evidencia

Guardar logs sanitizados o referencias durables autorizadas, nunca secretos/datos privados. Cada entrada: ID, fase, requisito, repo/ref/SHA, entorno/Node/pnpm/PG/lockfile, comando exacto, fecha, exit code, aserción, resultado, duración observada, ruta/log/digest, limitaciones, autor. Si no ejecutado, NOT_RUN y motivo. Distinguir evidencia histórica, estática, ejecución local, integración y producción. No fabricar outputs. Cada report referencia estos IDs o evidencia externa exacta. Crear destinos específicos antes de enlazar nuevos artefactos. 
