// Mancha é pintura no piso: nas três regiões nenhuma fica no ar, e todas dão para limpar.

import { describe, expect, it } from 'vitest';
import { MANCHA } from '#configuracao/lodo/manchas';
import { SALVAMENTO } from '#configuracao/partida/salvamento';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { danoDaLavagem, lavarProgresso } from '#regras/ferramentas/mangueira/lavar';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { ehAlcancavel } from '#regras/lixo/espalhamento/lugares';
import { usarPorFerramenta } from '#regras/lixo/usar/uma-puxada';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { criarLugar } from '#regras/regioes/guardar-regioes';

const REGIOES: readonly IdDaRegiao[] = ['plaza', 'market', 'park'];
const SEMENTES = [1, 7, 42, 2024];
const manchasDe = (alvos: readonly Alvo[]): Alvo[] => alvos.filter(({ tipo }) => tipo === 'dirt');

describe.each(REGIOES)('%s', (regiao) => {
  const dados = dadosDaRegiao(regiao);
  it.each(SEMENTES)('semente %i: no chão, fora de enfeite e ao alcance', (semente) => {
    const manchas = manchasDe(criarLugar(regiao, semente, SALVAMENTO.versaoDoMapa).alvos);
    expect(manchas.length).toBeGreaterThan(0);
    for (const mancha of manchas) {
      const chao = dados.terreno.alturaEm(mancha.x, mancha.z) ?? Number.NaN;
      expect(Math.abs(mancha.y + MANCHA.acimaDoPisoEmMetros - chao)).toBeLessThanOrEqual(0.02);
      expect(mancha.emPe).toBe(false);
      expect(dados.obstaculos.batidas(mancha.x, mancha.z)).toBe(false);
      expect(ehAlcancavel(dados, mancha)).toBe(true);
    }
  });
});

it('toda mancha da praça sai com a ferramenta em cima', () => {
  const estado = criarEstadoInicial(7);
  estado.travaErguida = true;
  const eventos: EventoDoJogo[] = [];
  for (const mancha of manchasDe(estado.alvos)) {
    for (let n = 0; n < 600 && mancha.pecasRestantes > 0; n++)
      usarPorFerramenta(estado, mancha, 1 / 60, eventos);
    expect(mancha.pecasRestantes).toBe(0);
  }
});

it('jogo salvo com a mancha pela metade continua de onde parou', () => {
  const estado = criarEstadoInicial(7);
  const mancha = manchasDe(estado.alvos)[0];
  if (!mancha) throw new Error('A praça não tem mancha');
  mancha.dano = danoDaLavagem(estado, mancha, 0, 1);
  const parte = lavarProgresso(dadosDaRegiao('plaza'), mancha);
  expect(parte).toBeGreaterThan(0.1);
  const volta = restaurarEstado(tirarRetrato(estado)).alvos[mancha.indice];
  expect(volta && lavarProgresso(dadosDaRegiao('plaza'), volta)).toBeCloseTo(parte, 2);
  expect(volta).toMatchObject({ x: mancha.x, y: mancha.y, z: mancha.z, emPe: false });
});
