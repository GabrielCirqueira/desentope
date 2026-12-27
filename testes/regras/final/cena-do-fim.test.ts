// A cena do fim da praça: dura pouco, pular dá no mesmo e fechar no meio não perde nada.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { FINAL } from '#configuracao/final/cena-final';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { MORADORES } from '#configuracao/moradores/moradores';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { pegarResumoDaPraca, pegarSobraDaPraca } from '#regras/final/resumo-da-praca';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '../../apoio/passo-vigiado';

const DT = 0.05;

function comecarCena(): EstadoDoJogo {
  const estado = montarEstado({ regiao: 'plaza', areas: AREAS.length });
  estado.finale = { etapa: 'draining', segundos: 0 };
  return estado;
}

/** Roda até a cena acabar. Devolve quanto demorou e o que avisou. */
function rodar(estado: EstadoDoJogo, pularEm: number): { segundos: number; tipos: string[] } {
  const tipos: string[] = [];
  let segundos = 0;
  while (estado.finale.etapa === 'draining' && segundos < 60) {
    const acoes = segundos >= pularEm ? [{ type: 'pularFinal' } as const] : [];
    const eventos: readonly EventoDoJogo[] = passo(estado, acoes, DT);
    tipos.push(...eventos.map(({ type }) => type));
    segundos += DT;
  }
  return { segundos, tipos };
}

/** O que importa depois da cena; a água segue descendo sozinha até o nível dela. */
const resultado = (estado: EstadoDoJogo) => ({
  final: estado.finale,
  dinheiro: Math.floor(estado.dinheiro),
  areas: estado.areas.map(({ done: pronta }) => pronta),
  regioes: [...estado.regioesAbertas],
  sobra: pegarSobraDaPraca(estado),
  lama: estado.lodo.restante.reduce((soma, zona) => soma + zona, 0),
  pecas: pegarResumoDaPraca(estado).pecas,
});

it('a água escoa em 8 segundos, com os quatro moradores na praça', () => {
  const estado = comecarCena();
  expect(MORADORES.some(({ id }) => poseDoMorador(estado, id))).toBe(false);
  estado.finale.segundos = FINAL.raloEmSegundos / 2;
  expect(MORADORES.every(({ id }) => poseDoMorador(estado, id))).toBe(true);
  estado.finale.segundos = 0;
  const { segundos, tipos } = rodar(estado, Number.POSITIVE_INFINITY);
  expect(segundos).toBeLessThanOrEqual(8.2);
  expect(tipos.filter((tipo) => tipo === 'finalAcabou')).toHaveLength(1);
  expect(resultado(estado).lama).toBe(0);
});

it('pular em qualquer momento deixa a praça igual a quem viu até o fim', () => {
  const inteira = comecarCena();
  rodar(inteira, Number.POSITIVE_INFINITY);
  for (const quando of [0, 0.5, 2, 4, 7.5]) {
    const pulada = comecarCena();
    const { tipos } = rodar(pulada, quando);
    expect(tipos).toContain('finalAcabou');
    expect(resultado(pulada)).toEqual(resultado(inteira));
  }
});

it('a partida fechada no meio da cena abre depois dela', () => {
  const estado = comecarCena();
  for (let i = 0; i < 40; i++) passo(estado, [], DT);
  const aberta = restaurarEstado(tirarRetrato(estado));
  const tipos = passo(aberta, [], DT).map(({ type }) => type);
  expect(tipos).toContain('finalAcabou');
  expect(aberta.finale.etapa).toBe('done');
});

it('na praça pronta não sobra água, e a placa diz o que ainda dá para fazer', () => {
  const estado = comecarCena();
  expect(pegarSobraDaPraca(estado)).toBeNull();
  rodar(estado, 0);
  for (let i = 0; i < 400; i++) passo(estado, [], DT);
  expect(pegarAguaDaPracaEmMetros(estado)).toBeLessThanOrEqual(0.06);
  const antes = pegarSobraDaPraca(estado)?.lojas ?? 0;
  expect(antes).toBeGreaterThan(0);
  estado.reabertura.shopOpen[0] = true;
  expect(pegarSobraDaPraca(estado)?.lojas).toBe(antes - 1);
});
