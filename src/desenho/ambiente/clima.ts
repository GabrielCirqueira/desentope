// O clima do momento: cores e luz mudam com o quanto a praça está limpa.
import { Color, type DirectionalLight, type Fog, type HemisphereLight, type Scene } from 'three';
import { CLIMA, MOMENTOS, type Momento } from '#configuracao/ambiente/clima';
import {
  AJUSTES_DO_ESTILO,
  type AjusteDoEstilo,
  COR_DO_CEU_NEUTRO,
} from '#configuracao/ambiente/estilos-de-luz';
import type { DesenhoDoCeu } from '#desenho/ambiente/ceu/ceu';

type ChaveDaCor =
  'corDoTopoDoCeu' | 'corDoCeu' | 'corDoHorizonte' | 'corDoTerreno' | 'corDoSol' | 'corDaAgua';
type ChaveDoNumero = Exclude<keyof Momento, ChaveDaCor | 'lugar'>;

export type Clima = Record<ChaveDaCor, Color> & Record<ChaveDoNumero, number>;

const CORES: readonly ChaveDaCor[] = [
  'corDoTopoDoCeu',
  'corDoCeu',
  'corDoHorizonte',
  'corDoTerreno',
  'corDoSol',
  'corDaAgua',
];
const NUMEROS: readonly ChaveDoNumero[] = [
  'intensidadeDoAmbiente',
  'intensidadeDoSol',
  'azimuteDoSolEmGraus',
  'elevacaoDoSolEmGraus',
  'neblinaPertoEmMetros',
  'neblinaLongeEmMetros',
  'coberturaDaNuvem',
];

export function criarClima(): Clima {
  const clima = {} as Clima;
  for (const chave of CORES) clima[chave] = new Color();
  for (const chave of NUMEROS) clima[chave] = 0;
  return clima;
}

const rascunho = new Color();

/** Mistura os dois momentos vizinhos. As cores do three já são lineares. */
export function misturarClima(progresso: number, saida: Clima): Clima {
  let proximo = MOMENTOS.findIndex((momento) => momento.lugar >= progresso);
  if (proximo < 0) proximo = MOMENTOS.length - 1;
  const ate = MOMENTOS[proximo] as Momento;
  const from = MOMENTOS[proximo - 1] ?? ate;
  const vao = ate.lugar - from.lugar;
  const quantia = vao > 0 ? Math.min(1, Math.max(0, (progresso - from.lugar) / vao)) : 1;
  for (const chave of CORES) saida[chave].set(from[chave]).lerp(rascunho.set(ate[chave]), quantia);
  for (const chave of NUMEROS) saida[chave] = from[chave] + (ate[chave] - from[chave]) * quantia;
  return saida;
}

/** Altura do sol, em graus, com a região limpa até aqui. */
export function elevacaoDoSolEm(progresso: number): number {
  let antes = MOMENTOS[0];
  for (const momento of MOMENTOS) {
    if (antes && momento.lugar >= progresso) {
      const vao = momento.lugar - antes.lugar;
      const parte = vao > 0 ? Math.max(0, (progresso - antes.lugar) / vao) : 1;
      return (
        antes.elevacaoDoSolEmGraus +
        (momento.elevacaoDoSolEmGraus - antes.elevacaoDoSolEmGraus) * parte
      );
    }
    antes = momento;
  }
  return antes?.elevacaoDoSolEmGraus ?? 0;
}

export interface AlvosDoClima {
  cena: Scene;
  ceu: DesenhoDoCeu;
  ambiente: HemisphereLight;
  sol: DirectionalLight;
  water: Color;
  atualizarSombras(): void;
}

function aplicarCores(
  clima: Clima,
  { cena, ceu, ambiente, sol, water: agua }: AlvosDoClima,
  estilo: AjusteDoEstilo,
): void {
  (cena.background as Color).copy(clima.corDoHorizonte);
  ceu.topo.copy(clima.corDoTopoDoCeu);
  ceu.meio.copy(clima.corDoCeu);
  ceu.horizonte.copy(clima.corDoHorizonte);
  ceu.definirCobertura(clima.coberturaDaNuvem);
  const neblina = cena.fog as Fog;
  neblina.color.copy(clima.corDoHorizonte);
  neblina.near = clima.neblinaPertoEmMetros;
  neblina.far = clima.neblinaLongeEmMetros;
  // Mesma claridade, menos azul.
  const { r, g, b } = clima.corDoCeu;
  rascunho.set(COR_DO_CEU_NEUTRO).multiplyScalar(0.2126 * r + 0.7152 * g + 0.0722 * b);
  ambiente.color.copy(clima.corDoCeu).lerp(rascunho, estilo.ceuNeutro);
  ambiente.color.multiply(rascunho.set(estilo.corDoCeu));
  ambiente.groundColor.copy(clima.corDoTerreno).multiply(rascunho.set(estilo.corDoTerreno));
  ambiente.intensity = clima.intensidadeDoAmbiente * estilo.ceu;
  // A cor do sol é de `ceu-e-agua.ts`, que a acerta a cada quadro.
  sol.intensity = clima.intensidadeDoSol * estilo.sol;
  agua.copy(clima.corDaAgua);
}

export function criarDesenhoDoClima(alvos: AlvosDoClima) {
  const clima = criarClima();
  let espera = 0;
  let azimuteDaSombra = Number.POSITIVE_INFINITY;
  let elevacaoDaSombra = 0;
  let estilo = AJUSTES_DO_ESTILO.realistic;

  const moverSol = (): void => {
    const { azimuteDoSolEmGraus: azimute, elevacaoDoSolEmGraus: elevacao } = clima;
    const moveu = Math.max(
      Math.abs(azimute - azimuteDaSombra),
      Math.abs(elevacao - elevacaoDaSombra),
    );
    if (moveu <= CLIMA.anguloDaSombraEmGraus) return;
    azimuteDaSombra = azimute;
    elevacaoDaSombra = elevacao;
    const a = (azimute * Math.PI) / 180;
    const e = (elevacao * Math.PI) / 180;
    const plano = Math.cos(e) * CLIMA.distanciaDoSolEmMetros;
    alvos.sol.position.set(
      Math.sin(a) * plano,
      Math.sin(e) * CLIMA.distanciaDoSolEmMetros,
      Math.cos(a) * plano,
    );
    alvos.ceu.direcaoDoSol.copy(alvos.sol.position).normalize();
    alvos.atualizarSombras();
  };

  return {
    /** Vale no próximo quadro. */
    definirEstilo(novo: AjusteDoEstilo): void {
      estilo = novo;
      espera = 0;
    },
    atualizar(progresso: number, dtEmSegundos: number): void {
      espera -= dtEmSegundos;
      if (espera > 0) return;
      espera = CLIMA.atualizacaoEmSegundos;
      aplicarCores(misturarClima(progresso, clima), alvos, estilo);
      moverSol();
    },
  };
}
