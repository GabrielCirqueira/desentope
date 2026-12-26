// As fotos do menu, da ajuda e das capas: tamanho, câmera e quanto está limpo.

type Vetor = readonly [number, number, number];

interface Desenho {
  from: Vetor;
  to: Vetor;
  fov: number;
}

export interface Foto {
  nome: string;
  largura: number;
  altura: number;
  desenho: Desenho;
  /** Quanto da praça já foi limpo (lixo e áreas). */
  porcentagem: number;
  /** `dirty`: todo o lodo; `clean`: nenhum; `lane`: uma faixa limpa; `as-is`: como a partida está. */
  lodo: 'dirty' | 'clean' | 'lane' | 'as-is';
  /** Só para os raros do design, que não vão para o jogo. */
  desenhoSo?: boolean;
}

/** Alto o bastante para o chão de perto, que é borrado, ficar fora do quadro. */
const MENU: Desenho = { from: [-16, 5.6, 22.5], to: [-9.5, 0.6, -6], fov: 58 };

const ALTO: Desenho = { from: [0, 34, 36], to: [0, 0, -4], fov: 52 };

const COBERTURA: Desenho = { from: [-13, 6, 23], to: [-3, 0, -3], fov: 60 };

export const AJUDA = { largura: 720, altura: 430 };

/** Maior que a maioria das telas, para nunca esticar. */
const CHEIO = { largura: 2560, altura: 1440 };

export const FOTOS: Foto[] = [
  { nome: 'menu-sujo', ...CHEIO, desenho: MENU, porcentagem: 34, lodo: 'dirty' },
  { nome: 'menu-limpo', ...CHEIO, desenho: MENU, porcentagem: 34, lodo: 'clean' },
  { nome: 'menu-pronto', ...CHEIO, desenho: MENU, porcentagem: 100, lodo: 'clean' },
  { nome: 'alto-sujo', ...CHEIO, desenho: ALTO, porcentagem: 0, lodo: 'dirty' },
  { nome: 'alto-limpo', ...CHEIO, desenho: ALTO, porcentagem: 100, lodo: 'clean' },
  { nome: 'capa-alta', ...CHEIO, desenho: COBERTURA, porcentagem: 20, lodo: 'lane' },
  {
    nome: 'capa-larga',
    largura: 1920,
    altura: 1080,
    desenho: COBERTURA,
    porcentagem: 20,
    lodo: 'lane',
    desenhoSo: true,
  },
  {
    nome: 'ajuda-1',
    ...AJUDA,
    desenho: { from: [-4.6, 3.2, 10.5], to: [-6, 0, 4], fov: 72 },
    porcentagem: 10,
    lodo: 'lane',
  },
  {
    nome: 'ajuda-2',
    ...AJUDA,
    desenho: { from: [0, 0, 0], to: [0, 0, 0], fov: 60 },
    porcentagem: 10,
    lodo: 'as-is',
  },
  {
    nome: 'ajuda-3',
    ...AJUDA,
    desenho: { from: [3.5, 2.4, 18.5], to: [0, 0.6, 13.5], fov: 62 },
    porcentagem: 60,
    lodo: 'clean',
  },
  {
    nome: 'ajuda-4',
    ...AJUDA,
    desenho: { from: [0, 0, 0], to: [0, 0, 0], fov: 60 },
    porcentagem: 80,
    lodo: 'clean',
  },
];
