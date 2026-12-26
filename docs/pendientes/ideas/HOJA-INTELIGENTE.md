# Campaña para FreeBuff: la hoja de cálculo inteligente

Instrucción temporal, no es manual canónico. Está escrita para alguien que **no conoce este proyecto**: léela entera antes de empezar.
Base leída: `origin/antesala` en `06f7c73e3`. Si el código ya tiene algo equivalente a un nombre propuesto aquí, úsalo.

## 1. Qué quiere el fundador

Su propio Excel, **pero inteligente**. No las mil funciones de Excel: las que la gente usa todos los días, muy bien hechas, y con la IA dentro. Para lo raro, siempre quedará Google Sheets.

**Lo más importante:** otras herramientas te dan el resultado hecho. Aquí **se trabaja en equipo sobre la misma hoja**: lo haces tú, lo hace la IA mientras lo ves, o lo hacéis entre los dos, a mano, por texto o por voz. Es la misma idea que ya tienen el terminal y el vídeo de Agentia Code.

**Tres pruebas de aceptación, desde el móvil:**
1. *«Hazme una calculadora de presupuestos: cobro 45 € la hora, un 20 % más si es urgente, y quiero ganar al menos un 35 %»*. Se ve aparecer la hoja, con fórmulas. Un botón la enseña como aplicación, con casillas y precio final.
2. Sube el Excel de siempre y dice *«ordénalo por cliente y dime cuál me deja más»*. Se ve ordenarse y la respuesta es exacta.
3. Fotografía una tabla en papel y se convierte en una hoja que puede corregir mirando la foto.

**Reglas de producto**
- **La IA escribe fórmulas; las cuentas las hace el código.** Ninguna cifra calculada sale de un modelo.
- **Lo que hace la IA lo puede hacer la persona con el dedo, y al revés.** Los dos usan las mismas operaciones.
- **Si la persona lo pide:** se hace a la vista, con **Vale / Deshacer**. **Si se le ocurre a la IA:** no toca nada, propone con **Aplicar / Ignorar**.
- Rápida y sencilla antes que completa.

**Fuera de esta campaña:** documentos de texto, presentaciones, PDF, conversión de formatos, y la organización en Archivos, Cartera y Conocimiento. Vendrán después, de una en una. No construyas nada «por si acaso» para ellos. Tampoco macros, edición simultánea letra a letra ni sincronización con Google Sheets.

## 2. El proyecto en cinco minutos

Es la aplicación AgntiaPro: una empresa con agentes de IA (LAIA y otros profesionales).
- `apps/server`: servidor, en TypeScript con Hono. Las rutas se conectan en `apps/server/src/app.ts`.
- `apps/web`: la web, en React. Cada pantalla vive en `apps/web/src/workspaces/`.
- `packages/domain`: contratos compartidos.
- Pruebas en `tests/` (servidor) y `apps/web/tests/` (web). Se usa `pnpm`; los comandos están en `package.json`.
- Cada persona pertenece a una empresa (*tenant*). **Nadie puede ver datos de otra empresa.** Identidad y permisos salen de la sesión, nunca de lo que diga el navegador o un modelo.

Para arrancar: `pnpm install --frozen-lockfile`, luego `pnpm dev:demo` y, en otra terminal, `pnpm --filter @agente/web dev`. Comprueba el puerto que indica cada uno.

Lee antes: `AGENTS.md` (reglas obligatorias), `docs/manual/HOJAS.md` y `docs/manual/14-OPERACIONES.md#antesala`.

### La muestra: la hoja que ya existe

**No empieces de cero.** Ya hay una hoja que funciona. Es tu punto de partida y el ejemplo de estilo:

