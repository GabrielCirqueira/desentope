// O passo de quem limpa: a força que falta vira passo mais lento, e a lâmina vira para onde se anda.
import { PASSO_DO_ESCOVAO as PASSO } from '#configuracao/lodo/escovoes';
import { LODO } from '#configuracao/lodo/lodo';
import { NIVEIS_DO_ESCOVAO } from '#configuracao/lodo/niveis-do-escovao';
import { ROLO_DE_LODO as ROLO } from '#configuracao/lodo/sensacao-de-limpar';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { pegarEspessuraEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Correndo, a força rende menos; o Escovão 20 limpa igual andando ou correndo. */
export function rodarParte(estado: EstadoDoJogo): number {
  const { corridaLivreEm, parteDaForcaDaCorrida } = NIVEIS_DO_ESCOVAO;
  return estado.correndo && estado.niveis.size + 1 < corridaLivreEm ? parteDaForcaDaCorrida : 1;
}

/** De 0,6 a 1: que parte do passo normal a pessoa anda limpando uma lama desta grossura. */
export function parteDoPassoNaLama(estado: EstadoDoJogo, espessura: number): number {
  const { fatorDaForca, larguraEmMetros } = pegarFerramentaDoChao(estado);
  const forca = pegarNumerosDe(estado).strength * fatorDaForca * rodarParte(estado);
  const potencia = Math.max(LODO.fracaoDaPassadaMinima, Math.min(1, forca / espessura));
  const pedido = potencia * larguraEmMetros * PASSO.rendimentoPorMetro;
  return Math.max(PASSO.parteMinima, Math.min(1, pedido));
}

/** O Escovão largo pesa um pouco mais na lama: de 1 a 0,9. */
function parteDoLargo(estado: EstadoDoJogo): number {
  const { doNivel, ateNivel, parte } = PASSO.pesoDoLargo;
  const quanto = (estado.niveis.size + 1 - doNivel) / (ateNivel - doNivel);
  return 1 - (1 - parte) * Math.max(0, Math.min(1, quanto));
}

/** Só pesa enquanto sai lama; no chão limpo a pessoa anda normal. A onda cheia segura quem é forte;
 * quem já vai devagar pela lama grossa não anda ainda mais devagar por causa dela. */
export function parteDoPassoLimpando(estado: EstadoDoJogo): number {
  const { limpando, tirado, x, z, onda } = estado.ferramentaDoChao;
  if (!limpando || tirado <= 0) return 1;
  const naLama = parteDoPassoNaLama(estado, pegarEspessuraEm(estado.lodo, x, z));
  return Math.min(naLama * parteDoLargo(estado), 1 - ROLO.parteQuePesa * onda.cheia);
}

/** A lâmina é igual dos dois lados: meia-volta não muda nada. Fica entre -90 e 90 graus. */
const meiaVolta = (radianos: number): number =>
  radianos - Math.PI * Math.floor(radianos / Math.PI + 0.5);

export function virarLamina(estado: EstadoDoJogo, dtEmSegundos: number): void {
  const { ferramentaDoChao: cabeca, jogador, movimento } = estado;
  const andando = Math.hypot(movimento.vx, movimento.vz) > PASSO.andandoEmMetrosPorSegundo;
  const pedido = andando ? Math.atan2(-movimento.vx, -movimento.vz) - jogador.giro : 0;
  const falta = meiaVolta(pedido - cabeca.viradaEmRadianos);
  cabeca.viradaEmRadianos = meiaVolta(
    cabeca.viradaEmRadianos + falta * Math.min(1, PASSO.viradaPorSegundo * dtEmSegundos),
  );
}
