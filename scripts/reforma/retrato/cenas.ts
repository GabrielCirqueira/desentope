// As 40 cenas do retrato das telas. Roda dentro da página, com os tipos do jogo: quando um campo
// muda de nome, o TypeScript acerta aqui também.

import type { Tela } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Palco } from '#aplicacao/desenvolvimento/palco';
import type { Receita } from '#aplicacao/desenvolvimento/receita-do-palco';
import { abrirTelaDoDesenvolvimento } from '#aplicacao/desenvolvimento/telas-prontas';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';

type Cena = (palco: Palco) => Promise<void> | void;

const SEGUNDO = 60;
/** Cada cena começa num minuto só dela, e assim não depende de quais vieram antes. */
const SEGUNDOS_POR_CENA = 100;
const TODAS = { rake: 1, grabber: 1, shovel: 1, hook: 1, hose: 1, axe: 1, sledgehammer: 1 };
const MUITO_DINHEIRO = 1_000_000;
const ate = (total: number): number[] => Array.from({ length: total }, (_, i) => i);

function ir(estado: EstadoDoJogo, x: number, z: number, giro: number, inclinacao = 0): void {
  Object.assign(estado.jogador, { x, z, giro, inclinacao });
  Object.assign(estado.jogadorAnterior, estado.jogador);
}

/** Um passo desenhado de cada vez: há animação que só anda quando o quadro é desenhado. */
function andar(palco: Palco, quadros: number): void {
  for (let i = 0; i < quadros; i++) palco.passo(1);
}

/** A praça já terminou, e ninguém aparece com pedido no meio da foto. */
function sossegar(estado: EstadoDoJogo): void {
  estado.finale = { etapa: 'done', segundos: 0 };
  estado.reabertura.pedido = { ...estado.reabertura.pedido, proximaOfertaEmSegundos: 1e9 };
}

const tela =
  (nome: string, ...caminho: Tela[]): Cena =>
  async (palco) => {
    await palco.montar({ limpo: 30 });
    abrirTelaDoDesenvolvimento(nome, palco.jogo, palco.telas);
    for (const proxima of caminho) palco.telas.ir(proxima);
    // Algumas telas prontas terminam de se montar por tempo de relógio.
    await new Promise((pronto) => setTimeout(pronto, 700));
    andar(palco, SEGUNDO / 2);
  };

const ferramenta =
  (mao: IdDaFerramentaDeGari | 'hands'): Cena =>
  async (palco) => {
    await palco.montar({ limpo: 0, ferramentas: TODAS, mao: 'rake' });
    palco.olharPara(1, 2.2);
    palco.jogo.enviar({ type: 'escolherFerramenta', ferramenta: mao });
    palco.passo(SEGUNDO);
  };

const regiao =
  (regiao: IdDaRegiao, limpo: number, x: number, z: number, giro: number): Cena =>
  async (palco) => {
    const receita: Receita = { regiao, limpo, dinheiro: 500 };
    if (limpo > 0) receita.consertos = ate(dadosDaRegiao(regiao).consertos.length);
    await palco.montar({ ...receita, ajuste: sossegar });
    ir(palco.estado, x, z, giro, -0.08);
    andar(palco, SEGUNDO);
  };

async function pausar(palco: Palco): Promise<void> {
  await palco.montar({ limpo: 30, dinheiro: 1284, minutos: 42 });
  ir(palco.estado, -9, 12, 0.4, -0.08);
  palco.passo(2 * SEGUNDO);
  palco.telas.ir('paused');
  andar(palco, SEGUNDO / 2);
}

async function mirarMonte(palco: Palco): Promise<void> {
  await palco.montar({ limpo: 18, dinheiro: 1284 });
  const monte = palco.estado.alvos.find((alvo) => alvo.tipo === 'pile' && alvo.pecasRestantes > 0);
  if (monte) palco.olharPara(monte.indice, 2.2);
  palco.segurar('Mouse0');
  palco.passo(20);
  palco.soltar('Mouse0');
}

async function venderNaCacamba(palco: Palco): Promise<void> {
  const ajuste = (estado: EstadoDoJogo): void => {
    estado.backpack[0] = 9;
  };
  await palco.montar({ limpo: 30, dinheiro: 1284, ajuste });
  palco.olharPara('dumpster', 3.4);
  andar(palco, 20);
}

async function escovaoNaMao(palco: Palco): Promise<void> {
  await palco.montar({ limpo: 0, ferramentas: TODAS, mao: 'rake' });
  ir(palco.estado, 0, 20, -0.3, -0.15);
  palco.jogo.enviar({ type: 'escolherFerramenta', ferramenta: 'scrubber' });
  palco.passo(SEGUNDO);
}

