// O aluguel rende o mesmo de antes, sem o "+$1" a cada passada.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LOJA, LOJAS } from '#configuracao/reabertura/lojas';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { aluguelPorMinuto, atualizarAluguel } from '#regras/reabertura/aluguel-das-lojas';
import { pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const PASSO = 0.1;
const MINUTOS = 20;
/** Quanto se fica diante de cada porta, andando de uma para a outra. */
const PARADA_EM_SEGUNDOS = 9;

function passear() {
  const estado = montarEstado({ areas: 8, lojas: LOJAS.map((_, indice) => indice) });
  estado.dinheiro = 0;
  estado.reabertura.aluguelEmSegundos = [];
  const eventos: EventoDoJogo[] = [];
  // A conta de antes: recebia assim que juntasse $1.
  const juntado = LOJAS.map(() => 0);
  let antes = 0;
  for (let n = 0; n < (MINUTOS * 60) / PASSO; n++) {
    const porta = Math.floor((n * PASSO) / PARADA_EM_SEGUNDOS) % LOJAS.length;
    Object.assign(estado.jogador, pontoDaPorta(dadosDe(estado), porta));
    atualizarAluguel(estado, PASSO, eventos);
    for (const indice of LOJAS.keys()) juntado[indice] = (juntado[indice] ?? 0) + PASSO;
    const aqui = LOJAS[porta];
    if (!aqui) continue;
    const pago = Math.floor(((juntado[porta] ?? 0) / 60) * aluguelPorMinuto(aqui));
    if (pago <= 0) continue;
    antes += pago;
    juntado[porta] = 0;
  }
  return { estado, eventos, antes };
}

it('em 20 minutos, o total recebido é o de antes, com até 3% de diferença', () => {
  const { estado, antes } = passear();
  expect(Math.abs(estado.dinheiro / antes - 1)).toBeLessThanOrEqual(0.03);
});

it('nenhum aviso com menos de 1 minuto juntado, nem de $1', () => {
  const { eventos } = passear();
  expect(eventos.length).toBeGreaterThan(0);
  for (const evento of eventos) {
    if (evento.type !== 'aluguelPago') continue;
    const loja = LOJAS[evento.indice];
    if (!loja) throw new Error('loja que não existe');
    const minutos = evento.dinheiro / aluguelPorMinuto(loja);
    // O arredondamento para baixo tira no máximo $1 do que juntou.
    expect(minutos + 1 / aluguelPorMinuto(loja)).toBeGreaterThanOrEqual(
      LOJA.aluguelMinimoEmMinutos,
    );
    expect(evento.dinheiro).toBeGreaterThanOrEqual(LOJA.aluguelMinimoEmDinheiro);
  }
});