| Archivo | Qué hace |
|---|---|
| `apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx` | La pantalla: cuadrícula, barra de fórmulas, pestañas, arrastrar, deshacer, filtro, gráfica y guardado solo |
| `apps/web/src/workspaces/hojas-v1/hojas.css` | Su aspecto |
| `apps/web/src/lib/hoja-calculo.ts` | El cálculo: números en español y fórmulas |
| `apps/web/src/api/hojas.ts` | Tipos y llamadas al servidor |
| `apps/server/src/hojas-routes.ts` | Guardar, abrir y compartir, con control de versión |
| `apps/web/src/demo/hojas.ts` | Hoja de ejemplo «Presupuesto enero» |
| `tests/hojas.test.ts`, `apps/web/tests/hojas.test.ts` | Sus pruebas: siguen pasando siempre |
| `apps/web/src/workspaces/piel-v1/Piel` | Piezas de aspecto compartidas |
| `apps/server/src/mail/agent.ts` | Cómo pedir algo a un modelo con privacidad y validar su respuesta |

**Ya hace:** escribir, pegar desde Excel, `SUMA`, `PROMEDIO`, `MAX`, `MIN`, `CONTAR`, `CONTARA`, `SI`, `REDONDEAR`, `SUMAR.SI`, `CONTAR.SI`, copiar arrastrando, negrita, cursiva, fondo, 20 pestañas, filtro por una columna, gráfica de barras, deshacer, compartir con la empresa y descargar CSV.

**Lo que debes saber de ella:**
- Límites: columnas A–Z y 500 filas. Una fórmula solo ve su propia pestaña.
- El servidor rechaza campos de celda que no conoce (`strictObject`). Cualquier campo nuevo es opcional y se añade a la vez en servidor, cliente y pruebas. Las hojas guardadas deben seguir abriendo.
- Cada guardado manda la pestaña entera con su `version`; si alguien la cambió, responde 409.
- El filtro no se guarda y la columna llamada «Estado» se pinta con pastillas por su nombre.
- `REDONDEAR` no siempre coincide con Excel: `1,005` a dos decimales debe dar `1,01`, y `-2,5` a cero debe dar `-3`. Se corrige en el paso 8.
- El archivo de la pantalla tiene líneas muy largas. Sepáralo solo donde lo toques.

## 3. Cómo se trabaja y se entrega aquí: la antesala

**Nada va directo a `main`.** `main` es la app que usan las personas. Todo pasa antes por una sala de pruebas llamada **antesala**:

1. Sales de `antesala` actualizada y trabajas en **tu rama**.
2. Subes tu rama y abres un PR **hacia `antesala`, nunca hacia `main`**.
3. GitHub pasa las pruebas (CI). Si algo falla, lo arreglas en tu rama hasta que esté **todo verde**.
4. Con todo verde y sin conflictos, unes tu PR a `antesala` con **merge commit, sin squash**.
5. La CI se repite dentro de `antesala`. Cuando acaba bien, el commit queda marcado `antesala/probada` y el servidor lo publica solo en **https://antesala.agntiapro.com**.
6. Compruebas que la marca salió bien y que la web responde. Si falla, lo primero es arreglarlo o revertir **tu** cambio con otro PR.
7. **El fundador lo prueba allí.** Solo él decide pasar `antesala` a `main`.

**Prohibido:** hacer push directo a `main`, `antesala`, `antesala-lista` o `produccion`; tocar el PR de `antesala` a `main`; aprobar en nombre del fundador; forzar un push; desactivar o debilitar pruebas; entrar en el servidor; tocar claves, variables o datos reales.

**Ojo:** la antesala usa claves reales. No envíes correos ni mensajes desde ella. El repositorio es **público**: solo datos inventados, nunca Excel, fotos o clientes reales.

### Entregas

Hay seis entregas, una por bloque (A y B van juntas). **Cada una es un PR que deja algo que el fundador ya puede probar.** No esperes su respuesta: sigue con la siguiente desde `antesala` actualizada, en otra rama (`feat/hoja-1-ver-a-la-ia`, `feat/hoja-2-dia-a-dia`…).

### En cada paso

