# A22 · Limpieza de código muerto confirmado

> Capa del plano: — · Depende de: A01, A10 · Rama: `plano/a22-limpieza-muertos` · Informe: `docs/plano/informes/A22.md`

## Antes de empezar (obligatorio)

1. Lee entero [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Borrar solo lo muerto de verdad, con confirmación del founder.

## Qué leer en el código (existe, no lo reescribas)

- `docs/plano/01-CONTEXTO-TRANSVERSAL.md` §3 (lista protegida)
- `docs/inventario/*.md` (listas de 'sin uso')
- `/tmp` índice de imports: regenerar con un script propio

## Patchsets (uno por commit, test rojo → verde)

- PS1: lista candidata en docs/plano/informes/A22-candidatos.md: fichero, por qué está muerto (sin import estático ni dinámico, sin ruta, script ni flag), si hay versión más nueva.
- PS2: el founder marca qué se borra.
- PS3: borrar solo lo marcado, un commit por grupo, suite verde.

## Aceptación

- Nada de la lista protegida borrado.
- Founder confirmó cada borrado.

## Prohibido en este aspecto

- Borrar sin la marca del founder.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A22.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. No hagas merge a `main` ni despliegues.
