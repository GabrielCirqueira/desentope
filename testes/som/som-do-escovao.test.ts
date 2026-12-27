// A nota do bloco toca com a luz, e o Escovão nunca passa de 8 sons ao mesmo tempo.
import { Scene } from 'three';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import type { NomeDoSom } from '#configuracao/som/sons';
import { criarBrilhoDoBloco } from '#desenho/lodo/brilho-do-bloco';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { passo } from '#regras/partida/passo';
import { criarSomDoEscovao } from '#som/lugar/escovao';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

const PASSO = TEMPOS.passoEmSegundos;
const DURACAO = 1.2;
let agora = 0;

beforeEach(() => {
  agora = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => agora);
});
afterEach(() => vi.restoreAllMocks());

/** Um motor de mentira que conta quantos sons estão no ar. */
function criarMotor() {
  const continuos = new Set<NomeDoSom>();
  const fins: number[] = [];
  const tocados: { nome: NomeDoSom; tom: number }[] = [];
  const parcial: Partial<MotorDoAudio> = {
    duracaoEmSegundos: () => DURACAO,
    tocar(nome, _volume, _atraso, tom = 1) {
      tocados.push({ nome, tom });
      fins.push(agora + (DURACAO / tom) * 1000);
    },
    somContinuo(nome, em) {
      if (em) continuos.add(nome);
      else continuos.delete(nome);
    },
  };
  const noAr = (): number => continuos.size + fins.filter((fim) => fim > agora).length;
  return { audio: parcial as MotorDoAudio, tocados, noAr };
}

it('20 segundos limpando: nota e luz no mesmo quadro, e no máximo 8 sons', () => {
  const estado = montarEstado({
    areas: 0,
    niveis: { size: 9, strength: 12, speed: 4, backpack: 9 },
    mao: 'scrubber',
  });
  for (const alvo of estado.alvos) alvo.pecasRestantes = 0;
  const { audio, tocados, noAr } = criarMotor();
  const som = criarSomDoEscovao(audio);
  const cena = new Scene();
  const brilho = criarBrilhoDoBloco(cena);
  const luzAcesa = (): boolean => cena.children.some((malha) => malha.visible);
  let blocos = 0;
  let maisSons = 0;
  for (let t = 0; t < 20; t += PASSO) {
    agora = t * 1000;
    const eventos: EventoDoJogo[] = passo(
      estado,
      [{ type: 'usar' }, { type: 'andar', x: 0, y: Math.floor(t / 4) % 2 === 0 ? 1 : -1 }],
      PASSO,
    );
    const antes = tocados.length;
    for (const evento of eventos) {
      som.reagir(evento);
      brilho.reagir(evento, estado);
    }
    const notas = tocados.slice(antes).filter(({ nome }) => nome === 'blockClean');
    brilho.atualizar(PASSO);
    som.atualizar(estado, true, PASSO);
    if (notas.length > 0) expect(luzAcesa()).toBe(true);
    if (eventos.some(({ type }) => type === 'blocoLimpo')) blocos += 1;
    maisSons = Math.max(maisSons, noAr());
  }
  expect(blocos).toBeGreaterThan(3);
  expect(tocados.some(({ nome }) => nome === 'blockClean')).toBe(true);
  expect(maisSons).toBeLessThanOrEqual(8);
});

it('blocos seguidos sobem de nota e param na oitava', () => {
  const { audio, tocados } = criarMotor();
  const som = criarSomDoEscovao(audio);
  for (let nota = 0; nota < 8; nota++) {
    agora += 1300;
    som.reagir({ type: 'blocoLimpo', x: 0, z: 0, nota });
  }
  const tons = tocados.map(({ tom }) => tom);
  expect(tons).toHaveLength(8);
  expect([...tons].sort((a, b) => a - b)).toEqual(tons);
});
