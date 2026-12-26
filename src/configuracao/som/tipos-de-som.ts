// Os jeitos de cadastrar um som: um arquivo, vários sorteados ou contínuo.

export interface Som {
  arquivos: readonly string[];
  volume: number;
  /** Com os canais lotados, o menor cede o lugar: prêmio, venda, puxada, ambiente. */
  prioridade: 0 | 1 | 2 | 3;
  /** Sons da praça passam pelo volume "Ambiente". */
  canal?: 'ambience';
  /** Quanto o tom varia a cada toque (largura total). Sem isto, `AUDIO` vale; 0 não varia (fala, fanfarra). */
  espalhamentoDaInclinacao?: number;
}

/** Sons novos variam o tom em até 4%. */
const ESPALHAMENTO = 0.08;

export const PREMIO = 3;

export const VENDA = 2;

export const PUXADA = 1;

export const AMBIENTE = 0;

const sfx = (caminho: string) => `audio/sfx/${caminho}.wav`;

export const ogg = (caminho: string) => `audio/sfx/${caminho}.ogg`;

/** `nome_1.ogg`, `nome_2.ogg`… (os sons da cidade). */
export const fresco = (
  caminho: string,
  quantidade: number,
  volume: number,
  prioridade: Som['prioridade'],
): Som => ({
  arquivos: Array.from({ length: quantidade }, (_, i) => ogg(`${caminho}_${i + 1}`)),
  volume,
  prioridade,
  espalhamentoDaInclinacao: ESPALHAMENTO,
});

/** Um arquivo só, sem variar o tom: fanfarras, falas e avisos. */
export const simples = (caminho: string, volume: number, prioridade: Som['prioridade']): Som => ({
  arquivos: [ogg(caminho)],
  volume,
  prioridade,
  espalhamentoDaInclinacao: 0,
});

export const um = (caminho: string, volume: number, prioridade: Som['prioridade']): Som => ({
  arquivos: [sfx(caminho)],
  volume,
  prioridade,
});

/** Um contínuo novo, já emendado no próprio arquivo. */
export const laco = (caminho: string, volume: number): Som => ({
  arquivos: [ogg(caminho)],
  volume,
  prioridade: AMBIENTE,
});

/** `nome_1.wav`, `nome_2.wav`… */
export const numerado = (caminho: string, quantidade: number) =>
  Array.from({ length: quantidade }, (_, i) => sfx(`${caminho}_${i + 1}`));

export const muitos = (
  caminho: string,
  quantidade: number,
  volume: number,
  prioridade: Som['prioridade'],
): Som => ({
  arquivos: numerado(caminho, quantidade),
  volume,
  prioridade,
});

export const ciclo = (caminho: string, volume: number): Som => ({
  arquivos: [sfx(caminho)],
  volume,
  prioridade: AMBIENTE,
});

/** Contínuos e toques do ambiente (`public/audio/ambient/LEIA.md`). */
export const natureza = (nome: string, volume: number): Som => ({
  arquivos: [`audio/ambient/loops/${nome}_loop.ogg`],
  volume,
  prioridade: AMBIENTE,
  canal: 'ambience',
});

/** Os contínuos de cada região de fora (`public/audio/ambient/loops/feira.ogg`). */
export const regiao = (nome: string, volume: number): Som => ({
  arquivos: [`audio/ambient/loops/${nome}.ogg`],
  volume,
  prioridade: AMBIENTE,
  canal: 'ambience',
});

export const vida = (nome: string, quantidade: number): Som => ({
  arquivos: Array.from({ length: quantidade }, (_, i) => `audio/ambient/life/${nome}_${i + 1}.wav`),
  volume: 1,
  prioridade: AMBIENTE,
  canal: 'ambience',
});