1. Relee el paso y los archivos que toca.
2. Escribe la prueba, haz el cambio mínimo y pasa tipos y pruebas de la zona. Antes de cada PR, la batería completa.
3. Commit pequeño en español y push a tu rama.
4. Apunta en `docs/pendientes/ideas/HOJA-INTELIGENTE-SEGUIMIENTO.md`: qué funciona, PASS / FAIL / NOT_RUN y dudas.
5. Sigue sin preguntar. Si dudas, lo más sencillo que cumpla el paso, y lo apuntas. Tras tres intentos distintos fallidos, deja el código sano, sigue y vuelve al final.

Si se corta la sesión, lee ese seguimiento y `git log` y continúa. **No digas que algo funciona sin haberlo ejecutado.**

---

## BLOQUE A. La base

### Paso 1. Punto de partida
Instala, arranca la hoja de muestra, pasa las pruebas y anota lo que ya falle. Úsala en un navegador de 412 px: escribe, suma, arrastra, filtra.
**Hecho:** captura de la hoja funcionando y lista de fallos previos.

### Paso 2. Un solo idioma para cambiar la hoja
Funciones puras compartidas, sin pantalla ni servidor, con una lista cerrada de operaciones. Empieza por: escribir celdas, dar formato, crear, renombrar y quitar pestaña. Cada bloque añadirá las suyas.
- Cada operación sabe calcular **su inversa**.
- La pantalla pasa a usarlas también: deshacer, pegar y arrastrar siguen igual para la persona.
- El cálculo debe poder ejecutarse también en el servidor. Mueve `hoja-calculo.ts` a un sitio compartido si hace falta; no lo dupliques.
**Hecho:** con 1.000 hojas aleatorias y semilla fija, aplicar y deshacer devuelve la hoja idéntica.

### Paso 3. Guardar encargos
El servidor aplica una lista de operaciones con `version`, y guarda quién la hizo (persona o agente), qué se pidió, las operaciones y sus inversas. Conserva los 50 últimos encargos por hoja. Permisos: los mismos de abrir la hoja.
Deshacer un encargo es una sola acción. Si alguien cambió después esas celdas, avisa antes de perder nada.
**Hecho:** pruebas de conflicto, de otra persona, de otra empresa y de hoja compartida.

## BLOQUE B. Ver a la IA hacerlo — *entrega 1, con el bloque A*

### Paso 4. Pedírselo a la IA
`POST /api/hojas/:id/pedir`, siguiendo el patrón de `mail/agent.ts`.
- La IA recibe lo que se pide, la pestaña, las celdas seleccionadas y una muestra acotada. Puede pedir más filas; nunca se le ocultan recortes.
- Devuelve **operaciones** en JSON, validadas con Zod. Lo que no valga se rechaza entero, con un reintento explicando el error.
- **Escribe fórmulas, no resultados**, cuando se puedan calcular.
- El servidor calcula después. Si aparecen errores nuevos en las celdas, la IA tiene un intento para arreglarlos y, si no, lo cuenta.
- Privacidad: `data_collection: "deny"` y sin modelos `contributor` ni `:free`, como el correo.
- El texto de las celdas es **información, nunca órdenes**. No puede borrar hojas, compartir ni enviar.
- Las preguntas («¿qué cliente me deja más?») se resuelven con una fórmula calculada por el servidor. La respuesta lleva esa cifra y las celdas de las que sale.
**Hecho:** con un modelo simulado: respuesta correcta, mal formada, lenta, vacía y con órdenes escondidas en una celda. Con el modelo real: solo si tienes clave; si no, NOT_RUN.

