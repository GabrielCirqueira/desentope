// Passou, limpou: uma passada tira tudo, o fiapo escorre e a força só muda o passo.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LODO } from '#configuracao/lodo/lodo';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { apagar, type Traco } from '#regras/lodo/apagar-lodo';
import { escorrerFiapos, lembrarLugar } from '#regras/lodo/escorrer-fiapo';
import { parteDoPassoLimpando, parteDoPassoNaLama } from '#regras/lodo/escovao/passo-do-escovao';
import { recontar, temLodoEm } from '#regras/lodo/grade-do-lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';

const PASSO = TEMPOS.passoEmSegundos;

/** Chão cheio de lama, sem nada em cima; `zona` escolhe a grossura. */
function chaoCheio(tamanho: number, forca: number, zona = 0): EstadoDoJogo {
  const estado = montarEstado({
    areas: 0,
    niveis: { size: tamanho, strength: forca, speed: 0, backpack: 9 },
    mao: 'scrubber',
  });
  estado.travaErguida = true;
  for (const alvo of estado.alvos) alvo.pecasRestantes = 0;
  estado.lodo.casas.fill(255);
  estado.lodo.zonas = new Int8Array(estado.lodo.zonas.length).fill(zona);
  recontar(estado.lodo);
  return estado;
}

/** Quantas casas ainda têm lama dentro do retângulo. */
function sujasEm({ lodo }: EstadoDoJogo, x0: number, x1: number, z0: number, z1: number): number {
  let n = 0;
  for (let k = 0; k < lodo.casas.length; k++) {
    const x = xDaCelula(k % LODO.tamanhoDaGrade);
    const z = zDaCelula(Math.floor(k / LODO.tamanhoDaGrade));
    if (x > x0 && x < x1 && z > z0 && z < z1 && (lodo.casas[k] ?? 0) > 0) n++;
  }
  return n;
}

function andarEsfregando(estado: EstadoDoJogo, segundos: number): void {
  for (const pose of [estado.jogador, estado.jogadorAnterior])
    Object.assign(pose, { x: 0, y: 0, z: 13, giro: 0, inclinacao: -0.5 });
  for (let t = 0; t < segundos; t += PASSO)
    passo(estado, [{ type: 'usar' }, { type: 'andar', x: 0, y: 1 }], PASSO);
}

describe.each([
  ['fraco na lama mais grossa', 5, 0, 7],
  ['forte na mais fina', 8, 12, 0],
] as const)('%s', (_nome, tamanho, forca, zona) => {
  it('uma passada de 5 m não deixa nenhuma casa suja na faixa', () => {
    const estado = chaoCheio(tamanho, forca, zona);
    andarEsfregando(estado, 4.5);
    const cabeca = estado.ferramentaDoChao;
    const meia = 0.5;
    expect(13 - cabeca.z).toBeGreaterThan(6.5);
    expect(sujasEm(estado, -meia, meia, cabeca.z, cabeca.z + 5)).toBe(0);
  });
});

/** Uma passada reta no sentido de z, com a lâmina de frente. */
function passada(x: number, larguraEmMetros: number, giro = 0): Traco {
  const [sin, cos] = [Math.sin(giro), Math.cos(giro)];
  return {
    ...{ deX: x * cos, deZ: 2 - x * sin, paraX: x * cos + 5 * sin, paraZ: 2 - x * sin + 5 * cos },
    ...{ larguraEmMetros, giro, strength: 1, dtEmSegundos: PASSO },
  };
}

function lembrar(estado: EstadoDoJogo, traco: Traco): void {
  for (let t = 0; t <= 1; t += 0.05)
    lembrarLugar(
      estado.ferramentaDoChao.rastro,
      traco.deX + (traco.paraX - traco.deX) * t,
      traco.deZ + (traco.paraZ - traco.deZ) * t,
      traco.larguraEmMetros / 2,
    );
}

/** Deixa o tempo correr sem ninguém limpar. */
function esperar({ lodo, alvos, ferramentaDoChao }: EstadoDoJogo, segundos: number): void {
  for (let t = 0; t < segundos; t += PASSO)
    escorrerFiapos(lodo, alvos, ferramentaDoChao.rastro, PASSO);
}

it.each([0, 0.4, Math.PI / 4])(
  'a falha de 10 cm entre duas passadas some em 1 segundo (%s)',
  (giro) => {
    const estado = chaoCheio(5, 8);
    for (const lado of [-0.65, 0.65]) {
      const traco = passada(lado, 1.2, giro);
      apagar(estado.lodo, estado.alvos, traco, []);
      lembrar(estado, traco);
    }
    esperar(estado, 1.05);
    let sujas = 0;
    for (let longe = 0.3; longe < 4.7; longe += 0.05)
      for (let lado = -0.5; lado < 0.5; lado += 0.05) {
        const x = lado * Math.cos(giro) + longe * Math.sin(giro);
        const z = 2 - lado * Math.sin(giro) + longe * Math.cos(giro);
        if (temLodoEm(estado.lodo, x, z)) sujas += 1;
      }
    expect(sujas).toBe(0);
  },
);

