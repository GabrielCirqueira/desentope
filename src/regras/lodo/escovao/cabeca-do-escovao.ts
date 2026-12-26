// Onde a cabeça do Escovão está e a largura que ela limpa.

import {
  FERRAMENTA_DO_CHAO,
  FERRAMENTAS_DO_CHAO,
  type FerramentaDoChao,
} from '#configuracao/lodo/escovoes';
import { NIVEIS_DO_ESCOVAO } from '#configuracao/lodo/niveis-do-escovao';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarEspessuraEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Limpando um lodo que não sai de primeira: é quando a cabeça pesa. */
export function ehLodoGrosso(estado: EstadoDoJogo): boolean {
  const { ferramentaDoChao: cabeca, lodo } = estado;
  return (
    cabeca.tirado > 0 &&
    pegarEspessuraEm(lodo, cabeca.x, cabeca.z) > pegarNumerosDe(estado).strength
  );
}

export function pegarFerramentaDoChao(estado: EstadoDoJogo): FerramentaDoChao {
  const ultimo = FERRAMENTAS_DO_CHAO.length - 1;
  return FERRAMENTAS_DO_CHAO[Math.min(ultimo, estado.niveis.size)] as FerramentaDoChao;
}

/** Do nível 15 em diante a faixa cresce sozinha para os dois lados enquanto se limpa. */
export function atualizarEspalhamento(
  estado: EstadoDoJogo,
  limpando: boolean,
  dtEmSegundos: number,
): void {
  const { espalhamentoEm, espalhamentoEmSegundos } = NIVEIS_DO_ESCOVAO;
  const cabeca = estado.ferramentaDoChao;
  const cresce = limpando && estado.niveis.size + 1 >= espalhamentoEm;
  const mudanca = dtEmSegundos / espalhamentoEmSegundos;
  cabeca.espalhamento = Math.min(
    1,
    Math.max(0, cabeca.espalhamento + (cresce ? mudanca : -mudanca)),
  );
}

/** A largura que sai limpa agora: a da cabeça e, no nível 15, a espuma dos lados. */
export const esfregarLargura = (estado: EstadoDoJogo): number =>
  pegarFerramentaDoChao(estado).larguraEmMetros +
  2 * NIVEIS_DO_ESCOVAO.espalhamentoEmMetros * estado.ferramentaDoChao.espalhamento;

/** A gigante chega mais perto quanto mais se olha para baixo, para nunca ficar na frente da mira. */
function distanciaGigante(paraBaixo: number): number {
  const {
    pertoEmMetros,
    longeEmMetros,
    elevacaoDoOlhoEmMetros,
    topoEmMetros,
    frenteEmMetros,
    limpoEmRadianos,
  } = FERRAMENTA_DO_CHAO.gigante;
  const acima = FERRAMENTA_DO_CHAO.alturaDoOlhoEmMetros + elevacaoDoOlhoEmMetros - topoEmMetros;
  const limpo = acima / Math.tan(paraBaixo + limpoEmRadianos) - frenteEmMetros;
  return Math.max(pertoEmMetros, Math.min(longeEmMetros, limpo));
}

/** Mirando baixo, a cabeça vem para perto; no horizonte, continua à frente. */
export function distanciaDaCabeca(inclinacao: number, ferramenta: FerramentaDoChao): number {
  const paraBaixo = Math.max(0.01, -inclinacao);
  if (ferramenta.tipo === 'machine') return distanciaGigante(paraBaixo);
  const { pertoEmMetros, longeEmMetros, alturaDoOlhoEmMetros } = FERRAMENTA_DO_CHAO;
  const olhou = Math.max(
    pertoEmMetros,
    Math.min(longeEmMetros, alturaDoOlhoEmMetros / Math.tan(paraBaixo)),
  );
  // Cabeça larga vai um pouco mais à frente.
  return olhou + ferramenta.larguraEmMetros * 0.12;
}

export function colocarCabeca(
  estado: EstadoDoJogo,
  ferramenta: FerramentaDoChao,
  aguaEmMetros: number,
): void {
  const cabeca = estado.ferramentaDoChao;
  const { x, z, giro, inclinacao } = estado.jogador;
  const paraFrente = distanciaDaCabeca(inclinacao, ferramenta);
  const lado = ferramenta.esfregadas
    ? Math.sin(cabeca.esfregadaEmSegundos * FERRAMENTA_DO_CHAO.esfregadaEmRadianosPorSegundo) *
      FERRAMENTA_DO_CHAO.esfregadaEmMetros
    : 0;
  cabeca.x = x - Math.sin(giro) * paraFrente + Math.cos(giro) * lado;
  cabeca.z = z - Math.cos(giro) * paraFrente - Math.sin(giro) * lado;
  cabeca.y = Math.max(
    dadosDe(estado).terreno.alturaEm(cabeca.x, cabeca.z) ?? estado.jogador.y,
    aguaEmMetros,
  );
}
