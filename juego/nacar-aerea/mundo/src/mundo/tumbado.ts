// En un móvil, Nácar solo se juega tumbado: de pie sale un aviso encima y el juego espera. En ordenador no hace nada.
import { girar } from '../../../../../apps/web/src/workspaces/world-studio-v1/live/girar.ts';

/** Devuelve si se puede jugar ahora. `alParar` se llama al ponerlo de pie. */
export function pideTumbado(alParar: () => void): () => boolean {
  const dePie = matchMedia('(pointer: coarse) and (orientation: portrait)');
  const aviso = document.createElement('div');
  aviso.className = 'tumba';
  aviso.setAttribute('role', 'alertdialog');
  aviso.setAttribute('aria-label', 'Tumba el móvil para jugar');
  aviso.innerHTML = '<i aria-hidden="true"></i><b>Tumba el móvil para jugar</b><p>Si no gira solo, quita el bloqueo de giro.</p><button type="button">Girar la pantalla</button><a href="/">Salir</a>';
  aviso.querySelector('button')!.addEventListener('click', () => { void girar('landscape'); });
  document.body.appendChild(aviso);
  const mira = () => { aviso.hidden = !dePie.matches; if (dePie.matches) alParar(); };
  dePie.addEventListener('change', mira);
  mira();
  return () => !dePie.matches;
}
