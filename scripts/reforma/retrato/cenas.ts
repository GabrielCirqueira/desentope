// As 40 cenas do retrato das telas. Roda dentro da página, com os tipos do jogo: quando um campo
// muda de nome, o TypeScript acerta aqui também.

import type { Screen } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Receita, Stage } from '#aplicacao/desenvolvimento/palco';
import { openDevScreen } from '#aplicacao/desenvolvimento/telas-prontas';
import type { GariToolId } from '#configuracao/ferramentas/comum/ferramentas';
import type { RegionId } from '#configuracao/regioes/regioes';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';
import { enterRegion } from '#regras/regioes/regioes';

type Cena = (palco: Stage) => Promise<void> | void;

const SEGUNDO = 60;
/** Cada cena começa num minuto só dela, e assim não depende de quais vieram antes. */
const SEGUNDOS_POR_CENA = 100;
const TODAS = { rake: 1, grabber: 1, shovel: 1, hook: 1, hose: 1, axe: 1, sledgehammer: 1 };
const MUITO_DINHEIRO = 1_000_000;
const ate = (total: number): number[] => Array.from({ length: total }, (_, i) => i);

function ir(estado: GameState, x: number, z: number, yaw: number, pitch = 0): void {
  Object.assign(estado.player, { x, z, yaw, pitch });
  Object.assign(estado.previousPlayer, estado.player);
}

/** Um passo desenhado de cada vez: há animação que só anda quando o quadro é desenhado. */
function andar(palco: Stage, quadros: number): void {
  for (let i = 0; i < quadros; i++) palco.passo(1);
}

/** A praça já terminou, e ninguém aparece com pedido no meio da foto. */
function sossegar(estado: GameState): void {
  estado.finale = { stage: 'done', seconds: 0 };
  estado.revival.request = { ...estado.revival.request, nextOfferSeconds: 1e9 };
}

const tela =
  (nome: string, ...caminho: Screen[]): Cena =>
  async (palco) => {
    await palco.montar({ limpo: 30 });
    openDevScreen(nome, palco.game, palco.screens);
    for (const proxima of caminho) palco.screens.go(proxima);
    // Algumas telas prontas terminam de se montar por tempo de relógio.
    await new Promise((pronto) => setTimeout(pronto, 700));
    andar(palco, SEGUNDO / 2);
  };

const ferramenta =
  (mao: GariToolId | 'hands'): Cena =>
  async (palco) => {
    await palco.montar({ limpo: 0, ferramentas: TODAS, mao: 'rake' });
    palco.olharPara(1, 2.2);
    palco.game.dispatch({ type: 'selectTool', tool: mao });
    palco.passo(SEGUNDO);
  };

const regiao =
  (regiao: RegionId, limpo: number, x: number, z: number, yaw: number): Cena =>
  async (palco) => {
    const receita: Receita = { regiao, limpo, dinheiro: 500 };
    if (limpo > 0) receita.consertos = ate(regionData(regiao).repairs.length);
    await palco.montar({ ...receita, ajuste: sossegar });
    ir(palco.estado, x, z, yaw, -0.08);
    andar(palco, SEGUNDO);
  };

async function pausar(palco: Stage): Promise<void> {
  await palco.montar({ limpo: 30, dinheiro: 1284, minutos: 42 });
  ir(palco.estado, -9, 12, 0.4, -0.08);
  palco.passo(2 * SEGUNDO);
  palco.screens.go('paused');
  andar(palco, SEGUNDO / 2);
}

async function mirarMonte(palco: Stage): Promise<void> {
  await palco.montar({ limpo: 18, dinheiro: 1284 });
  const monte = palco.estado.targets.find((alvo) => alvo.kind === 'pile' && alvo.piecesLeft > 0);
  if (monte) palco.olharPara(monte.index, 2.2);
  palco.segurar('Mouse0');
  palco.passo(20);
  palco.soltar('Mouse0');
}

async function venderNaCacamba(palco: Stage): Promise<void> {
  const ajuste = (estado: GameState): void => {
    estado.backpack[0] = 9;
  };
  await palco.montar({ limpo: 30, dinheiro: 1284, ajuste });
  palco.olharPara('dumpster', 3.4);
  andar(palco, 20);
}

