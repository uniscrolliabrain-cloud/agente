# Navegación del launcher y organización de iconos

Base: main `be4db95e`. Cambio aislado en UI Lab; sin backend, proveedores ni modificación de las campañas del core. No despliegue ni merge a main.

Barra persistente Atrás / Inicio / Recientes dentro del área disponible, también al abrir workspaces. Atrás cierra primero organización, carpeta o vista previa; desde una app regresa a su origen o a la app enlazada anterior. Inicio permite salir sin descartar borradores de las apps conservadas en Recientes. Cerrar una aplicación la retira de Recientes. La conservación es en memoria de la demo, limitada al historial existente; no almacenamiento durable de negocio.

Un toque abre en táctil. Nombres visibles, cuatro columnas en móvil y dock sin accesos duplicados. Se eliminan las flechas de ordenación: pulsación larga y arrastre en un solo gesto, imagen que sigue al dedo, destino marcado y orden persistido en localStorage. Organización por teclado disponible sin botones de flechas; quitar del escritorio permanece separado de cerrar una app.

Se corrigen dos causas adicionales: el listener inestable perdía el primer Escape al cambiar de modalidad; el click de compatibilidad táctil podía omitirse justo después de arrastrar. Los botones del sistema consumen touchend una sola vez. Una animación de cierre pendiente no redirige después de una navegación posterior. Las apps conservadas aceptan el registro exacto de un nuevo enlace entre workspaces.

Validación local sobre build de producción con Chromium headless:

- Typecheck UI Lab: `tsc --noEmit -p apps/ui-lab/tsconfig.json`, exit 0.
- Build Vite UI Lab, exit 0.
- `UI_LAB_QA_URL=http://localhost:5180 CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node apps/ui-lab/scripts/test-launcher-navigation.mjs`, exit 0.
- 35 apps abiertas y abandonadas en cada tamaño 390/768/1440; un toque, Inicio/Recientes, borrador conservado, primer Escape, arrastre táctil real por CDP, persistencia al recargar y teclado. Sin errores JavaScript.
- Demo completa a 390/1440: barra dentro del viewport, salida y cancelación de cierre tardío.
- App enlazada previamente montada: selección del subject solicitado y regreso a la app anterior.

Logs locales: /tmp/android-launcher-{tsc,build,browser-final}.log. Capturas: /tmp/launcher-android-{390,768,1440}.png y /tmp/launcher-clone-{390,1440}.png. No prueba en hardware Android físico ni actualización de la demo pública.
