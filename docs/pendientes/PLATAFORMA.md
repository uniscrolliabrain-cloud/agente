# Una plataforma, dos tipos de instalación

Lo que quiere el fundador y cómo se podría hacer. Recogido el 26-12-2026. **No es una orden de programar:** lo encargado (las dos instalaciones, la marca y la app) está en la [campaña de cierre](campana/README.md). El estado se miró en la antesala, `a33b6f0e9`.

## 1. Lo que quiere el fundador

1. **Un solo código.** Se desarrolla una vez y se actualizan la web, la aplicación del móvil y todas las instalaciones.
2. **Multitenant híbrido con el mismo código.** *Compartida*: una instalación con muchas empresas. *Autónoma*: una instalación para una sola empresa.
3. **Instalación compartida de 10 a 50 € al mes.** Mucha gente sin empresa real, con un simulador: juegan a crear su empresa, con misiones y escenas tipo Duolingo y algo de Roblox, sin lanzarla.
4. **Cuando lanzan de verdad, por ejemplo de 300 a 500 € al mes.** Automatización y un bot con teléfono que atiende y agenda. Sobre los 500 €, el cliente pasa a su instalación autónoma con su marca.
5. **Marca por empresa.** La misma aplicación, funcionando igual, con la interfaz de esa empresa.
6. **Varias empresas suyas** para comprobar que todo funciona.
7. **En pausa:** voz, teléfono y vídeo se quedan como están, sin apagar ni revertir.

## 2. Decidido

| Pregunta | Respuesta del fundador |
|---|---|
| ¿Qué va primero, compartida o autónoma? | Las dos a la vez, en tamaño mínimo |
| ¿Qué aplicación de móvil? | Instalada en su móvil, que se actualice automáticamente y que se pueda publicar en la tienda |
| ¿Hay un plan entre 50 y 300 €? | Da igual por ahora |

**Consecuencia:** la [auditoría del multitenant](../legacy/docs/observabilidad/auditorias/2026-12-24-multitenant-por-instalacion.md) proponía quitar el prefijo de empresa y el código de varias empresas. Con el modelo híbrido **eso no se hace**: todo dato lleva siempre su empresa, y la autónoma es una compartida con una sola. Lo demás de la auditoría sigue sirviendo: base, usuario y copia propios por instalación autónoma.

## 3. Cómo está hoy

| Pieza | Estado | Dónde |
|---|---|---|
| Varias empresas y cambiar de una a otra | Hecho | `apps/server/src/db-tenant.ts`, `POST /api/auth/switch-tenant` |
| Segunda barrera en la base (RLS) | Escrita y sin certificar. Con `MULTI_TENANT_SHARED=true`, Cognition V2 no arranca para las empresas completas y se ignora para los profesionales | `apps/server/src/db-rls.ts`, `apps/server/src/app.ts` |
| Publicar en varias instalaciones | La base está: cada servidor mira su rama cada minuto, instala lo nuevo y vuelve atrás si falla. Ya se usa con dos, antesala y producción | `infra/servidor/publicar.sh` |
| Tope de gasto en IA por empresa | Hecho y se comprueba antes de contestar. De fábrica es de 50 € y 1.000.000 de tokens **al día**: demasiado para un plan de 10 € al mes | `apps/server/src/engine/guardrails/service.ts` |
| Dar de alta un cliente | Hay una orden de consola | `scripts/provision-client.ts` |
| Mudar una empresa a otra instalación | No existe. Además de `records` hay que llevar las tablas `cognition_v2_*`, `transversal_*` y los archivos | [Anexo técnico, sección 3](../legacy/docs/observabilidad/auditorias/2026-12-24-multitenant-anexo-tecnico.md) |
| Marca por empresa | No existe. Unas 4.900 veces se usa ya una variable de color, y quedan unos 2.700 colores escritos a mano. «Agntia» aparece en 41 archivos de la web, aunque no siempre a la vista | `apps/web/src`, `apps/web/index.html` |
| Aplicación instalable | No existe en la antesala. La rama `android` lleva la web copiada dentro, así que no se actualizaría con la web | `apps/android` en esa rama |
| Cobrar los planes | No existe. Se reciben avisos de Stripe, pero no hay planes ni altas de pago | `apps/server/src/billing-routes.ts` |
| Simulador | No existe el modo prueba. Hay piezas para el juego: los ejercicios de Mi Empresa y los mundos de Gaming | `apps/web/src/workspaces/company-v2`, `apps/web/src/workspaces/world-studio-v1` |