async function escovaoNaMao(palco: Stage): Promise<void> {
  await palco.montar({ limpo: 0, ferramentas: TODAS, mao: 'rake' });
  ir(palco.estado, 0, 20, -0.3, -0.15);
  palco.game.dispatch({ type: 'selectTool', tool: 'scrubber' });
  palco.passo(SEGUNDO);
}

async function abrirLoja(palco: Stage): Promise<void> {
  await palco.montar({ limpo: 30, areas: 2, dinheiro: 90_000 });
  palco.olharPara('loja:0', 2.2);
  palco.passo(SEGUNDO / 2);
  palco.segurar('KeyE');
  palco.passo(36);
  palco.soltar('KeyE');
}

async function montarBarraca(palco: Stage): Promise<void> {
  await palco.montar({
    regiao: 'market',
    limpo: 99,
    dinheiro: MUITO_DINHEIRO,
    consertos: [0, 1, 3],
    ajuste: sossegar,
  });
  ir(palco.estado, 6.6, -2, 0.25, -0.08);
  palco.passo(SEGUNDO);
  palco.estado.revival.repaired[2] = true;
  andar(palco, 69);
}

async function moradores(palco: Stage): Promise<void> {
  const ajuste = (estado: GameState): void => {
    sossegar(estado);
    estado.playSeconds = 72.2222 * 5 - 17 + 29;
  };
  await palco.montar({ limpo: 100, areas: 8, consertos: [3], ajuste });
  ir(palco.estado, 17.2, 5.5, -Math.PI / 2 - 0.1, -0.1);
  palco.passo(SEGUNDO);
}

async function caramelo(palco: Stage): Promise<void> {
  const ajuste = (estado: GameState): void => {
    sossegar(estado);
    estado.revival.dogFound = true;
  };
  await palco.montar({ limpo: 100, areas: 8, consertos: [0], ajuste });
  ir(palco.estado, -4, 16, 0);
  palco.segurar('KeyW');
  palco.passo(132);
  palco.soltar('KeyW');
  palco.passo(150);
  const { x, z, facing } = palco.estado.pets.dog;
  const lado = { x: x + Math.cos(facing) * 2, z: z - Math.sin(facing) * 2 };
  ir(palco.estado, lado.x, lado.z, Math.atan2(lado.x - x, lado.z - z), -0.5);
  palco.passo(18);
}

async function plantio(palco: Stage): Promise<void> {
  await palco.montar({ regiao: 'park', limpo: 100, areas: 5, dinheiro: MUITO_DINHEIRO });
  const { estado } = palco;
  sossegar(estado);
  estado.revival.compost = 100_000;
  const cova = regionData('park').repairs.find((conserto) => conserto.slotId === 'tree-1');
  if (!cova) throw new Error('Não achei a cova tree-1');
  const lado = cova.z < 0 ? 1 : -1;
  ir(estado, cova.x, cova.z + 2.3 * lado, lado > 0 ? 0 : Math.PI, -0.1);
  palco.passo(SEGUNDO);
  palco.segurar('KeyE');
  andar(palco, 62);
  palco.soltar('KeyE');
  andar(palco, 45);
}

async function balanco(palco: Stage): Promise<void> {
  await palco.montar({ regiao: 'park', limpo: 100, areas: 5, consertos: [18, 19, 20] });
  sossegar(palco.estado);
  ir(palco.estado, 12.5, -2.5, Math.PI - 0.2, -0.15);
  andar(palco, 40);
}

async function festaDasLojas(palco: Stage): Promise<void> {
  await palco.montar({
    limpo: 100,
    areas: 8,
    lojas: ate(7),
    consertos: ate(8),
    dinheiro: MUITO_DINHEIRO,
    ajuste: sossegar,
  });
  ir(palco.estado, 23.4, 4, -Math.PI / 2);
  palco.segurar('KeyE');
  for (let i = 0; i < 1200 && !((palco.estado.revival.partySeconds ?? 0) > 0); i++) palco.passo(1);
  palco.soltar('KeyE');
  ir(palco.estado, 15.5, 3.5, Math.PI, 0.08);
  andar(palco, 4 * SEGUNDO);
}

