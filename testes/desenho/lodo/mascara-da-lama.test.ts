// A máscara fina da lama mostra o mesmo que a grade das regras, com a beirada reta.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { LODO } from '#configuracao/lodo/lodo';
import { CANAIS } from '#configuracao/lodo/mascara-da-lama';
import { criarMascara, type MascaraDaLama } from '#desenho/lodo/mascara/mascara-da-lama';
import { interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { apagar } from '#regras/lodo/apagar-lodo';
import { pegarLodoLimpo, temLodoEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { restaurarEstado } from '#regras/partida/partida-salva';
import { sorteioEm } from '#regras/partida/sorteio';

const CASAS = LODO.tamanhoDaGrade;
const nada = (): void => undefined;

/** Uma passada nas regras e na máscara, em passos de 14 cm, como a 30 quadros. */
function passar(
  estado: EstadoDoJogo,
  mascara: MascaraDaLama,
  de: readonly [number, number],
  para: readonly [number, number],
  larguraEmMetros: number,
): void {
  const passos = Math.ceil(Math.hypot(para[0] - de[0], para[1] - de[1]) / 0.14);
  const em = (n: number, eixo: 0 | 1) => de[eixo] + ((para[eixo] - de[eixo]) * n) / passos;
  for (let n = 0; n < passos; n++) {
    const pincelada = { deX: em(n, 0), deZ: em(n, 1), paraX: em(n + 1, 0), paraZ: em(n + 1, 1) };
    const giro = Math.atan2(para[0] - de[0], para[1] - de[1]);
    const traco = { ...pincelada, larguraEmMetros, giro, strength: 1, dtEmSegundos: 1 / 30 };
    apagar(estado.lodo, estado.alvos, traco, []);
    mascara.pintar(traco, estado.lodo, estado.alvos);
    mascara.corrigir(estado.lodo.casas, estado.lodo.version, 1 / 60, nada);
  }
}

/** A espessura na máscara, de 0 a 255, num ponto do mundo. */
function ler(mascara: MascaraDaLama, x: number, z: number): number {
  const porMetro = mascara.lado / LODO.metros;
  const coluna = Math.floor((x - LODO.xDaOrigem) * porMetro);
  const linha = Math.floor((z - LODO.zDaOrigem) * porMetro);
  return mascara.dados[(linha * mascara.lado + coluna) * CANAIS] ?? 0;
}

/** Quantas casas as duas veem do mesmo jeito: suja ou limpa. */
function parteQueConcorda(estado: EstadoDoJogo, mascara: MascaraDaLama): number {
  let iguais = 0;
  const casaEmMetros = LODO.metros / CASAS;
  for (let k = 0; k < CASAS * CASAS; k++) {
    const x = LODO.xDaOrigem + ((k % CASAS) + 0.5) * casaEmMetros;
    const z = LODO.zDaOrigem + (Math.floor(k / CASAS) + 0.5) * casaEmMetros;
    if (ler(mascara, x, z) > 127 === (estado.lodo.casas[k] ?? 0) > 127) iguais++;
  }
  return iguais / (CASAS * CASAS);
}

describe.each([512, 1024, 2048])('máscara de %s pontos', (lado) => {
  it('depois de 200 passadas ao acaso concorda com a grade em 98% das casas', () => {
    const estado = montarEstado({ areas: 0 });
    const mascara = criarMascara(lado);
    mascara.montar(estado.lodo.casas);
    let sorteado = 0;
    const sortear = (): number => sorteioEm(18, sorteado++);
    const ponto = (): readonly [number, number] => [sortear() * 34 - 17, sortear() * 34 - 21];
    for (let n = 0; n < 200; n++) {
      const [x, z] = ponto();
      const giro = sortear() * Math.PI * 2;
      const para = [x + Math.sin(giro) * 3, z + Math.cos(giro) * 3] as const;
      passar(estado, mascara, [x, z], para, 0.55 + sortear() * 2);
    }
    expect(estado.lodo.casas.filter((valor) => valor === 0).length).toBeGreaterThan(20_000);
    expect(parteQueConcorda(estado, mascara)).toBeGreaterThan(0.98);
  }, 20_000);
});

it('a beirada de uma passada torta sai reta e na largura certa', () => {
  const estado = montarEstado({ areas: 0 });
  for (const alvo of estado.alvos) alvo.pecasRestantes = 0;
  const mascara = criarMascara(2048);
  mascara.montar(estado.lodo.casas);
  const giro = 0.35;
  const [sin, cos] = [Math.sin(giro), Math.cos(giro)];
  passar(estado, mascara, [-2, 4], [-2 + sin * 6, 4 + cos * 6], 1.2);
  const beiradas: number[] = [];
  for (let longe = 1; longe < 5; longe += 0.05)
    for (const lado of [-1, 1]) {
      // Onde a regra fechou o bloco quase limpo, a beirada anda junto: não é passada.
      const sujoEm = (fora: number) =>
        temLodoEm(
          estado.lodo,
          -2 + sin * longe + lado * cos * fora,
          4 + cos * longe - lado * sin * fora,
        );
      if (![0.68, 0.72, 0.8, 0.9].every(sujoEm)) continue;
      let fora = 0;
      while (
        ler(mascara, -2 + sin * longe + lado * cos * fora, 4 + cos * longe - lado * sin * fora) <
        128
      )
        fora += 0.005;
      beiradas.push(fora);
    }
  expect(beiradas.length).toBeGreaterThan(100);
  // A ponta da borracha fica a 60 cm do meio: a beirada nunca foge 3 cm disso.
  expect(Math.min(...beiradas)).toBeGreaterThan(0.57);
  expect(Math.max(...beiradas)).toBeLessThan(0.63);
});

it('o que sai sem o Escovão some da tela em menos de meio segundo', () => {
  const estado = montarEstado({ areas: 0 });
  const mascara = criarMascara(1024);
  mascara.montar(estado.lodo.casas);
  const antes = ler(mascara, 0, 8);
  for (let k = 0; k < CASAS * CASAS; k++) if (estado.lodo.zonas[k] === 0) estado.lodo.casas[k] = 0;
  const limpas: number[] = [];
  for (let n = 0; n < 60; n++)
    mascara.corrigir(estado.lodo.casas, 99, 1 / 60, (k) => limpas.push(k));
  expect(antes).toBe(255);
  expect(ler(mascara, 0, 8)).toBe(0);
  expect(new Set(limpas).size).toBe(limpas.length);
  expect(limpas.length).toBeGreaterThan(5000);
});

it('a passada não cria nada na memória', () => {
  const estado = montarEstado({ areas: 0 });
  const mascara = criarMascara(1024);
  mascara.montar(estado.lodo.casas);
  const pincelada = { deX: 0, deZ: 8, paraX: 0, paraZ: 8, larguraEmMetros: 1.2, giro: 0 };
  const andar = (quadros: number): void => {
    for (let n = 0; n < quadros; n++) {
      pincelada.deX = pincelada.paraX;
      pincelada.paraX = ((n % 100) - 50) * 0.05;
      mascara.pintar(pincelada, estado.lodo, estado.alvos);
    }
  };
  andar(1500);
  // A do meio de cinco medidas: o Node também usa a memória, mas não em todas as vezes.
  const medidas = Array.from({ length: 5 }, () => {
    const antes = process.memoryUsage().heapUsed;
    andar(500);
    return process.memoryUsage().heapUsed - antes;
  }).sort((a, b) => a - b);
  // Menos de 1 KB por quadro: só o retângulo e a conta da vez.
  expect(medidas[2]).toBeLessThan(500_000);
});

/** Quanto do lodo cada partida mostrava limpo na marca `antes-do-lote-18`. */
const LIMPO_ANTES = [
  ['lote-10-comeco', 0.059526],
  ['lote-10-meio', 0.246067],
  ['lote-10-quase-fim', 0.448482],
  ['lote-8-comeco', 0.060085],
  ['lote-8-meio', 0.245849],
  ['lote-8-quase-fim', 0.448662],
  ['lote-9-comeco', 0.059533],
  ['lote-9-meio', 0.24623],
  ['lote-9-quase-fim', 0.448658],
] as const;

it.each(LIMPO_ANTES)('%s abre com a mesma limpeza de antes', (nome, limpo) => {
  const texto = readFileSync(`testes/partidas-antigas/${nome}.json`, 'utf8');
  const retrato = interpretarSalvamento(texto, LIMITES);
  if (!retrato) throw new Error('A partida não abriu');
  const estado = restaurarEstado(retrato);
  const mascara = criarMascara(1024);
  mascara.montar(estado.lodo.casas);
  expect(pegarLodoLimpo(estado.lodo)).toBeCloseTo(limpo, 5);
  expect(parteQueConcorda(estado, mascara)).toBeGreaterThan(0.98);
});
