// O cartão fala da área em que a pessoa está, e a história não trava num resto de sujeira.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { atualizarMissoes } from '#regras/missoes/missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { restaurarEstado } from '#regras/partida/partida-salva';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const PASSO = 1 / 60;

function esperar(estado: EstadoDoJogo, segundos: number): EventoDoJogo[] {
  const eventos: EventoDoJogo[] = [];
  for (let n = 0; n < Math.round(segundos / PASSO); n++) {
    const doPasso: EventoDoJogo[] = [];
    atualizarMissoes(estado, [], PASSO, doPasso);
    eventos.push(...doPasso);
  }
  return eventos;
}

const indiceDa = (estado: EstadoDoJogo, id: string): number =>
  dadosDe(estado).areas.findIndex((area) => area.id === id);

function irPara(estado: EstadoDoJogo, area: number): void {
  const [x, z] = dadosDe(estado).centrosDaArea[area] ?? [0, 0];
  Object.assign(estado.jogador, { x, z });
}

function sujar(estado: EstadoDoJogo, area: number, parte: number): void {
  const pecasRestantes = (dadosDe(estado).totaisDaArea[area] ?? 0) * parte;
  estado.areas[area] = { pecasRestantes, alvosRestantes: 5, done: false };
}

function terminar(estado: EstadoDoJogo, area: number): void {
  estado.areas[area] = { pecasRestantes: 0, alvosRestantes: 0, done: true };
  estado.reabertura.consertado[area] = true;
}

it('Garrafas em 98% e trabalho em Metal: o cartão fala de Metal', () => {
  const estado = montarEstado({ areas: 2, consertos: [0, 1] });
  const garrafas = indiceDa(estado, 'bottles');
  const metal = indiceDa(estado, 'metal');
  irPara(estado, garrafas);
  sujar(estado, garrafas, 0.02);
  esperar(estado, 1);
  expect(estado.missoes.aqui?.indice).toBe(garrafas);
  expect(estado.missoes.principal?.indice).toBe(garrafas + 1);
  irPara(estado, metal);
  esperar(estado, 2.5);
  expect(estado.missoes.aqui?.indice).toBe(garrafas);
  esperar(estado, 1);
  expect(estado.missoes.aqui?.indice).toBe(metal);
});

it('na divisa, ir e voltar não troca a linha', () => {
  const estado = montarEstado({});
  irPara(estado, 0);
  esperar(estado, 1);
  for (let n = 0; n < 10; n++) {
    irPara(estado, 1);
    esperar(estado, 2);
    irPara(estado, 0);
    esperar(estado, 0.5);
    expect(estado.missoes.aqui?.indice).toBe(0);
  }
});

it('fechar o 4 antes do 3 mostra o 3 com o que falta, e cada aviso sai uma vez', () => {
  const estado = montarEstado({ areas: 2, consertos: [0, 1] });
  esperar(estado, 1);
  expect(estado.missoes.principal?.indice).toBe(2);
  sujar(estado, 2, 0.4);
  terminar(estado, 3);
  const prontos = esperar(estado, 5).filter(({ type }) => type === 'capituloPronto');
  expect(prontos).toHaveLength(1);
  expect(estado.missoes.principal?.indice).toBe(2);
  expect(estado.missoes.principal?.passos[0]?.falta).toBe(40);
  terminar(estado, 2);
  const depois = esperar(estado, 5).filter(({ type }) => type === 'capituloPronto');
  expect(depois).toHaveLength(1);
  expect(estado.missoes.principal?.indice).toBe(4);
});

it('o conserto que já está na linha de cima não aparece como o de perto', () => {
  const estado = montarEstado({ limpo: 72, areas: 5, dinheiro: 5000 });
  for (let area = 0; area < 5; area++) {
    irPara(estado, area);
    esperar(estado, 7);
    const { aqui, principal, perto } = estado.missoes;
    for (const missao of [aqui, principal]) {
      const daVez = missao?.passos[missao.passoAtual];
      if (daVez?.tipo === 'repair') expect(perto?.id).not.toBe(`repair/plaza/${daVez.indice}`);
    }
  }
});

it('a partida do lote 17 abre no capítulo certo, sem festa', () => {
  const texto = readFileSync('testes/partidas-antigas/lote-17-meio.json', 'utf8');
  const retrato = interpretarSalvamento(texto, LIMITES);
  if (!retrato) throw new Error('a partida do lote 17 não abriu');
  const estado = restaurarEstado(retrato);
  const eventos = esperar(estado, 2);
  expect(eventos.filter(({ type }) => type === 'capituloPronto')).toHaveLength(0);
  const { principal, capitulosPagos } = estado.missoes;
  expect(principal?.tipo).toBe('chapter');
  expect(capitulosPagos).not.toContain(principal?.id);
  expect(principal?.passos[0]?.falta).toBeGreaterThan(5);
});
