export type Screen =
  'menu' | 'playing' | 'paused' | 'options' | 'confirm' | 'shop' | 'collection' | 'result';

/** Para onde cada tela pode ir. O que não está aqui é proibido. */
export const TRANSITIONS: Readonly<Record<Screen, readonly Screen[]>> = {
  menu: ['playing', 'options', 'confirm'],
  playing: ['paused', 'shop', 'collection', 'result'],
  paused: ['playing', 'options', 'menu'],
  options: ['menu', 'paused'],
  confirm: ['menu', 'playing', 'result'],
  shop: ['playing'],
  collection: ['playing'],
  result: ['playing', 'menu', 'confirm'],
};

/** Telas de onde o Esc volta um passo; `previous` é a tela de onde se veio. */
function backTarget(current: Screen, previous: Screen): Screen | null {
  if (current === 'paused' || current === 'shop' || current === 'collection') return 'playing';
  return current === 'options' || current === 'confirm' ? previous : null;
}

export function createScreens(onChange: (screen: Screen, from: Screen) => void) {
  let current: Screen = 'menu';
  // De onde as opções e a confirmação foram abertas.
  let opener: Screen = 'menu';

  const go = (next: Screen): boolean => {
    if (!TRANSITIONS[current].includes(next)) return false;
    const from = current;
    if (next === 'options' || next === 'confirm') opener = from;
    current = next;
    onChange(next, from);
    return true;
  };

  return {
    current: () => current,
    /** A praça está de fundo do menu, e não da partida. */
    overMenu: () =>
      current === 'menu' || ((current === 'options' || current === 'confirm') && opener === 'menu'),
    go,
    back(): boolean {
      const target = backTarget(current, opener);
      return target !== null && go(target);
    },
  };
}

export type Screens = ReturnType<typeof createScreens>;
