// Monta uma partida adiantada e resume o que ela tem, para comparar antes e depois de salvar.

import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import { ferramentaNecessaria } from '#regras/ferramentas/comum/posse-e-troca';
import { assentarAreas } from '#regras/lixo/areas/area-pronta';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { passo } from '#regras/partida/passo';
import { pegarRarosVisiveis } from '#regras/raros/raros';
import { recolherMoedasDaTodaRegiaoVisivel } from '#regras/regioes/moedas-antigas';
import { entrarRegiao } from '#regras/regioes/regioes';
import { ficarNoAlvo } from '../../testes/apoio/parar-diante.ts';

export const PASSO = 1 / 60;

export const USO: Acao[] = [{ type: 'usar' }];

export const total = (lista: readonly (number | undefined)[]): number =>
  lista.reduce<number>((todos, valor) => todos + (valor ?? 0), 0);

/** Tudo que é da pessoa e da cidade, para comparar de uma vez. */
export function resumir(estado: EstadoDoJogo): Record<string, unknown> {
  const { reabertura } = estado;
  const { pedido } = reabertura;
  return {
    regiao: estado.regiao,
    dinheiro: estado.dinheiro,
    noChao: total(estado.alvos.map((alvo) => alvo.pecasRestantes)),
    mochila: total(estado.backpack),
    rastelo: total(estado.cargaDoRastelo.pecas),
    carrinho: total(estado.carrinho.carga),
    lodo: total(Array.from(estado.lodo.casas, (celula) => (celula > 0 ? 1 : 0))),
    areas: estado.areas.map((area) => Number(area.done)).join(''),
    tabuas: total(reabertura.tabuasDaLoja),
    lojas: reabertura.shopOpen.filter(Boolean).length,
    consertos: reabertura.consertado.filter(Boolean).length,
    aluguel: Math.round(total(reabertura.aluguelEmSegundos)),
    pedido: `${pedido.etapa} ${pedido.regra} ${pedido.progresso}`,
    cachorro: reabertura.cachorroAchado,
    adubo: reabertura.adubo ?? 0,
    abertas: estado.regioesAbertas.join('+'),
    raros: estado.rarosAchados.length,
  };
}

export function rodar(
  estado: EstadoDoJogo,
  acoes: Acao[],
  pronto: () => boolean,
  segundos = 20,
): void {
  for (let lugar = 0; lugar < segundos && !pronto(); lugar += PASSO) passo(estado, acoes, PASSO);
}

export function comecar(
  regiao: EstadoDoJogo['regiao'] = 'plaza',
  limpoEmPorcentagem = 0,
): EstadoDoJogo {
  const estado = criarEstadoInicial(3);
  for (const id of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[id] = 3;
  estado.dinheiro = 50_000;
  estado.segundosJogados = 600;
  if (regiao !== 'plaza') {
    pularPara(estado, { limpoEmPorcentagem: 100 });
    estado.dinheiro = 50_000;
    estado.regioesAbertas.push('market', 'park');
    estado.progressoDaRegiao.market = 6;
    entrarRegiao(estado, regiao);
  }
  if (limpoEmPorcentagem) pularPara(estado, { limpoEmPorcentagem, dinheiro: 50_000 });
  // Quem limpou também catou os raros e as moedas; sem isso a área não fica pronta.
  estado.rarosAchados.push(...pegarRarosVisiveis(estado));
  recolherMoedasDaTodaRegiaoVisivel(estado);
  assentarAreas(estado, []);
  if (estado.areas.every((area) => area.done)) estado.finale = { etapa: 'done', segundos: 0 };
  return estado;
}

/** Diante do primeiro alvo que pede esta ferramenta, com ela na mão. */
export function virado(ferramenta: 'rake' | 'shovel' | 'hook'): EstadoDoJogo {
  const estado = comecar('plaza');
  const alvo = estado.alvos.find(
    (item) =>
      item.pecasRestantes > 5 &&
      item.tipo === 'pile' &&
      ferramentaNecessaria(item, estado.ferramentas) === ferramenta,
  );
  estado.ferramentas.segurado = ferramenta;
  if (alvo) ficarNoAlvo(estado, alvo);
  return estado;
}
