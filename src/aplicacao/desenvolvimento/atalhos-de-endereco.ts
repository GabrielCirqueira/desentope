// Atalhos de endereço para ver qualquer momento: `?limpo=50`, `?areas=3`, `?tamanho=9`,
// `?forca=12`, `?dinheiro=5000`. Só em desenvolvimento.

import type { Game } from '#aplicacao/ciclo/jogo';
import { jumpTo } from '#regras/desenvolvimento/pular-para';
import { createInitialState } from '#regras/partida/estado';

const read = (params: URLSearchParams, name: string): number | undefined => {
  const value = params.get(name);
  return value === null ? undefined : Number(value);
};

/** Com algum atalho, a partida recomeça com a mesma semente, para as fotos se compararem. */
export function applyDevJump(game: Game, search: string): void {
  const params = new URLSearchParams(search);
  const names = ['limpo', 'areas', 'tamanho', 'forca', 'dinheiro'];
  if (!names.some((name) => params.has(name))) return;
  const state = createInitialState(1);
  jumpTo(state, {
    cleanPercent: read(params, 'limpo'),
    areas: read(params, 'areas'),
    money: read(params, 'dinheiro'),
    levels: {
      size: read(params, 'tamanho') ?? 0,
      strength: read(params, 'forca') ?? 0,
    },
  });
  game.load(state);
}
