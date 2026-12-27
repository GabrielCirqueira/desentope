// O prêmio do capítulo sai por partes, soma o mesmo de antes e nunca é pago duas vezes.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { CAPITULO } from '#configuracao/missoes/capitulos';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { atualizarMissoes } from '#regras/missoes/missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';

const RITMO = 700;
const INTEIRO = RITMO * CAPITULO.premioEmSegundos;

function rodar(estado: EstadoDoJogo): EventoDoJogo[] {
  const eventos: EventoDoJogo[] = [];
  for (let n = 0; n < 3; n++) atualizarMissoes(estado, [], 1, eventos);
  return eventos.filter(({ type }) => type === 'objetivoPago' || type === 'capituloPronto');
}

function comecar(): EstadoDoJogo {
  const estado = montarEstado({});
  estado.reabertura.taxaDaRenda = RITMO;
  rodar(estado);
  return estado;
}

/** Só falta o ralo; depois, o ralo; depois, o conserto. */
const OBJETIVOS: readonly ((estado: EstadoDoJogo, area: number) => void)[] = [
  (estado, area) => {
    estado.areas[area] = { pecasRestantes: 1, alvosRestantes: 1, done: false };
  },
  (estado, area) => {
    estado.areas[area] = { pecasRestantes: 0, alvosRestantes: 0, done: true };
  },
  (estado, area) => {
    estado.reabertura.consertado[area] = true;
  },
];

function reabrir(estado: EstadoDoJogo): EstadoDoJogo {
  const lido = interpretarSalvamento(empacotarSalvamento(tirarRetrato(estado)), LIMITES);
  const volta = lido && restaurarEstado(lido);
  if (!volta) throw new Error('a partida não abriu');
  volta.reabertura.taxaDaRenda = RITMO;
  return volta;
}

it.each([0, 1, 2, 3, 4, 5, 6, 7])('capítulo %i: as partes somam o prêmio inteiro', (area) => {
  const estado = comecar();
  const partes: number[] = [];
  for (const terminar of OBJETIVOS) {
    const antes = estado.dinheiro;
    terminar(estado, area);
    rodar(estado);
    partes.push(estado.dinheiro - antes);
  }
  expect(partes.reduce((a, b) => a + b)).toBe(INTEIRO);
  expect(Math.min(...partes)).toBeGreaterThan(0);
  expect(partes.at(-1)).toBeLessThanOrEqual(INTEIRO * CAPITULO.maximoDoUltimo);
});

it('com o ritmo subindo, o último ainda fica no limite', () => {
  const estado = comecar();
  OBJETIVOS[0]?.(estado, 0);
  OBJETIVOS[1]?.(estado, 0);
  rodar(estado);
  estado.reabertura.taxaDaRenda = RITMO * 10;
  const antes = estado.dinheiro;
  OBJETIVOS[2]?.(estado, 0);
  rodar(estado);
  expect(estado.dinheiro - antes).toBeLessThanOrEqual(INTEIRO * 10 * CAPITULO.maximoDoUltimo);
});

it('salvar e abrir no meio do capítulo não paga duas vezes', () => {
  let estado = comecar();
  const inicio = estado.dinheiro;
  for (const terminar of OBJETIVOS) {
    terminar(estado, 0);
    rodar(estado);
    estado = reabrir(estado);
    expect(rodar(estado)).toHaveLength(0);
  }
  expect(estado.dinheiro - inicio).toBe(INTEIRO);
});

it('partida do lote 17 no meio de um capítulo só recebe pelo que falta', () => {
  const texto = readFileSync('testes/partidas-antigas/lote-17-meio.json', 'utf8');
  const lido = interpretarSalvamento(texto, LIMITES);
  if (!lido) throw new Error('a partida antiga não abriu');
  const estado = restaurarEstado(lido);
  const antes = estado.dinheiro;
  expect(rodar(estado)).toHaveLength(0);
  expect(estado.dinheiro).toBe(antes);
});
