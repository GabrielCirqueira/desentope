// A linha "Aqui" do cartão: o capítulo da área em que a pessoa está.
import { MISSOES } from '#configuracao/missoes/capitulos';
import { areaMaisPerto } from '#regras/missoes/capitulos';
import { idDaMissao, type Missao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Quase limpa: o capítulo dela não segura a história, e o resto vira pendência no caderno. */
export const ehPendencia = ({ tipo, situacao, passos }: Missao): boolean =>
  tipo === 'chapter' &&
  situacao !== 'feita' &&
  situacao !== 'presa' &&
  passos[0]?.tipo === 'clean' &&
  passos[0].falta <= MISSOES.pendenciaEmPorcentagem;

/** Troca de área só depois de um tempo dentro da outra: na divisa, o cartão não pisca. */
export function atualizarAqui(estado: EstadoDoJogo, dtEmSegundos: number): void {
  const { missoes, jogador, regiao } = estado;
  const area = areaMaisPerto(dadosDe(estado), jogador.x, jogador.z);
  const { aqui } = missoes;
  const daqui = aqui !== null && aqui.regiao === regiao;
  missoes.foraEmSegundos =
    daqui && aqui.indice !== area ? missoes.foraEmSegundos + dtEmSegundos : 0;
  const fica = daqui && missoes.foraEmSegundos < MISSOES.trocaDaAreaEmSegundos;
  // A lista só tem objetos novos quando é refeita: sem isso, nada mudou.
  if (fica && missoes.lista.includes(aqui)) return;
  const alvo = fica ? aqui.indice : area;
  if (!fica) missoes.foraEmSegundos = 0;
  missoes.aqui = missoes.lista.find(({ id }) => id === idDaMissao('chapter', regiao, alvo)) ?? null;
}
