export type Screen =
  | 'title'
  | 'menu'
  | 'playing'
  | 'paused'
  | 'options'
  | 'confirm'
  | 'shop'
  | 'map'
  | 'collection'
  | 'achievements'
  | 'credits'
  | 'help'
  | 'result';

/** Para onde cada tela pode ir. O que não está aqui é proibido. */
export const TRANSITIONS: Readonly<Record<Screen, readonly Screen[]>> = {
  title: ['menu', 'playing'],
  menu: ['playing', 'options', 'confirm', 'achievements', 'credits', 'help'],
  playing: ['paused', 'shop', 'collection', 'map', 'result'],
  paused: ['playing', 'options', 'menu', 'achievements', 'help'],
  options: ['menu', 'paused'],
  confirm: ['menu', 'playing', 'result'],
  shop: ['playing'],
  map: ['playing', 'achievements'],
  achievements: ['menu', 'paused'],
  collection: ['playing'],
  credits: ['menu'],
  help: ['menu', 'paused'],
  result: ['playing', 'menu', 'confirm'],
};

/** As telas abertas por cima de outra, que voltam para ela. */
const OVERLAYS: readonly Screen[] = ['options', 'confirm', 'achievements', 'credits', 'help'];

/** Telas de onde o Esc volta um passo; `previous` é a tela de onde se veio. */
function backTarget(current: Screen, previous: Screen): Screen | null {
  if (current === 'paused' || current === 'shop' || current === 'collection' || current === 'map')
    return 'playing';
  return OVERLAYS.includes(current) ? previous : null;
}

export function createScreens(onChange: (screen: Screen, from: Screen) => void) {
  let current: Screen = 'title';
  // De onde as opções e a confirmação foram abertas.
  let opener: Screen = 'menu';

  const go = (next: Screen): boolean => {
    if (!TRANSITIONS[current].includes(next)) return false;
    const from = current;
    if (OVERLAYS.includes(next)) opener = from;
    current = next;
    onChange(next, from);
    return true;
  };

  return {
    current: () => current,
    /** A praça está de fundo do menu, e não da partida. */
    overMenu: () =>
      current === 'title' ||
      current === 'menu' ||
      (OVERLAYS.includes(current) && opener === 'menu'),
    go,
    back(): boolean {
      const target = backTarget(current, opener);
      return target !== null && go(target);
    },
  };
}

export type Screens = ReturnType<typeof createScreens>;