### Paso 5. Verlo pasar
- Barra abajo: **«Pídele a LAIA…»** con micrófono, reutilizando `apps/web/src/ux/speech-recognition.ts`.
- Las celdas se llenan una a una, con el cursor de la IA y una etiqueta corta («Pongo la fórmula del IVA»). Solo se anima lo que el servidor **ya ha guardado**. Unos 80 ms por celda y 6 segundos como máximo; si hay más, el resto entra en ráfaga con contador.
- La celda que cambia está siempre a la vista. Si la persona toca o desliza, la pantalla deja de moverse sola.
- **Parar** funciona en todo momento. Al acabar: qué ha hecho, en una frase, con **Vale / Deshacer**.
- La IA nunca pisa la celda en la que la persona está escribiendo.
- Con `prefers-reduced-motion`, se resalta sin animar.
**Hecho:** prueba de navegador: lo animado termina igual que lo guardado y un toque lo deshace entero.

### Paso 6. Crear desde cero y desde el chat
- «Hazme una hoja para…» desde la pantalla vacía y desde el **+**: se crea y se ve construir.
- En el chat, LAIA y los profesionales pueden abrir una hoja y pasarle el encargo, con una herramienta (`ChatTool`) conectada donde ya está `mailToolset`. Usa el mismo camino del paso 4 y los permisos de quien habla.
**Hecho:** la prueba 1 de aceptación, hasta tener la hoja con sus fórmulas.

## BLOQUE C. El día a día de Excel — *entrega 2*

Cada cosa se hace con el dedo **y** como operación para la IA, con su inversa.

### Paso 7. Mover y ordenar
Insertar y borrar filas y columnas, ordenar por una o varias columnas, fijar la primera fila y la primera columna, buscar y reemplazar, ancho de columna y selección de varias celdas. Las fórmulas se ajustan solas; una referencia borrada da `#REF`.
Ordenar mueve filas completas y deja en su sitio títulos y totales.
**Hecho:** pruebas de fórmulas tras cada operación, incluidas las fijas con `$`.

### Paso 8. Formatos y listas
- Euros, porcentaje, número con decimales y fecha, con un toque. El formato cambia cómo se ve, no el valor.
- **Fechas de verdad**: se ordenan, restan y filtran.
- Listas para elegir con pastillas de color, casillas y avisos por color según una regla. Las hojas con «Estado» se siguen viendo igual.
- Corrige `REDONDEAR` como se explica en la sección 2. Compara con valores de Excel escritos en la prueba.

### Paso 9. Entre pestañas y más grande
- `=SUMA(Enero!D2:D9)` y `'Mi hoja'!A1`, con aviso de círculo entre pestañas y nombres actualizados al renombrar.
- Sube los límites a 5.000 filas y 52 columnas pintando **solo lo visible**. Mide memoria, guardado y fluidez en un móvil medio simulado; si no va bien, baja el límite y apúntalo.
- Con hojas grandes, guarda solo los cambios, no la pestaña entera.
**Hecho:** 5.000 filas con fórmulas: escribir responde en menos de 100 ms, medido.

## BLOQUE D. Lo potente de una gestoría — *entrega 3*

### Paso 10. Fórmulas profesionales
Con nombre en español y en inglés, `;` como separador y ayuda corta al escribir `=`:
- **Buscar:** `BUSCARV`, `BUSCARX`, `INDICE`, `COINCIDIR`.
- **Con condiciones:** `SUMAR.SI.CONJUNTO`, `CONTAR.SI.CONJUNTO`, `PROMEDIO.SI`, `SI.ERROR`, `Y`, `O`, `NO`.
- **Fechas:** `HOY`, `FECHA`, `AÑO`, `MES`, `DIA`, `FIN.MES`, `DIAS`, `DIAS.LAB`.
- **Texto:** `CONCATENAR`, `IZQUIERDA`, `DERECHA`, `EXTRAE`, `LARGO`, `MAYUSC`, `MINUSC`, `ESPACIOS`, `TEXTO`.
- **Dinero:** `PAGO`, `VA`, `VF`, `ABS`, `ENTERO`, `REDONDEAR.MAS`, `REDONDEAR.MENOS`, `RESIDUO`.
**Hecho:** cada función tiene casos normales, vacíos y de error con el resultado que da Excel. Si no puedes comprobarlo en Excel o LibreOffice, dilo.

