// Atalhos de endereço para ver qualquer momento: `?limpo=50`, `?areas=3`, `?tamanho=9`,
// `?forca=12`, `?dinheiro=5000`. Só em desenvolvimento.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';

const ler = (parametros: URLSearchParams, nome: string): number | undefined => {
  const valor = parametros.get(nome);
  return valor === null ? undefined : Number(valor);
};

/** Com algum atalho, a partida recomeça com a mesma semente, para as fotos se compararem. */
export function aplicarPuloDoDesenvolvimento(jogo: Jogo, busca: string): void {
  const parametros = new URLSearchParams(busca);
  const nomes = ['limpo', 'areas', 'tamanho', 'forca', 'dinheiro'];
  if (!nomes.some((nome) => parametros.has(nome))) return;
  const estado = criarEstadoInicial(1);
  pularPara(estado, {
    limpoEmPorcentagem: ler(parametros, 'limpo'),
    areas: ler(parametros, 'areas'),
    dinheiro: ler(parametros, 'dinheiro'),
    niveis: {
      size: ler(parametros, 'tamanho') ?? 0,
      strength: ler(parametros, 'forca') ?? 0,
    },
  });
  jogo.carregar(estado);
}
