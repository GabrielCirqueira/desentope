// A lista dos raros, quanto valem e como aparecem.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';

export interface Raro {
  /** O mesmo nome do modelo: é o que fica no arquivo salvo. */
  id: NomeDoModelo;
  area: IdDoMaterial;
}

const naArea = <const Id extends NomeDoModelo>(area: IdDoMaterial, ids: readonly Id[]) =>
  ids.map((id) => ({ id, area }));

// A ordem é a dos nichos da prateleira. Ver a tabela em docs/funcionalidades/raros-e-conquistas.md.
export const RAROS = [
  ...naArea('leaves', ['clover', 'nest', 'kite']),
  ...naArea('bags', ['wallet', 'umbrella', 'flip-flop']),
  ...naArea('bottles', ['message-bottle', 'glasses', 'old-phone']),
  ...naArea('mud', ['watch', 'old-coin', 'rubber-duck']),
  ...naArea('wood', ['guitar', 'paddle', 'beach-chair']),
  ...naArea('tires', ['helmet', 'skateboard', 'soccer-ball']),
  ...naArea('metal', ['trophy', 'golden-bicycle', 'safe']),
  ...naArea('concrete', ['garden-gnome', 'statue', 'fossil']),
];

export type IdDoRaro = (typeof RAROS)[number]['id'];

export const RARO = {
  porArea: 3,
  /** Parte do que a camada inteira rende. */
  parteDoValor: 0.01,
} as const;

export const DESENHO_DO_RARO = {
  /** Maior lado do raro na pilha: um pouco exagerado, para ser visto. */
  sizeMeters: 0.75,
  /** Quanto o raro flutua acima do chão do esconderijo. */
  acimaTerrenoEmMetros: 1.05,
  crescimentoEmSegundos: 0.35,
  vooEmSegundos: 0.6,
  rodopioEmRadianosPorSegundo: 1.6,
  balancoEmMetros: 0.07,
  brilhoEmMetros: 1.25,
  /** Quanto de luz o disco soma: acima disto o desenho do raro some no clarão. */
  forcaDoBrilho: 0.4,
  corDoBrilho: 0xffd45c,
  faisca: {
    cor: 0xffd45c,
    forma: [0.7, 0.7, 0.7],
    escalaDaGravidade: 0.5,
    cambalhotaEmRadianosPorSegundo: 8,
  },
  faiscas: 24,
} as const;

/** A pista de um raro escondido: som e um brilho rápido, a poucos metros. */
export const DICA_DO_RARO = {
  metros: 4,
  intervaloEmSegundos: 3.5,
  claraoEmSegundos: 0.6,
  /** Longe, na borda, o som sai a esta parte do volume. */
  volumeLonge: 0.4,
  forcaDoLado: 0.8,
  inclinacao: 1.35,
  claraoEmMetros: 0.45,
} as const;
