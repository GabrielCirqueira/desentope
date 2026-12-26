// Quanto falta limpar, em peças e em porcentagem.
import { PONTOS_DA_SUJEIRA } from '#configuracao/lodo/lodo';
import { pegarRegiao } from '#configuracao/regioes/regioes';
import { pegarPecasDoTotal, pegarPecasRestantes } from '#regras/lixo/areas/areas';
import { pegarLodoLimpo } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export { pegarPecasDoTotal } from '#regras/lixo/areas/areas';

/** Quantos lixos ainda faltam na partida inteira, somando as áreas. */
export function pegarPecasDaPartida(estado: EstadoDoJogo): number {
  return estado.terminado ? 0 : pegarPecasRestantes(estado);
}

/**
 * A "sujeira restante", o número grande da tela: lodo mais lixo. Arredonda o lodo para cima, para
 * só chegar a zero quando não sobrar nada.
 */
export function pegarSujeiraRestante(estado: EstadoDoJogo): number {
  if (estado.terminado) return 0;
  const baseTotal = PONTOS_DA_SUJEIRA.lodo + PONTOS_DA_SUJEIRA.lixo;
  const escala = pegarRegiao(estado.regiao).sujeiraDoTotal / baseTotal;
  const lodo = Math.ceil(PONTOS_DA_SUJEIRA.lodo * escala * (1 - pegarLodoLimpo(estado.lodo)));
  // Cada região tem as peças dela: a conta é sobre o total da região em que a pessoa está.
  const total =
    dadosDe(estado).totaisDaArea.reduce((soma, valor) => soma + valor, 0) || pegarPecasDoTotal();
  const pecas = (pegarPecasRestantes(estado) * PONTOS_DA_SUJEIRA.lixo * escala) / total;
  return lodo + Math.round(pecas);
}

/** De 0 a 100, com uma casa, sempre para baixo: o placar da praça. */
export function pegarLimpoEmPorcentagem(estado: EstadoDoJogo): number {
  const total = pegarRegiao(estado.regiao).sujeiraDoTotal;
  return Math.floor((1 - pegarSujeiraRestante(estado) / total) * 1000) / 10;
}