async function abrirLoja(palco: Palco): Promise<void> {
  await palco.montar({ limpo: 30, areas: 2, dinheiro: 90_000 });
  palco.olharPara('loja:0', 2.2);
  palco.passo(SEGUNDO / 2);
  palco.segurar('KeyE');
  palco.passo(36);
  palco.soltar('KeyE');
}

async function montarBarraca(palco: Palco): Promise<void> {
  await palco.montar({
    regiao: 'market',
    limpo: 99,
    dinheiro: MUITO_DINHEIRO,
    consertos: [0, 1, 3],
    ajuste: sossegar,
  });
  ir(palco.estado, 6.6, -2, 0.25, -0.08);
  palco.passo(SEGUNDO);
  palco.estado.reabertura.consertado[2] = true;
  andar(palco, 69);
}

async function moradores(palco: Palco): Promise<void> {
  const ajuste = (estado: EstadoDoJogo): void => {
    sossegar(estado);
    estado.segundosJogados = 72.2222 * 5 - 17 + 29;
  };
  await palco.montar({ limpo: 100, areas: 8, consertos: [3], ajuste });
  ir(palco.estado, 17.2, 5.5, -Math.PI / 2 - 0.1, -0.1);
  palco.passo(SEGUNDO);
}

async function caramelo(palco: Palco): Promise<void> {
  const ajuste = (estado: EstadoDoJogo): void => {
    sossegar(estado);
    estado.reabertura.cachorroAchado = true;
  };
  await palco.montar({ limpo: 100, areas: 8, consertos: [0], ajuste });
  ir(palco.estado, -4, 16, 0);
  palco.segurar('KeyW');
  palco.passo(132);
  palco.soltar('KeyW');
  palco.passo(150);
  const { x, z, virado } = palco.estado.bichos.dog;
  const lado = { x: x + Math.cos(virado) * 2, z: z - Math.sin(virado) * 2 };
  ir(palco.estado, lado.x, lado.z, Math.atan2(lado.x - x, lado.z - z), -0.5);
  palco.passo(18);
}

async function plantio(palco: Palco): Promise<void> {
  await palco.montar({ regiao: 'park', limpo: 100, areas: 5, dinheiro: MUITO_DINHEIRO });
  const { estado } = palco;
  sossegar(estado);
  estado.reabertura.adubo = 100_000;
  const cova = dadosDaRegiao('park').consertos.find((conserto) => conserto.idDoLugar === 'tree-1');
  if (!cova) throw new Error('Não achei a cova tree-1');
  const lado = cova.z < 0 ? 1 : -1;
  ir(estado, cova.x, cova.z + 2.3 * lado, lado > 0 ? 0 : Math.PI, -0.1);
  palco.passo(SEGUNDO);
  palco.segurar('KeyE');
  andar(palco, 62);
  palco.soltar('KeyE');
  andar(palco, 45);
}

async function balanco(palco: Palco): Promise<void> {
  await palco.montar({ regiao: 'park', limpo: 100, areas: 5, consertos: [18, 19, 20] });
  sossegar(palco.estado);
  ir(palco.estado, 12.5, -2.5, Math.PI - 0.2, -0.15);
  andar(palco, 40);
}

async function festaDasLojas(palco: Palco): Promise<void> {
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
  for (let i = 0; i < 1200 && !((palco.estado.reabertura.festaEmSegundos ?? 0) > 0); i++)
    palco.passo(1);
  palco.soltar('KeyE');
  ir(palco.estado, 15.5, 3.5, Math.PI, 0.08);
  andar(palco, 4 * SEGUNDO);
}

function deixarProntas(estado: EstadoDoJogo): void {
  for (const area of estado.areas) Object.assign(area, { done: true, alvosRestantes: 0 });
  estado.reabertura.consertado = Array.from({ length: 24 }, () => true);
  estado.reabertura.shopOpen = Array.from({ length: 8 }, () => true);
}

/** As três regiões prontas e o bueiro puxado: da festa na fonte até a tela do fim. */
const final =
  (quadros: number): Cena =>
  async (palco) => {
    await palco.montar({ limpo: 100, areas: 8 });
    const { estado } = palco;
    estado.regioesAbertas = ['market', 'park'];
    deixarProntas(estado);
    for (const id of ['market', 'park'] as const) {
      entrarRegiao(estado, id, true);
      deixarProntas(estado);
      estado.brinquedos.anunciado.push(id);
    }
    entrarRegiao(estado, 'plaza', true);
    estado.finale = { etapa: 'draining', segundos: 14.9 };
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
  const palco = (window as unknown as { __palco: Palco }).__palco;
  if (!cena) throw new Error(`Não conheço a cena ${nome}`);
  const numero = NOMES.indexOf(nome) + 1;
  sortearIgual(numero);
  palco.relogioEm((numero + 1) * SEGUNDOS_POR_CENA);
  await cena(palco);
  palco.foto(nome);
}