function deixarProntas(estado: GameState): void {
  for (const area of estado.areas) Object.assign(area, { done: true, targetsLeft: 0 });
  estado.revival.repaired = Array.from({ length: 24 }, () => true);
  estado.revival.shopOpen = Array.from({ length: 8 }, () => true);
}

/** As três regiões prontas e o bueiro puxado: da festa na fonte até a tela do fim. */
const final =
  (quadros: number): Cena =>
  async (palco) => {
    await palco.montar({ limpo: 100, areas: 8 });
    const { estado } = palco;
    estado.regionsOpen = ['market', 'park'];
    deixarProntas(estado);
    for (const id of ['market', 'park'] as const) {
      enterRegion(estado, id, true);
      deixarProntas(estado);
      estado.toys.announced.push(id);
    }
    enterRegion(estado, 'plaza', true);
    estado.finale = { stage: 'draining', seconds: 14.9 };
    andar(palco, quadros);
  };

const CENAS: Readonly<Record<string, Cena>> = {
  'tela-menu-primeira-vez': tela('MenuPrimeira'),
  'tela-menu': tela('Main'),
  'tela-nova-faxina': tela('NovaFaxina'),
  'tela-creditos': tela('Creditos'),
  'tela-opcoes': tela('Opcoes'),
  'tela-opcoes-imagem': tela('Opcoes-imagem'),
  'tela-pausa': pausar,
  'tela-progresso': tela('Progresso'),
  'tela-ajuda': tela('Ajuda'),
  'tela-melhorias': tela('Melhorias'),
  'tela-mapa': tela('Jogo', 'map'),
  'tela-colecao': tela('Jogo', 'collection'),
  'tela-resultado': tela('Final'),
  'painel-inicio': tela('HudInicio'),
  'painel-mirando-monte': mirarMonte,
  'painel-tampao': tela('HudTampao'),
  'painel-banca': tela('HudBanca'),
  'painel-cacamba': venderNaCacamba,
  'painel-raro': tela('HudRaro'),
  'painel-area-limpa': tela('HudArea'),
  'mao-escovao': escovaoNaMao,
  'mao-vazia': ferramenta('hands'),
  'mao-rastelo': ferramenta('rake'),
  'mao-pegador': ferramenta('grabber'),
  'mao-pa': ferramenta('shovel'),
  'mao-gancho': ferramenta('hook'),
  'mao-mangueira': ferramenta('hose'),
  'mao-machado': ferramenta('axe'),
  'mao-marreta': ferramenta('sledgehammer'),
  'praca-suja': regiao('plaza', 0, 0, 20, 0.2),
  'praca-limpa': regiao('plaza', 100, -9, 12, 0.4),
  'feira-suja': regiao('market', 0, 0, 13, 0),
  'feira-limpa': regiao('market', 99, 0, 13, 0),
  'parque-sujo': regiao('park', 0, 0, 13, 0),
  'parque-limpo': regiao('park', 99, 0, 13, 0),
  'loja-abrindo': abrirLoja,
  'barraca-montando': montarBarraca,
  moradores,
  caramelo,
  plantio,
  'balanco-com-criancas': balanco,
  'festa-das-lojas': festaDasLojas,
  'festa-da-cidade': final(120),
};

export const NOMES = Object.keys(CENAS);

/** Sorteio com semente: poeira e respingo caem sempre no mesmo lugar. */
function sortearIgual(semente: number): void {
  let valor = semente;
  Math.random = () => {
    valor = (valor * 48_271) % 2_147_483_647;
    return valor / 2_147_483_647;
  };
}

/** Deixa a cena na tela, parada, pronta para a foto. */
export async function montarCena(nome: string): Promise<void> {
  const cena = CENAS[nome];
  const palco = (window as unknown as { __palco: Stage }).__palco;
  if (!cena) throw new Error(`Não conheço a cena ${nome}`);
  const numero = NOMES.indexOf(nome) + 1;
  sortearIgual(numero);
  palco.relogioEm((numero + 1) * SEGUNDOS_POR_CENA);
  await cena(palco);
  palco.foto(nome);
}
