# El Estudio

Doce herramientas para crear dentro de Agntia Code. Se abre con el botón **+** y **Estudio**. Las usa la persona con botones y Agntia Code con los mismos mandos.

Cómo se usa cada una, qué falta y el inventario están en el repositorio `Agntia-gaming`, carpeta `estudio-creativo`.

## Dónde está

- **Pantalla:** `apps/web/src/workspaces/code-v1/estudio/`
- **Motor:** `apps/server/src/code/estudio/`, dentro del puente de Agntia Code
- **Lo común:** `packages/domain/src/estudio/`. Pinta igual en el móvil y en el archivo que sale
- **Lo que pide llave:** `apps/server/src/estudio-app.ts`. El motor no tiene ninguna

## Encenderlo

Sin estas variables el Estudio no aparece en el menú.

| Variable | Dónde va | Para qué |
|---|---|---|
| `ESTUDIO_ENABLED=1` | Puente de Agntia Code | Enciende el Estudio |
| `ESTUDIO_NAVEGADOR_URL` | Puente | Dirección interna del navegador aislado |
| `ESTUDIO_NAVEGADOR_TOKEN` | Puente y navegador | La llave entre los dos. Al menos 32 letras |
| `ESTUDIO_IA=1` | App | Dibujos y vídeos con IA por OpenRouter. Cuesta dinero: sin ella salen «En preparación» |

1. Construir la imagen del puente con `apps/computer/Dockerfile.code-service`. Ya trae FFmpeg y el pintor.
2. Arrancar `apps/worker` en su contenedor, sin claves y sin puertos hacia fuera.
3. Poner las variables y reiniciar el puente.

Para apagarlo, quita `ESTUDIO_ENABLED`. Los proyectos se quedan guardados.

## Dibujar y filmar con IA

La lista de modelos y sus precios está en `packages/domain/src/estudio/ia.ts`. El primero, el más barato, sale puesto.

- **Imagen:** Flux 3 Klein, Muse Image 2, Nano Banana 3 y GPT Image 2.6. En Imagen y en cada plano del Guion.
- **Vídeo:** Grok Imagine y Muse Video 2. En Motion.
- El precio se ve antes de pedirlo. Tope de 5 dólares al día.
- El chat solo puede pedir el dibujo más barato y clips de Grok de hasta 6 segundos.

## Reglas que no se saltan

- Solo entra el dueño.
- Un trabajo pesado a la vez. Cada uno apunta su tiempo y su memoria.
- El navegador solo abre webs públicas. Direcciones internas, nunca.
- Un archivo que se está usando no se borra.
- Lo que no funciona se ve como «En preparación».