## 4. Propuesta: el mínimo de las dos, por pasos

Propuesto por Claude, sin decidir. Cada paso se puede probar desde el móvil antes de empezar el siguiente.

| Paso | Qué se hace | Hecho cuando |
|---|---|---|
| 0. Cerrar la base | Propuestas unidas y una copia de la base recuperada de verdad | Aparecen los datos en una base aparte |
| 1. Las dos instalaciones | *Compartida*: la de hoy, con dos o tres empresas del fundador. *Autónoma*: otra dirección, con base y archivos propios y una sola empresa suya | Un mismo cambio llega a las dos y ninguna empresa ve a otra |
| 2. Marca mínima | Una ficha por empresa: nombre, logo, icono, dos colores y pantalla de entrada. Los colores a mano se pasan a variables pantalla a pantalla | Las dos instalaciones se ven distintas y funcionan igual |
| 3. Aplicación en el móvil | Web instalable (PWA) | Está en el móvil del fundador y un cambio publicado aparece sin reinstalar |
| 4. Mudanza | Sacar una empresa de la compartida y meterla en la autónoma, primero en copia | Chats, fichas, archivos y recuerdos cuadran en destino, y el origen no se borra hasta comprobarlo |
| 5. Simulador | Empresa en modo prueba y **un solo capítulo** de misiones escrito de antemano | Alguien de fuera lo termina sin ayuda y no ha salido ningún correo, llamada ni cobro |
| 6. Abrir al público | RLS certificada con V2 dentro, topes por plan, alta y cobro | Un desconocido se da de alta, paga y no puede ver ni gastar lo de otro |
| 7. Lanzar de verdad | Paso de simulada a real | Se borra lo inventado, queda lo suyo y se encienden las conexiones |

**RLS va en el paso 6 y no antes.** Con empresas del fundador basta la separación por programa que ya existe. Antes de meter datos de desconocidos es obligatoria.

## 5. Reglas para no tener que rehacerlo

1. Las diferencias entre clientes son configuración: empresa, marca, plan y funciones encendidas. Nunca una rama ni una copia del código.
2. La orden de «modo prueba» se aplica en el servidor, en el punto por donde salen correos, llamadas, publicaciones y cobros. No basta con esconder botones.
3. Todo lo inventado nace marcado como inventado. Si no, al lanzar no se sabrá qué borrar.
4. Se publica por orden: antesala, empresas del fundador, clientes.
5. El plan lo comprueba el servidor. Cambiar de plan no cambia el código.
6. El teléfono se cobra aparte, por minutos.

## 6. Aplicación de móvil

- **Ahora, web instalable.** Se añade a la pantalla de inicio y se actualiza con la web.
- **Después, en Google Play** con una aplicación que abre esa misma web. Se actualiza igual; solo se vuelve a subir por cambios propios del móvil. La App Store de Apple es más exigente con este tipo de aplicación: mirarlo cuando toque.
- **Marca e icono.** El icono y el nombre los decide la dirección. Una autónoma puede tener los suyos. En la compartida, la aplicación se instala como Agntia y la marca de cada empresa se ve dentro, salvo que tenga su propia dirección.
- **Antes de cobrar desde la tienda,** mirar sus normas de pagos: pueden exigir su sistema y una comisión.

## 7. Por decidir

- [x] Qué empresa va a la autónoma: una de prueba. Agntia se queda en la compartida.
- [ ] Si ve sus empresas desde una sesión. Propuesta: las de la compartida, con el selector que ya existe; las autónomas, cada una en su dirección.
- [ ] Cuánto puede gastar en IA cada plan.
- [ ] Desde qué edad se puede usar el juego.
- [ ] De qué trata el primer capítulo del simulador.