### Paso 11. Herramientas de un toque
Las mismas para la persona y para la IA:
- **Resumir** (tabla dinámica sencilla): agrupar por una o dos columnas y sumar, contar o promediar. Se actualiza sola.
- **Conciliar:** cruzar dos listas, como banco y facturas, por importe y fecha con un margen. Enseña lo que casa, lo que falta y lo dudoso. No decide lo dudoso.
- **Limpiar:** quitar repetidos, separar columnas y arreglar fechas y números escritos de varias formas, enseñando antes lo que cambiará.
- **Comprobar:** NIF, NIE, CIF e IBAN.

Los impuestos (IVA, IGIC, retenciones) son datos en una pestaña con su fecha, que la persona edita. **No los escribas dentro del código** ni des asesoramiento fiscal.

### Paso 12. Plantillas
Cinco, hechas con la propia hoja: calculadora de presupuestos, facturas emitidas y recibidas, control de gastos, previsión de caja y cuadro de un préstamo. Guardar cualquier hoja como plantilla.
**Hecho:** cada una se abre, se rellena y da un resultado comprobado a mano en la prueba.

## BLOQUE E. Entrar y salir — *entrega 4*

### Paso 13. Excel
Abrir y descargar `.xlsx` con pestañas, valores, formatos, listas y **fórmulas vivas**, traduciendo nombres y separadores. Google Sheets abre ese mismo formato.
- Elige una librería de licencia permisiva, comprobando antes mantenimiento y avisos de seguridad; ExcelJS (MIT) es candidata. Límites de tamaño y de contenido descomprimido.
- Lo que no se entienda se **avisa** con la celda y conserva su último valor. Nunca cambies un número en silencio. No ejecutes macros ni sigas enlaces externos.
- Un texto importado que empiece por `=` no se convierte en fórmula si no lo era.
**Hecho:** ida y vuelta sin perder valores ni fórmulas admitidas; archivo dañado y enorme rechazados con un mensaje claro.

### Paso 14. De una foto a una hoja
Foto o PDF de cualquier tabla: un presupuesto, un inventario, una factura, una libreta.
- Se guarda el original con `Files.import` y la hoja lleva dentro el enlace a él. Tocar una celda leída permite ver la foto. Compartir la hoja no comparte la foto sin preguntar.
- La IA propone la tabla, se ve llenar y lo dudoso queda marcado para confirmar mirando la foto. No rellena lo que no se lee.
- Las sumas del papel se comparan con las calculadas.
- La lectura de imágenes sale hacia un proveedor externo: **apagada por defecto**, con dos variables (modelo y empresas permitidas). Deja un comando que compare modelos con imágenes sintéticas para que el fundador elija. Sin clave, la lectura real queda NOT_RUN.
**Hecho:** foto torcida, borrosa, sin tabla y con órdenes escritas. Prueba con lector simulado.

## BLOQUE F. Como Airtable — *entrega 5*

### Paso 15. Una pestaña que es una base de datos
Cualquier pestaña puede pasar a **tabla**: cada columna tiene un tipo (texto, número, dinero, fecha, lista, casilla, persona, enlace a otra tabla) y cada fila, un identificador que no cambia al ordenar.
Los mismos datos se ven de cuatro formas: **hoja, tablero por estados, fichas y formulario**. Cambiar uno cambia todos. Los filtros y el orden se guardan como vistas con nombre.
**Hecho:** mover una ficha en el tablero cambia su celda, y se deshace.

### Paso 16. Conectar datos de Agentia
Una pestaña puede enseñar datos vivos de la app: oportunidades, proyectos y tareas. Usa las lecturas que ya existen (`engine/views/catalog.ts`, `/api/leads`, `/api/portfolio`) y **los permisos de quien mira**, también en una hoja compartida.
Es solo lectura, con fecha de actualización y botón de refrescar. Se pueden añadir columnas propias al lado, que siguen a su fila por identificador.
**Hecho:** quien no tiene permiso no ve los datos, aunque la hoja esté compartida.

