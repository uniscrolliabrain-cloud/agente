# Historial y escaneos en Drive, con Damask

29 de diciembre de 2026. **Preparado, no empezado.** Esta es la rama de trabajo `damask-c8`.

Drive sigue siendo donde se guarda y se comparte. [Damask](https://github.com/vincent/damask), un gestor multimedia libre, se añade detrás, en privado, como motor para tres cosas que hoy faltan: guardar las versiones de un archivo, enseñar miniaturas y leer escaneos en imagen. Drive decide siempre quién puede qué.

- El plan, los contratos, las pruebas y el relevo están en el repositorio privado `agntia-wisdom`, rama `campana-damask-c8`, carpeta `docs/11-campana-damask-c8/`. Se empieza por `HANDOFF.md`.
- Se imita la Gestoría: un paquete C8 nativo ([gestoria-package.ts](../../apps/server/src/engine/capabilities/gestoria-package.ts)) y un servicio privado al lado.
- No se crea otro almacén, otro grafo ni otros permisos.
- Aquí no se escriben direcciones internas, claves ni datos: este repositorio es público.

| Macroturno | Estado |
|---|---|
| MT0 Comprobar la base | Por hacer |
| MT1 Leer · MT2 Escribir | Por hacer |
| MT3 Unirlo a Drive | Espera el sí del fundador |
| MT4 Escaneos · MT5 Agentes y grafo · MT6 Pantalla | Después de MT3 |
| MT7 Certificar · MT8 Encender | En el servidor, con el sí del fundador |
