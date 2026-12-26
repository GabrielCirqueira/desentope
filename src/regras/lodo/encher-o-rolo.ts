// O rolo de lama na frente do Escovão: enche com o que sai e se desfaz ao virar, parar ou encher.
import { LODO } from '#configuracao/lodo/lodo';
import { ROLO_DE_LODO as ROLO } from '#configuracao/lodo/sensacao-de-limpar';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';

const somar = (valores: readonly number[]): number => {
  let soma = 0;
  for (const valor of valores) soma += valor;
  return soma;
};

const virar = (radianos: number) => Math.atan2(Math.sin(radianos), Math.cos(radianos));

/** Quanto lodo saiu desde a última conta, em metros quadrados. */
function criarMedidorDoLodo() {
  let casas: Uint8Array | null = null;
  let antes = 0;
  return ({ lodo }: EstadoDoJogo): number => {
    const agora = somar(lodo.restante);
    const saiu = casas === lodo.casas ? Math.max(0, antes - agora) : 0;
    casas = lodo.casas;
    antes = agora;
    return (saiu / LODO.full) * CELULA_EM_METROS * CELULA_EM_METROS;
  };
}

/** Verdadeiro quando a pessoa virou demais de uma vez: a direção guardada segue a dela com atraso. */
function criarAvisoDeVirada() {
  let guardado = 0;
  return (giro: number, dtEmSegundos: number): boolean => {
    const diferenca = virar(giro - guardado);
    if (Math.abs(diferenca) > (ROLO.viradaQueDesfazEmGraus * Math.PI) / 180) {
      guardado = giro;
      return true;
    }
    guardado += diferenca * Math.min(1, ROLO.acompanhamentoPorSegundo * dtEmSegundos);
    return false;
  };
}

export interface Rolo {
  /** De 0 a 1. */
  cheio: number;
  /** Desfez agora com este tanto; 0 quando não desfez ou era pequeno demais. */
  soltou: number;
}

/** O desenho e o som têm cada um o seu: ninguém guarda o rolo na partida. */
export function criarRolo() {
  const medir = criarMedidorDoLodo();
  const virouDemais = criarAvisoDeVirada();
  const rolo: Rolo = { cheio: 0, soltou: 0 };
  return (estado: EstadoDoJogo, larguraEmMetros: number, dtEmSegundos: number): Rolo => {
    const { limpando } = estado.ferramentaDoChao;
    const saiu = medir(estado);
    const virou = virouDemais(estado.jogador.giro, dtEmSegundos);
    if (rolo.cheio >= 1) rolo.cheio = 0;
    if (limpando && !virou) rolo.cheio += saiu / (larguraEmMetros * ROLO.metrosAteEncher);
    const desfez = !limpando || virou || rolo.cheio >= 1;
    rolo.soltou = desfez && rolo.cheio >= ROLO.parteMinimaParaTorroes ? rolo.cheio : 0;
    if (!limpando || virou) rolo.cheio = 0;
    return rolo;
  };
}
