// O que dá cara de feira à rua: placas das lojas, arco da entrada, barracas velhas e lâmpadas.
// As palavras das placas são parte do cenário, como as que já vêm pintadas nos modelos da praça.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

export const PLACAS_DA_FEIRA = {
  larguraEmMetros: 3.7,
  alturaEmMetros: 0.44,
  /** Contando do chão da loja e do plano da fachada: tapa o letreiro do modelo. */
  meioEmMetros: 3.02,
  frenteEmMetros: 0.19,
  larguraEmPixels: 1024,
  alturaEmPixels: 120,
  letra: 'bold 78px Georgia, serif',
  /** As lojas do mapa pegam estas placas na ordem, e a lista recomeça. */
  lojas: [
    { nome: 'Hortifrúti', fundo: '#2e7d4f', cor: '#fff4d6' },
    { nome: 'Peixaria', fundo: '#1f6f8b', cor: '#ffffff' },
    { nome: 'Pastel', fundo: '#c98f2a', cor: '#5a1f12' },
    { nome: 'Queijos', fundo: '#f3e3b3', cor: '#7a3b12' },
    { nome: 'Temperos', fundo: '#8a3424', cor: '#ffe9a8' },
    { nome: 'Grãos', fundo: '#6b4a2b', cor: '#ffe9c4' },
    { nome: 'Caldo de cana', fundo: '#7fa83a', cor: '#23390f' },
  ],
} as const;

/** O arco logo depois do portão. Só enfeite: não barra ninguém. */
export const ARCO_DA_FEIRA = {
  x: -17.6,
  z: -4,
  vaoEmMetros: 6,
  alturaEmMetros: 3.5,
  raioDoPosteEmMetros: 0.09,
  corDoPoste: 0x3d2413,
  placa: { larguraEmMetros: 6.4, alturaEmMetros: 1, fundo: '#8f2b22', cor: '#ffe9b8' },
  nome: 'Rua da Feira',
} as const;

const NOMES: readonly NomeDoModelo[] = ['stall-pastel', 'stall-fruit', 'stall-fish'];

/** Entre os 8 lugares vazios. Tortas e sujas; endireitam quando a área mais perto fica limpa. */
export const BARRACAS_VELHAS = [-7.1, -0.9].flatMap((z, fileira) =>
  [-10.68, 0.02, 10.7].map((x, coluna) => ({
    modelo: NOMES[(coluna + fileira) % NOMES.length] ?? 'stall-fruit',
    x,
    z,
    giro: fileira === 0 ? 0 : Math.PI,
    area: fileira * 3 + coluna,
    /** Para que lado ela caiu. */
    lado: (coluna + fileira) % 2 === 0 ? 1 : -1,
  })),
);

export const TORTA = {
  tomboEmRadianos: 0.17,
  inclinacaoEmRadianos: 0.1,
  afundadaEmMetros: 0.12,
  endireitarEmSegundos: 0.9,
  /** Passa um pouco do prumo e volta. */
  passaDoPrumo: 0.25,
} as const;

/** As lâmpadas e a luz no chão de cada barraca montada. */
export const LAMPADAS_DA_BARRACA = {
  quantas: 5,
  acenderEmSegundos: 4,
  raioEmMetros: 0.06,
  larguraEmMetros: 2.3,
  alturaEmMetros: 2.05,
  frenteEmMetros: 0.85,
  caimentoEmMetros: 0.12,
  cor: 0xffd98a,
  claraoEmMetros: 2.2,
  corDoClarao: 0xffb45a,
  forcaDoClarao: 0.16,
} as const;
