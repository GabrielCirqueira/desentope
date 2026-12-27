// A onda não passa da borracha, os torrões não param no ar e a reserva deles não cresce.
import { InstancedMesh, Mesh, Object3D, Scene } from 'three';
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { ROLO_DE_LODO, TORROES } from '#configuracao/lodo/sensacao-de-limpar';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarRoloDeLodo, larguraMaximaDaOnda } from '#desenho/lodo/rolo-de-lodo';
import { cair, criarTorrao, jogar } from '#desenho/lodo/torroes';

const modelos = { luzDoChao: {} } as AcervoDeModelos;
const QUADRO = 1 / 60;

it('em todos os níveis a onda cabe na borracha', () => {
  for (const { larguraEmMetros } of FERRAMENTAS_DO_CHAO)
    expect(larguraMaximaDaOnda(larguraEmMetros)).toBeLessThanOrEqual(larguraEmMetros);
});

it('nenhum torrão fica parado no ar', () => {
  const onda = new Object3D();
  for (let n = 0; n < 200; n++) {
    const torrao = criarTorrao();
    jogar(torrao, onda, (n % 2) - 0.5, 1);
    let segundos = 0;
    while (torrao.vida > 0) {
      const { x, y, z } = torrao;
      cair(torrao, 0, QUADRO);
      const parado = x === torrao.x && y === torrao.y && z === torrao.z;
      if (parado) expect(torrao.y).toBe(0);
      segundos += QUADRO;
      expect(segundos).toBeLessThan(1.5);
    }
    expect(torrao.y).toBe(0);
  }
});

it.each([
  [false, TORROES.reserva],
  [true, TORROES.reservaDoLeve],
])('os torrões saem de uma reserva fixa (leve: %s)', (leve, reserva) => {
  const cena = new Scene();
  const rolo = criarRoloDeLodo(cena, modelos, leve);
  const pecas = cena.children.length;
  const estado = montarEstado({ mao: 'scrubber' });
  const borracha = { cabeca: new Object3D(), larguraEmMetros: 2, frenteEmMetros: 0.1 };
  const { onda } = estado.ferramentaDoChao;
  for (let vez = 0; vez < 40; vez++) {
    onda.desfeitas += 1;
    onda.tamanhoDesfeito = 1;
    rolo.atualizar(estado, borracha, QUADRO);
  }
  expect(cena.children.length).toBe(pecas);
  const torroes = cena.children.find((o) => o instanceof InstancedMesh);
  expect(torroes instanceof InstancedMesh && torroes.count).toBe(reserva);
});

it('no Leve a onda tem metade das partes, e guardada ela some', () => {
  const cena = new Scene();
  const rolo = criarRoloDeLodo(cena, modelos, true);
  const malha = cena.children[0];
  if (!(malha instanceof Mesh)) throw new Error('sem onda');
  const pontos = (ROLO_DE_LODO.partesNaLargura / 2 + 1) * (ROLO_DE_LODO.partesEmVolta / 2 + 1);
  expect(malha.geometry.getAttribute('position').count).toBe(pontos);
  const estado = montarEstado({ mao: 'scrubber' });
  estado.ferramentaDoChao.onda.cheia = 1;
  const borracha = { cabeca: new Object3D(), larguraEmMetros: 2, frenteEmMetros: 0.1 };
  rolo.atualizar(estado, borracha, QUADRO);
  expect(malha.visible).toBe(true);
  rolo.atualizar(estado, null, QUADRO);
  expect(malha.visible).toBe(false);
});