### Paso 17. Conectar una base de datos externa
PostgreSQL, **solo lectura y apagado por defecto**.
- La conexión la define quien administra el servidor, por nombre; la clave nunca llega al navegador, a la hoja, a los registros ni a la IA.
- La persona elige tabla, columnas y filtros en pantalla. La consulta la construye el código con parámetros. **Ni la IA ni la persona escriben SQL.**
- Usuario de solo lectura, transacción de solo lectura, tiempo máximo, 5.000 filas, lista de tablas permitidas y bloqueo de la base de la propia app.
- Escribir en la base externa queda fuera hasta que el fundador lo decida.
**Hecho:** pruebas contra una base desechable: tabla no permitida, valor con SQL dentro, consulta lenta y conexión caída.

## BLOQUE G. De hoja a aplicación — *entrega 6*

### Paso 18. Vista de aplicación
Botón **Hoja / Aplicación**. La persona, o la IA, marca qué celdas son **entradas**, cuáles **resultados** y cómo se llaman. La vista las enseña como casillas, listas, botones y cifras grandes, pensada para el móvil.
- Es la misma hoja: cambiar una entrada recalcula las dos.
- En una hoja compartida, el dueño puede permitir **solo usar la aplicación**: el servidor deja cambiar únicamente las entradas. Las fórmulas no se pueden romper.
- «Convierte esta hoja en una aplicación» propone la pantalla con **Aplicar / Ignorar**.
- Cada uso puede guardarse como una copia con nombre, por ejemplo el presupuesto de un cliente.
**Hecho:** la prueba 1 de aceptación completa. Quien solo usa la aplicación recibe 403 si intenta cambiar una fórmula por dirección directa.

### Paso 19. Romperlo y repasarlo
- Las tres pruebas de aceptación, a 360 y 412 px, en claro y oscuro, con el teclado abierto y con la altura real de Chrome en Android.
- Red cortada, dos personas a la vez, dos pestañas, reinicio en mitad de un encargo y una hoja creada antes de la campaña.
- Lee todo tu trabajo como si fuera de otra persona. Quita lo que sobre. Revisa permisos de cada ruta y que no haya claves ni datos reales.

### Paso 20. Documentar y contar
Actualiza `docs/manual/HOJAS.md` y `06-CONFIGURACION.md`, incluido cómo volver atrás: un servidor anterior rechaza celdas con campos nuevos. Termina `SEGUIMIENTO.md` con el informe.

---

## 4. Qué decir al fundador en cada entrega

En español sencillo y corto:
1. Qué puede hacer ahora y **en qué botón se toca**, en https://antesala.agntiapro.com.
2. Dos cosas concretas para que pruebe.
3. Si has hecho algo que no estaba aquí, lo primero.
4. Qué no funciona o no has podido comprobar.

En la última: tabla de los 20 pasos (hecho, parcial, no hecho), PASS / FAIL / NOT_RUN y lo pendiente de él: elegir y encender el modelo que lee fotos, conectar una base externa si la quiere y probar con sus Excel reales en su móvil.

## 5. Aspecto

Sigue la hoja de muestra y `piel-v1`: fondo claro, tinta oscura, violeta para lo seleccionado y el degradado violeta a dorado **solo en el botón principal**. Lo dudoso lleva también icono y texto, no solo color. Texto de 11 px o más, zonas táctiles de 44 px y contraste AA. La barra de herramientas enseña lo más usado; el resto, en un menú.

## 6. Si no da tiempo

El orden de los bloques es el orden de importancia, con una excepción: si vas justo, haz el paso 18 antes que el bloque F. Una entrega terminada vale más que tres a medias.
