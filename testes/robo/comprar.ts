// O robô na barraca: melhorias, ferramentas e níveis, com a ida e a volta contadas.

import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import {
  estaLiberada,
  ferramentaNecessaria,
  pegarCustoDaFerramenta,
  possuiFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import { ficarNaBarraca } from '../apoio/parar-diante';
import { passo } from '../apoio/passo-vigiado';
import { reviverTudo } from './atender/reabertura';
import { gastar, type Sessao } from './corrida';
import type { Strategy } from './estrategias';

/** Mirar ou virar para o próximo ponto leva este tempo. */
export const MIRA_EM_SEGUNDOS = 0.4;

/** Juntando para uma ferramenta, a melhoria tem de custar no máximo esta parte dela. */
const PARTE_BARATA = 0.25;

/** Conserta, reabre e atende o que já der, se este robô faz isso. */
function reviverSePuder(sessao: Sessao): void {
  if (!sessao.reabre) return;
  reviverTudo({
    estado: sessao.estado,
    gastar: (atividade, segundos) => gastar(sessao, atividade, segundos),
    reaberturaGasta: sessao.reaberturaGasta,
  });
}

/** Vai à barraca, compra o que a estratégia escolhe e volta, contando a ida e a volta. */
export function comprar(sessao: Sessao): void {
  reviverSePuder(sessao);
  comprarProximaFerramenta(sessao);
  const { estado, corrida, escolher } = sessao;
  // Juntando para uma ferramenta, só compra o que custa bem menos que ela.
  const juntando = precoDaFerramenta(sessao);
  const daVez = (): ReturnType<Strategy> => {
    const proximo = escolher(estado);
    // A primeira compra ninguém adia.
    if (!proximo || juntando === null || corrida.compraEmSegundos.length === 0) return proximo;
    return pegarCustoDaMelhoria(proximo, estado.niveis[proximo], estado.versaoDoMapa) <=
      juntando * PARTE_BARATA
      ? proximo
      : null;
  };
  let melhoria = daVez();
  if (!melhoria) return;
  const { x, z } = estado.jogador;
  const { corridaEmMetrosPorSegundo } = pegarNumeros(estado.niveis);
  ficarNaBarraca(estado);
  const metros = 2 * Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const segundos = metros / corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], segundos);
  gastar(sessao, 'walk', segundos);
  for (; melhoria; melhoria = daVez()) {
    const antes = estado.dinheiro;
    passo(estado, [{ type: 'comprarMelhoria', melhoria }], 0);
    corrida.compraGasta += antes - estado.dinheiro;
    corrida.compraEmSegundos.push(corrida.totalEmSegundos);
  }
  Object.assign(estado.jogador, { x, z });
}

/** A próxima ferramenta da ordem que ainda falta. */
const proximaFerramenta = ({
  estado,
  ordemDaFerramenta,
  reabre,
  area,
}: Sessao): IdDaFerramentaDeGari | undefined => {
  const faltam = ordemDaFerramenta?.filter(
    (id) => !possuiFerramenta(estado.ferramentas, id) && estaLiberada(estado, id),
  );
  if (!reabre || !faltam) return faltam?.[0];
  // Quem segue o cartão compra primeiro o que o capítulo desta área pede.
  const pedidas = new Set(
    estado.alvos
      .filter((alvo) => alvo.area === area && alvo.pecasRestantes > 0 && alvo.tipo !== 'loose')
      .map((alvo) => ferramentaNecessaria(estado, alvo)),
  );
  return faltam.find((id) => pedidas.has(id)) ?? faltam[0];
};

const precoDaFerramenta = (sessao: Sessao): number | null => {
  const ferramenta = proximaFerramenta(sessao);
  return ferramenta ? pegarCustoDaFerramenta(sessao.estado, ferramenta) : null;
};

/** Com todas na mão, um nível de ferramenta quando sai barato perto da próxima melhoria. */
function nivelDaFerramenta({
  estado,
  ordemDaFerramenta,
  escolher,
}: Sessao): IdDaFerramentaDeGari | undefined {
  if (!ordemDaFerramenta) return undefined;
  const custo = (ferramenta: IdDaFerramentaDeGari) =>
    pegarCustoDaFerramenta(estado, ferramenta) ?? Number.POSITIVE_INFINITY;
  const [maisBarata] = ordemDaFerramenta
    .filter((id) => estaLiberada(estado, id))
    .sort((a, b) => custo(a) - custo(b));
  const melhoria = escolher(estado);
  const limite = melhoria
    ? pegarCustoDaMelhoria(melhoria, estado.niveis[melhoria], estado.versaoDoMapa) * PARTE_BARATA
    : estado.dinheiro;
  return maisBarata && custo(maisBarata) <= limite ? maisBarata : undefined;
}

/** Vai à barraca e compra a ferramenta da vez, contando a ida e a volta. */
function comprarProximaFerramenta(sessao: Sessao): void {
  const { estado, corrida } = sessao;
  const ferramenta = proximaFerramenta(sessao) ?? nivelDaFerramenta(sessao);
  const preco = ferramenta ? pegarCustoDaFerramenta(estado, ferramenta) : null;
  if (!ferramenta || preco === null || estado.dinheiro < preco) return;
  const { x, z } = estado.jogador;
  ficarNaBarraca(estado);
  const metros = 2 * Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const segundos =
    metros / pegarNumeros(estado.niveis).corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], segundos);
  gastar(sessao, 'walk', segundos);
  passo(estado, [{ type: 'comprarFerramenta', ferramenta }], 0);
  corrida.compraGasta += preco;
  corrida.compraEmSegundos.push(corrida.totalEmSegundos);
  Object.assign(estado.jogador, { x, z });
}
