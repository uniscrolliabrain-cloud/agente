# El regalo: un hijo del fundador en la aplicación

No hay otra aplicación. El hijo es una persona más del equipo humano (`member`) y habla con los profesionales de siempre.

1. **Ajustes › Regalo para mi hijo** (solo el fundador): nombre, correo y «Crear enlace». Crea su cuenta, lo añade a los profesionales activos del fundador con la activación aprobada de siempre y copia las voces elegidas.
2. **El enlace** vale 30 días para los dos. Él elige su contraseña y puede volver a elegirla durante las primeras 48 horas; el fundador entra con la suya. La pantalla no enseña ninguna sesión abierta. Un enlace nuevo anula el anterior.
3. **Al entrar**: tres segundos de animación, una conversación nueva y la videollamada. Si falta la cara, sigue con la voz y sin avisos. `GIFT_WORDS` es la primera frase; con ella LAIA empieza a hablar. Si no hay micrófono, sigue por escrito al colgar.
4. **La misión** son tareas de la Agenda del fundador cuya categoría es el nombre del hijo: una por profesional, o varias. Se leen en cada turno y se apagan marcándolas como hechas.
5. Cuando llega el fundador por el enlace, esa conversación (`gift-arrivals`) le trata como a su hijo. En las demás sigue siendo él.

Código: `apps/server/src/gift.ts`, `apps/web/src/gift/`. Prueba: `tests/regalo.test.ts`. El nombre y el correo están en la base de datos, nunca en el repositorio.
