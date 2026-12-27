// Opções do jogador: limites e padrões.

import { ESTILOS_DE_LUZ } from '#configuracao/ambiente/estilos-de-luz';
import { NIVEIS_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
export interface OpcaoDoNumero {
  tipo: 'number';
  minimo: number;
  maximo: number;
  passo: number;
  default: number;
}

export interface OpcaoDaTroca {
  tipo: 'switch';
  default: boolean;
  /** Os dois botões: o nome do texto do primeiro e do segundo. */
  rotulos: readonly [string, string];
  /** O valor do primeiro botão. */
  primeiro: boolean;
}

const deslizante = (minimo: number, maximo: number, valor: number, passo = 1): OpcaoDoNumero => ({
  tipo: 'number',
  minimo,
  maximo,
  passo,
  default: valor,
});
const alternar = (
  valor: boolean,
  rotulos: readonly [string, string] = ['options.yes', 'options.no'],
  primeiro = true,
): OpcaoDaTroca => ({ tipo: 'switch', default: valor, rotulos, primeiro });

export interface OpcaoDaEscolha {
  tipo: 'choice';
  opcoes: readonly string[];
  default: string;
}

const escolha = (opcoes: readonly string[], valor: string): OpcaoDaEscolha => ({
  tipo: 'choice',
  opcoes,
  default: valor,
});

export const OPCOES = {
  fovDegrees: deslizante(60, 100, 75),
  // 'auto' escolhe pelo nome da placa de vídeo. Troca com o jogo aberto.
  quality: escolha(['auto', ...NIVEIS_DA_QUALIDADE], 'auto'),
  // Troca com o jogo aberto, nos três níveis.
  lighting: escolha(ESTILOS_DE_LUZ, 'realistic'),
  // O navegador só entra em tela cheia quando a pessoa pede.
  fullscreen: alternar(false, ['options.fullscreen.on', 'options.fullscreen.off']),
  frameLimit: escolha(['30', '60', '120', 'none'], 'none'),
  /** O número de quadros por segundo, no canto de baixo à direita. */
  showFrames: alternar(false),
  showHints: alternar(true),
  // O cartão do alto à esquerda: completo, só a principal ou nada.
  missionCard: escolha(['full', 'main', 'off'], 'full'),
  dogCompanion: alternar(true),
  // Mirou num alvo que pede outra ferramenta que você já tem: o jogo a pega para você.
  autoTool: alternar(false),
  // Pisca do placar, feixe do ralo e clarões pela metade.
  reduceGlow: alternar(false),
  masterVolume: deslizante(0, 100, 80, 5),
  musicVolume: deslizante(0, 100, 50, 5),
  effectsVolume: deslizante(0, 100, 80, 5),
  ambienceVolume: deslizante(0, 100, 60, 5),
  sensitivity: deslizante(1, 10, 5),
  invertY: alternar(false),
  // Correr sem segurar Shift; segurar passa a andar.
  alwaysRun: alternar(false),
  // Vender sozinho ao chegar perto da caçamba.
  // Um clique liga a limpeza, outro desliga: para não cansar a mão.
  toggleClean: alternar(false, ['options.toggleClean.hold', 'options.toggleClean.click'], false),
  shakePercent: deslizante(0, 100, 50, 10),
  // Só o que aparece jogando: contador, dinheiro, ferramentas, avisos. Os menus não mudam.
  uiScalePercent: deslizante(50, 140, 100, 10),
} as const;

export type ChaveDaOpcao = keyof typeof OPCOES;

type ValorDe<S> = S extends OpcaoDoNumero ? number : S extends OpcaoDaTroca ? boolean : string;

export type Opcoes = { [K in ChaveDaOpcao]: ValorDe<(typeof OPCOES)[K]> };

export const ABAS_DA_OPCAO = [
  { id: 'audio', chaves: ['masterVolume', 'effectsVolume', 'ambienceVolume', 'musicVolume'] },
  {
    id: 'video',
    chaves: [
      'quality',
      'lighting',
      'fullscreen',
      'frameLimit',
      'showFrames',
      'fovDegrees',
      'uiScalePercent',
    ],
  },
  { id: 'game', chaves: ['showHints', 'missionCard', 'autoTool', 'alwaysRun', 'dogCompanion'] },
  { id: 'controls', chaves: ['sensitivity', 'invertY'] },
  { id: 'accessibility', chaves: ['toggleClean', 'shakePercent', 'reduceGlow'] },
] as const satisfies readonly { id: string; chaves: readonly ChaveDaOpcao[] }[];

/** Acima disto a mochila não cabe ao lado da barra de ferramentas e sobe. */
export const GRANDE_DO_UI_EM_PORCENTAGEM = 130;

/** Com "reduzir brilhos", quanto sobra de cada brilho. */
export const BRILHO_REDUZIDO = 0.5;
