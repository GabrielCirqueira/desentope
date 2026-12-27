// Todo ralo abre em 3 segundos, em três trancos, com qualquer força, e paga o mesmo de sempre.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { atualizarRalo } from '#regras/agua/abrir-ralo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const REGIOES = ['plaza', 'market', 'park'] as const;

/** Só o ralo sobra em cada área, e a mira está nele. */
function prepararRalo(regiao: (typeof REGIOES)[number], area: number, forca: number) {
  const estado = montarEstado({ regiao, areas: 0, niveis: { strength: forca } });
  for (const alvo of estado.alvos)
    if (alvo.area === area && alvo.tipo !== 'drain') alvo.pecasRestantes = 0;
  const ralo = estado.alvos.find((alvo) => alvo.area === area && alvo.tipo === 'drain') as Alvo;
  const daArea = estado.areas[area];
  if (daArea) Object.assign(daArea, { pecasRestantes: ralo.pecas, alvosRestantes: 1 });
  estado.alvoDaMira = ralo.indice;
  return { estado, ralo };
}

function segurar(estado: EstadoDoJogo, ralo: Alvo, ate = 60): number {
  const eventos: EventoDoJogo[] = [];
  let passos = 0;
  while (ralo.pecasRestantes > 0 && passos * TEMPOS.passoEmSegundos < ate) {
    atualizarRalo(estado, true, TEMPOS.passoEmSegundos, eventos);
    passos++;
  }
  return passos * TEMPOS.passoEmSegundos;
}

it.each(REGIOES)('%s: todos os ralos abrem em 3 segundos e pagam o mesmo', (regiao) => {
  const areas = dadosDe(montarEstado({ regiao, areas: 0 })).areas;
  for (const [area, regras] of areas.entries()) {
    for (const forca of [0, 20]) {
      const { estado, ralo } = prepararRalo(regiao, area, forca);
      const antes = estado.dinheiro;
      const segundos = segurar(estado, ralo);
      expect(segundos).toBeGreaterThanOrEqual(2.8);
      expect(segundos).toBeLessThanOrEqual(3.2);
      expect(estado.dinheiro - antes).toBeCloseTo(regras.pecasPorRalo * regras.dinheiroPorPeca, 5);
    }
  }
});

it('soltar no meio guarda o tranco já dado', () => {
  const { estado, ralo } = prepararRalo('plaza', 3, 0);
  segurar(estado, ralo, 1.1);
  const restam = ralo.pecasRestantes;
  expect(restam).toBeLessThan(ralo.pecas);
  for (let i = 0; i < 60; i++) atualizarRalo(estado, false, TEMPOS.passoEmSegundos, []);
  expect(ralo.pecasRestantes).toBe(restam);
  expect(segurar(estado, ralo)).toBeLessThanOrEqual(2);
});

it('o ralo pela metade de uma partida antiga termina em até 3 segundos', () => {
  for (const sobra of [1, 5, 17, 29]) {
    const { estado, ralo } = prepararRalo('plaza', 6, 0);
    // Na partida antiga, `dano` era força gasta e podia ser bem maior que um segundo.
    Object.assign(ralo, { pecasRestantes: sobra, dano: 90 });
    expect(segurar(estado, ralo)).toBeLessThanOrEqual(3);
    expect(ralo.pecasRestantes).toBe(0);
  }
});
