// O conselho de ferramenta não vai e volta: trocar pela sugerida apaga o destaque.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { SUGESTAO } from '#configuracao/ferramentas/comum/barra';
import {
  type IdDaFerramentaDeGari,
  type Material,
  TIRADO_POR,
} from '#configuracao/ferramentas/comum/ferramentas';
import { materialDe } from '#regras/ferramentas/comum/posse-e-troca';
import { acharSugestao } from '#regras/ferramentas/comum/sugestao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ficarNoAlvo } from '../../apoio/parar-diante';
import { passo } from '../../apoio/passo-vigiado';

const NIVEIS = [1, 2, 3, 5, 7, 10, 15, 20];

/** Uma partida diante de um monte deste material, com as ferramentas nestes níveis. */
function diante(
  material: Material,
  niveis: Partial<Record<IdDaFerramentaDeGari, number>>,
  mao: IdDaFerramentaDeGari,
): EstadoDoJogo {
  const estado = montarEstado({
    versaoDoMapa: 1,
    areas: 4,
    niveis: { size: 8, strength: 11, speed: 5, backpack: 9 },
    ferramentas: { scrubber: 1, ...niveis },
    mao,
  });
  estado.travaErguida = true;
  const alvo = estado.alvos.find(
    (item) => item.tipo === 'pile' && item.pecasRestantes > 0 && materialDe(item) === material,
  );
  if (!alvo) throw new Error(`sem monte de ${material}`);
  estado.alvoDaMira = alvo.indice;
  return estado;
}

/** Pega a sugerida, se houver, e devolve qual foi. */
function seguirConselho(estado: EstadoDoJogo): IdDaFerramentaDeGari | null {
  const sugerida = acharSugestao(estado);
  if (sugerida) estado.ferramentas.segurado = sugerida;
  return sugerida;
}

const PARES = NIVEIS.flatMap((um) => NIVEIS.map((outro) => [um, outro] as const));

it.each(['wood', 'concrete'] as const)(
  '%s: em nenhum par de níveis o conselho volta',
  (material) => {
    const [uma = 'hands', outra = 'hands'] = TIRADO_POR[material];
    const estado = diante(material, { [uma]: 1, [outra]: 1 }, uma);
    for (const [nivelDeUma, nivelDaOutra] of PARES) {
      Object.assign(estado.ferramentas.niveis, { [uma]: nivelDeUma, [outra]: nivelDaOutra });
      for (const mao of [uma, outra, 'scrubber'] as const) {
        estado.ferramentas.segurado = mao;
        const sugerida = seguirConselho(estado);
        if (mao === 'scrubber') expect(sugerida).not.toBeNull();
        expect(seguirConselho(estado), `${mao} ${nivelDeUma}/${nivelDaOutra}`).toBeNull();
      }
    }
  },
);

it('todo alvo: seguir o conselho apaga o conselho', () => {
  const todas = { rake: 3, grabber: 3, shovel: 3, hook: 3, hose: 3, axe: 3, sledgehammer: 3 };
  const estado = diante('concrete', todas, 'hands');
  for (const alvo of estado.alvos) {
    if (alvo.pecasRestantes === 0) continue;
    estado.alvoDaMira = alvo.indice;
    estado.ferramentas.segurado = 'hands';
    const sugerida = acharSugestao(estado);
    if (!sugerida) continue;
    estado.ferramentas.segurado = sugerida;
    expect(acharSugestao(estado)).toBeNull();
  }
});

it('o destaque espera a pessoa parar de bater, fica firme e some ao trocar', () => {
  const estado = diante('concrete', { shovel: 1, sledgehammer: 5 }, 'shovel');
  const alvo = estado.alvos[estado.alvoDaMira];
  if (!alvo) throw new Error('sem alvo');
  const parado = (segundos: number, batendo: boolean): void => {
    for (let t = 0; t < segundos; t += 1 / 60) {
      ficarNoAlvo(estado, alvo);
      passo(estado, batendo ? [{ type: 'usar' }] : [], 1 / 60);
    }
  };
  parado(1, true);
  expect(estado.sugestao.ferramenta).toBeNull();
  parado(0.1, false);
  expect(estado.sugestao.ferramenta).toBe('sledgehammer');
  // Olhar para outro lado não pisca o conselho.
  estado.jogador.giro += Math.PI;
  passo(estado, [], 0.5);
  expect(estado.sugestao.ferramenta).toBe('sledgehammer');
  parado(SUGESTAO.firmeEmSegundos, true);
  expect(estado.sugestao.ferramenta).toBe('sledgehammer');
  passo(estado, [{ type: 'escolherFerramenta', ferramenta: 'sledgehammer' }], 1 / 60);
  parado(1, false);
  expect(estado.sugestao.ferramenta).toBeNull();
});

it('a marreta bate só de segurar', () => {
  const estado = diante('concrete', { sledgehammer: 3 }, 'sledgehammer');
  const alvo = estado.alvos[estado.alvoDaMira];
  if (!alvo) throw new Error('sem alvo');
  let golpes = 0;
  for (let t = 0; t < 4; t += 1 / 60) {
    ficarNoAlvo(estado, alvo);
    for (const { type } of passo(estado, [{ type: 'usar' }], 1 / 60))
      if (type === 'golpeAcertou') golpes += 1;
  }
  expect(golpes).toBeGreaterThanOrEqual(5);
});
