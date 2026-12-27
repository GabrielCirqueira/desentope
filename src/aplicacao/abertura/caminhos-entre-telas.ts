// As telas do jogo e para onde cada uma pode ir.
export type Tela =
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
  | 'missions'
  | 'result'
  | 'plazaResult';

/** Para onde cada tela pode ir. O que não está aqui é proibido. */
export const PASSAGENS: Readonly<Record<Tela, readonly Tela[]>> = {
  title: ['menu', 'playing'],
  menu: ['playing', 'options', 'confirm', 'achievements', 'credits', 'help'],
  playing: ['paused', 'shop', 'collection', 'map', 'missions', 'result', 'plazaResult'],
  paused: ['playing', 'options', 'menu', 'achievements', 'help', 'missions'],
  options: ['menu', 'paused'],
  confirm: ['menu', 'playing', 'result'],
  shop: ['playing'],
  map: ['playing', 'achievements'],
  achievements: ['menu', 'paused'],
  collection: ['playing'],
  credits: ['menu'],
  help: ['menu', 'paused'],
  missions: ['playing', 'paused'],
  result: ['playing', 'menu', 'confirm'],
  plazaResult: ['playing'],
};

/** As telas abertas por cima de outra, que voltam para ela. */
const CAMADAS: readonly Tela[] = [
  'options',
  'confirm',
  'achievements',
  'credits',
  'help',
  'missions',
];

const VOLTAM_AO_JOGO: readonly Tela[] = ['paused', 'shop', 'collection', 'map', 'plazaResult'];

/** Telas de onde o Esc volta um passo; `previous` é a tela de onde se veio. */
function alvoDoFundo(atual: Tela, anterior: Tela): Tela | null {
  if (VOLTAM_AO_JOGO.includes(atual)) return 'playing';
  return CAMADAS.includes(atual) ? anterior : null;
}

export function criarTelas(aoMudar: (tela: Tela, from: Tela) => void) {
  let atual: Tela = 'title';
  // De onde as opções e a confirmação foram abertas.
  let abertura: Tela = 'menu';

  const ir = (proximo: Tela): boolean => {
    if (!PASSAGENS[atual].includes(proximo)) return false;
    const from = atual;
    if (CAMADAS.includes(proximo)) abertura = from;
    atual = proximo;
    aoMudar(proximo, from);
    return true;
  };

  return {
    atual: () => atual,
    /** A praça está de fundo do menu, e não da partida. */
    sobreMenu: () =>
      atual === 'title' || atual === 'menu' || (CAMADAS.includes(atual) && abertura === 'menu'),
    ir,
    fundo(): boolean {
      const alvo = alvoDoFundo(atual, abertura);
      return alvo !== null && ir(alvo);
    },
  };
}

export type Telas = ReturnType<typeof criarTelas>;
