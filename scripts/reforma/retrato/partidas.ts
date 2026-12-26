// As partidas do retrato: o robô joga e, a cada minuto de jogo, fica o resumo do arquivo salvo.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { LIMITS } from '#aplicacao/partida/armazenamento';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { BOT_TOOL_ORDER } from '#configuracao/partida/metas-de-ritmo';
import { parseSave, serializeSave } from '#plataforma/partida-salva/conferir';
import type { GameState } from '#regras/partida/estado';
import { restoreState, takeSnapshot } from '#regras/partida/partida-salva';
import { vigiarPassos } from '../../../testes/apoio/passo-vigiado.ts';
import { buyAtRandom, buyWell } from '../../../testes/robo/estrategias.ts';
import { playCity, playGame } from '../../../testes/robo/robo.ts';
import type { Route } from '../../../testes/robo/rotas.ts';

const PASTA_DAS_ANTIGAS = 'testes/partidas-antigas';
const MINUTOS_DA_ANTIGA = 10;
const LETRAS_DO_RESUMO = 16;

/** As mesmas de `scripts/ordens.ts`, copiadas para o retrato não mudar com ele. */
const ORDENS: readonly (readonly GariToolId[])[] = [
  ['rake', 'grabber', 'shovel', 'hook', 'hose', 'axe', 'sledgehammer'],
  ['shovel', 'hook', 'hose', 'rake', 'grabber', 'axe', 'sledgehammer'],
  ['sledgehammer', 'axe', 'hose', 'hook', 'shovel', 'grabber', 'rake'],
  ['hook', 'shovel', 'rake', 'hose', 'grabber', 'sledgehammer', 'axe'],
  ['hose', 'rake', 'hook', 'grabber', 'shovel', 'axe', 'sledgehammer'],
];

/** Na praça sozinha, uma semente para cada caminho do robô. */
const PRACAS: readonly { semente: number; rota: Route; tudo: boolean; aoAcaso: boolean }[] = [
  { semente: 4, rota: 'easy', tudo: false, aoAcaso: false },
  { semente: 5, rota: 'random', tudo: true, aoAcaso: false },
  { semente: 6, rota: 'expensive', tudo: false, aoAcaso: false },
  { semente: 7, rota: 'random', tudo: false, aoAcaso: true },
  { semente: 8, rota: 'easy', tudo: true, aoAcaso: true },
];

const ANTIGAS = [8, 9, 10].flatMap((lote) =>
  ['comeco', 'meio', 'quase-fim'].map((momento) => `lote-${lote}-${momento}`),
);

const SEMENTES_DA_CIDADE = [1, 2, 3];

const resumir = (texto: string): string =>
  createHash('sha256').update(texto).digest('hex').slice(0, LETRAS_DO_RESUMO);

const textoSalvo = (estado: GameState): string => serializeSave(takeSnapshot(estado));

/** Uma linha por minuto: o resumo do arquivo salvo e quantos acontecimentos houve até ali. */
function anotarMinutos(): string[] {
  const linhas: string[] = [];
  let minutoAnterior = -1;
  let total = 0;
  vigiarPassos((estado, acontecimentos) => {
    total += acontecimentos;
    const minuto = Math.floor(estado.playSeconds / 60);
    if (minuto === minutoAnterior) return;
    minutoAnterior = minuto;
    linhas.push(`${minuto} ${resumir(textoSalvo(estado))} ${total}`);
  });
  return linhas;
}

function jogar(partida: () => GameState): string[] {
  const linhas = anotarMinutos();
  const estado = partida();
  linhas.push(`fim ${resumir(textoSalvo(estado))}`);
  return linhas;
}

class TempoEsgotado extends Error {}

/** Abre a partida antiga, joga 10 minutos e guarda como ela ficou. */
function jogarAntiga(nome: string): string[] {
  const guardada = parseSave(readFileSync(`${PASTA_DAS_ANTIGAS}/${nome}.json`, 'utf8'), LIMITS);
  if (!guardada) throw new Error(`A partida antiga ${nome} não abriu`);
  const aberta = restoreState(guardada);
  const linhas = [`aberta ${resumir(textoSalvo(aberta))}`];
  const ate = aberta.playSeconds + MINUTOS_DA_ANTIGA * 60;
  let ultima = aberta;
  vigiarPassos((estado) => {
    ultima = estado;
    if (estado.playSeconds >= ate) throw new TempoEsgotado();
  });
  const continuar = (nova: GameState): void => {
    Object.assign(nova, aberta);
  };
  try {
    playGame(buyWell, aberta.seed, 'easy', false, continuar, BOT_TOOL_ORDER);
  } catch (erro) {
    if (!(erro instanceof TempoEsgotado)) throw erro;
  }
  linhas.push(`jogada ${resumir(textoSalvo(ultima))}`);
  return linhas;
}

export const PARTIDAS: Readonly<Record<string, () => string[]>> = {
  ...Object.fromEntries(
    SEMENTES_DA_CIDADE.map((semente) => [
      `cidade semente ${semente}`,
      () => jogar(() => playCity(buyWell, semente, true, BOT_TOOL_ORDER).state),
    ]),
  ),
  ...Object.fromEntries(
    PRACAS.map(({ semente, rota, tudo, aoAcaso }) => [
      `praça semente ${semente}`,
      () => {
        const comprar = aoAcaso ? buyAtRandom(semente) : buyWell;
        return jogar(() => playGame(comprar, semente, rota, tudo, undefined, BOT_TOOL_ORDER).state);
      },
    ]),
  ),
  ...Object.fromEntries(
    ORDENS.map((ordem, indice) => [
      `ordem de compra ${indice + 1}`,
      () => jogar(() => playGame(buyWell, 1, 'easy', false, undefined, ordem).state),
    ]),
  ),
  ...Object.fromEntries(ANTIGAS.map((nome) => [`antiga ${nome}`, () => jogarAntiga(nome)])),
};