it('a tira larga fica, e a que ninguém tocou nos últimos segundos também', () => {
  const larga = chaoCheio(5, 8);
  for (const lado of [-0.95, 0.95]) {
    apagar(larga.lodo, larga.alvos, passada(lado, 1.2), []);
    lembrar(larga, passada(lado, 1.2));
  }
  const antes = sujasEm(larga, -0.2, 0.2, 2.5, 6.5);
  esperar(larga, 1.05);
  expect(antes).toBeGreaterThan(50);
  expect(sujasEm(larga, -0.2, 0.2, 2.5, 6.5)).toBe(antes);

  const antiga = chaoCheio(5, 8);
  lembrar(antiga, passada(0, 1.2));
  esperar(antiga, 6);
  for (const lado of [-0.65, 0.65]) apagar(antiga.lodo, antiga.alvos, passada(lado, 1.2), []);
  const parada = sujasEm(antiga, -0.2, 0.2, 2.5, 6.5);
  esperar(antiga, 1.05);
  expect(sujasEm(antiga, -0.2, 0.2, 2.5, 6.5)).toBe(parada);
});

it('a lama paga o mesmo saindo na passada ou escorrendo', () => {
  const ganhar = (fraco: boolean): number => {
    const estado = chaoCheio(8, fraco ? 0 : 12);
    const antes = estado.dinheiro + estado.ferramentaDoChao.restoDoDinheiro;
    andarEsfregando(estado, 3);
    const { restante, total } = estado.lodo;
    const saiu = (total[0] ?? 0) - (restante[0] ?? 0);
    return (estado.dinheiro + estado.ferramentaDoChao.restoDoDinheiro - antes) / saiu;
  };
  expect(ganhar(true) / ganhar(false)).toBeCloseTo(1, 1);
});

it('a força vira passo, entre 60% e o normal', () => {
  const partes = [0, 4, 8, 12, 20].map((forca) => parteDoPassoNaLama(chaoCheio(7, forca), 522));
  expect(partes[0]).toBe(0.6);
  expect(partes[4]).toBe(1);
  for (let n = 1; n < partes.length; n++)
    expect(partes[n] ?? 0).toBeGreaterThanOrEqual(partes[n - 1] ?? 1);
});

it('a lama que sai de baixo do monte que murchou já pode ser limpa', () => {
  const estado = montarEstado({ areas: 0 });
  const monte = estado.alvos.find((alvo) => alvo.tipo === 'pile');
  if (!monte) throw new Error('sem monte');
  const limpar = (): number => {
    const traco = { ...{ deX: monte.x, deZ: monte.z, paraX: monte.x, paraZ: monte.z }, giro: null };
    const forte = { ...traco, larguraEmMetros: 2.2, strength: 1e9, dtEmSegundos: 5 };
    apagar(estado.lodo, estado.alvos, forte, []);
    return sujasEm(estado, monte.x - 0.7, monte.x + 0.7, monte.z - 0.7, monte.z + 0.7);
  };
  const cheio = limpar();
  monte.pecasRestantes = 1;
  const murcho = limpar();
  monte.pecasRestantes = 0;
  expect(cheio).toBeGreaterThan(murcho);
  expect(murcho).toBeGreaterThan(0);
  expect(limpar()).toBe(0);
});

it('a onda enche em uns 4 metros, segura até 15% e se desfaz ao soltar', () => {
  const estado = chaoCheio(8, 12);
  const { onda } = estado.ferramentaDoChao;
  andarEsfregando(estado, 0.4);
  expect(onda.cheia).toBeLessThan(0.9);
  andarEsfregando(estado, 1.5);
  expect(onda.cheia).toBe(1);
  expect(parteDoPassoLimpando(estado)).toBeCloseTo(0.85, 5);
  passo(estado, [], PASSO);
  expect(onda.cheia).toBe(0);
  expect(onda.desfeitas).toBeGreaterThan(0);
});

it.each([
  [0.15, true],
  [0.4, false],
])('com o Escovão de 2,4 m, a tira de %f da largura escorre: %s', (parte, escorre) => {
  const estado = chaoCheio(9, 12);
  const largura = 2.4;
  const lado = (largura * (1 + parte)) / 2;
  for (const x of [-lado, lado]) {
    apagar(estado.lodo, estado.alvos, passada(x, largura), []);
    lembrar(estado, passada(x, largura));
  }
  const meia = (largura * parte) / 2;
  const antes = sujasEm(estado, -meia, meia, 3.5, 5.5);
  esperar(estado, 1.05);
  expect(antes).toBeGreaterThan(30);
  expect(sujasEm(estado, -meia, meia, 3.5, 5.5)).toBe(escorre ? 0 : antes);
});
