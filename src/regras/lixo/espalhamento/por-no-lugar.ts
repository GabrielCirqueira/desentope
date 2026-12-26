// Põe um alvo no ponto sorteado.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { MODELOS_BOIANDO } from '#configuracao/lixo/espalhamento';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { Ponto } from '#regras/lixo/espalhamento/lugares';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export function definirAlvo(
  dados: DadosDaRegiao,
  alvo: Alvo,
  p: Ponto,
  modelo: NomeDoModelo,
  sorteio: () => number,
  extra: { y?: number; rotationY?: number; emPe?: boolean } = {},
): void {
  alvo.model = modelo;
  alvo.x = p.x;
  alvo.z = p.z;
  alvo.y = extra.y ?? dados.terreno.alturaEm(p.x, p.z) ?? 0;
  alvo.rotationY = extra.rotationY ?? sorteio() * 2 * Math.PI;
  alvo.emPe = extra.emPe ?? false;
  alvo.boias = alvo.tipo === 'loose' && MODELOS_BOIANDO.includes(modelo);
}
