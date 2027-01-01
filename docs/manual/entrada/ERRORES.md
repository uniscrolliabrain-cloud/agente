# Cuando algo falla

Lee el mensaje antes de volver a probar: suele decir qué falta.

| Código | Qué pasa | Qué haces |
|---|---|---|
| 401 | La clave no vale, se ha quitado, o esa ruta no es para claves | Para. Di a la persona que revise la clave en Ajustes. No pruebes otras rutas |
| 403 | No tienes permiso | No busques otro camino. Di qué querías hacer y quién puede |
| 404 | No existe, o no puedes verlo | Busca otra vez por nombre. No inventes el identificador |
| 409 | Alguien lo cambió mientras tanto, o ya existe | Vuelve a leerlo y decide con lo nuevo |
| 410 | Ha caducado | Pide uno nuevo |
| 422 | Falta un dato o está mal | Corrige lo que dice el mensaje. Si no lo sabes, pregunta |
| 429 | Demasiadas llamadas seguidas | Espera lo que diga `Retry-After` |
| 500, 502, 503 | Falla el servidor o algo de fuera | Si solo mirabas, prueba una vez más. Si cambiabas algo, mira antes cómo quedó |
| `outcome_unknown` | No se sabe si salió | **No lo repitas.** Comprueba si pasó y cuéntaselo a la persona |

## Dos reglas

- **Un no del kernel es una respuesta, no un fallo.** No lo rodees con otra herramienta ni partiendo el trabajo en trozos.
- **Dos fallos iguales, para.** Cuenta qué intentabas, qué salió y qué propones.
