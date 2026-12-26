// Os 4 momentos do clima (docs/arquitetura/luz-materiais-e-clima.md). `lugar` é o progresso pelo
// total de peças: as camadas 1 e 2 acabam em 0,05 e a 5 em 0,38.
export interface Momento {
  lugar: number;
  /** Cor do céu no alto, no meio e rente ao horizonte (que é também a cor da névoa). */
  corDoTopoDoCeu: number;
  corDoCeu: number;
  corDoHorizonte: number;
  corDoTerreno: number;
  intensidadeDoAmbiente: number;
  corDoSol: number;
  intensidadeDoSol: number;
  /** Giro do sol em volta da praça e altura dele no céu. */
  azimuteDoSolEmGraus: number;
  elevacaoDoSolEmGraus: number;
  neblinaPertoEmMetros: number;
  neblinaLongeEmMetros: number;
  corDaAgua: number;
  /** Quanto do céu as nuvens cobrem, de 0 a 1. */
  coberturaDaNuvem: number;
}

export const MOMENTOS: readonly Momento[] = [
  // Manhã azul, com nuvens: a praça começa viva, nunca cinza.
  {
    lugar: 0.03,
    corDoTopoDoCeu: 0x2f7fd6,
    corDoCeu: 0x86c3ee,
    corDoHorizonte: 0xdbe9f0,
    corDoTerreno: 0x7a705e,
    intensidadeDoAmbiente: 1.3,
    corDoSol: 0xffe6bd,
    intensidadeDoSol: 2.8,
    azimuteDoSolEmGraus: -52,
    elevacaoDoSolEmGraus: 36,
    neblinaPertoEmMetros: 38,
    neblinaLongeEmMetros: 190,
    corDaAgua: 0x3f6f6a,
    coberturaDaNuvem: 0.56,
  },
  // Nuvens abrindo.
  {
    lugar: 0.22,
    corDoTopoDoCeu: 0x3a86d6,
    corDoCeu: 0x92c8ee,
    corDoHorizonte: 0xe3ecee,
    corDoTerreno: 0x7d6a50,
    intensidadeDoAmbiente: 1.3,
    corDoSol: 0xffeccc,
    intensidadeDoSol: 2.9,
    azimuteDoSolEmGraus: -44,
    elevacaoDoSolEmGraus: 38,
    neblinaPertoEmMetros: 38,
    neblinaLongeEmMetros: 190,
    corDaAgua: 0x3c7570,
    coberturaDaNuvem: 0.46,
  },
  // Azul de fim de tarde: quente e vivo.
  {
    lugar: 0.65,
    corDoTopoDoCeu: 0x2f7fd6,
    corDoCeu: 0x8ec5f0,
    corDoHorizonte: 0xf4e3c8,
    corDoTerreno: 0x7d6a50,
    intensidadeDoAmbiente: 1.3,
    corDoSol: 0xffe2b0,
    intensidadeDoSol: 3,
    azimuteDoSolEmGraus: -30,
    elevacaoDoSolEmGraus: 32,
    neblinaPertoEmMetros: 45,
    neblinaLongeEmMetros: 200,
    corDaAgua: 0x35706a,
    coberturaDaNuvem: 0.4,
  },
  // Pôr do sol dourado, no final.
  {
    lugar: 1,
    corDoTopoDoCeu: 0x4a6fb0,
    corDoCeu: 0xf0b585,
    corDoHorizonte: 0xf6b477,
    corDoTerreno: 0x8a6440,
    intensidadeDoAmbiente: 1.2,
    corDoSol: 0xffc468,
    intensidadeDoSol: 3.1,
    azimuteDoSolEmGraus: -14,
    elevacaoDoSolEmGraus: 20,
    neblinaPertoEmMetros: 45,
    neblinaLongeEmMetros: 200,
    corDaAgua: 0x4a7a78,
    coberturaDaNuvem: 0.5,
  },
];

export const CLIMA = {
  atualizacaoEmSegundos: 0.25,
  /** A sombra só é refeita quando o sol anda mais que isto. */
  anguloDaSombraEmGraus: 0.5,
  distanciaDoSolEmMetros: 45,
} as const;
