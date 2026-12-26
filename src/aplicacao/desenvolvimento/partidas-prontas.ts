// Só em desenvolvimento: F8 lista as quatro partidas prontas, jogadas pelo robô
// (`scripts/robo/partidas-prontas.ts`). Elas moram numa gaveta à parte: a partida da pessoa não muda.

import { createElement } from '#interface/pecas/escrever-no-html';
import { createWebPlatform } from '#plataforma/navegador';
import type { Platform } from '#plataforma/plataforma';
import { t } from '#textos/textos';
import '../../interface/estilos/desenvolvimento/partidas-prontas.css';

const GAMES = {
  comeco: null,
  praca: () => import('./partidas/praca.json'),
  feira: () => import('./partidas/feira.json'),
  parque: () => import('./partidas/parque.json'),
} as const;
type ReadyGame = keyof typeof GAMES;

const NAMES = Object.keys(GAMES) as ReadyGame[];
const KEYS_KEPT = ['settings', 'quality.auto'] as const;

function go(name: ReadyGame | null): void {
  window.location.search = name ? `?partida=${name}` : '';
}

function listenPanel(): void {
  let panel: HTMLElement | null = null;
  window.addEventListener('keydown', ({ code }) => {
    if (code !== 'F8') return;
    if (panel) {
      panel.remove();
      panel = null;
      return;
    }
    document.exitPointerLock();
    panel = createElement(document.body, 'dev-games');
    createElement(panel, '', 'h2').textContent = t('dev.title');
    createElement(panel, '', 'p').textContent = t('dev.text');
    for (const name of [...NAMES, null]) {
      const button = createElement(panel, 'aba', 'button');
      button.textContent = t(name ? `dev.${name}` : 'dev.minha');
      button.addEventListener('click', () => go(name));
    }
  });
}

/** `?partida=feira` abre a partida pronta do começo dela; sem isso, null e vale a da pessoa. */
export async function openReadyGame(): Promise<Platform | null> {
  listenPanel();
  const wanted = new URLSearchParams(window.location.search).get('partida');
  const name = NAMES.find((item) => item === wanted);
  if (!name) return null;
  const own = createWebPlatform();
  const drawer = createWebPlatform(`pronta.${name}.`);
  for (const key of KEYS_KEPT) {
    const value = await own.read(key);
    if (value !== null) await drawer.write(key, value);
  }
  const save = await GAMES[name]?.();
  if (save) await drawer.write('save', JSON.stringify(save.default));
  else await drawer.remove('save');
  return drawer;
}
