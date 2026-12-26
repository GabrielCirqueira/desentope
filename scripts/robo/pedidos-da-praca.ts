// F20: o robô cumpre os 10 pedidos da praça, e 200 sorteios para ver que nenhum pede o impossível.
// Uso: npx vite-node scripts/robo/pedidos-da-praca.ts

import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { oferecerPedido } from '#regras/pedidos/pedidos';
import { cumprir } from '../../testes/robo/atender/pedidos';
import { aceitarPedido } from '../../testes/robo/atender/reabertura';

const REGRAS_DA_PRACA = 10;
const DRAWS = 200;

/** Sorteio repetível a partir de um número. */
function sorteio(semente: number): () => number {
  let valor = semente * 2654435761 + 1;
  return () => {
    valor = (valor * 48271) % 2147483647;
    return valor / 2147483647;
  };
}

function limparArea(estado: EstadoDoJogo, area: number): void {
  const registro = estado.areas[area];
  if (registro) registro.done = true;
  for (const alvo of estado.alvos) if (alvo.area === area) alvo.pecasRestantes = 0;
  for (const [k, zona] of estado.lodo.zonas.entries()) {
    if (zona === area) estado.lodo.casas[k] = 0;
  }
  estado.lodo.esquerda[area] = 0;
}

/** Uma praça adiantada: áreas limpas, moradores presentes e algumas ferramentas. */
function etapa(semente: number, areas: number, ferramentas: readonly string[]): EstadoDoJogo {
  const estado = criarEstadoInicial(semente);
  // Como quem já fez um pedido: o primeiro de todos só vem de quem está perto.
  estado.reabertura.pedidosProntos = 1;
  for (let area = 0; area < areas; area++) limparArea(estado, area);
  estado.reabertura.consertado[3] = true;
  estado.reabertura.shopOpen[0] = true;
  estado.dinheiro = 100_000;
  // Quem chegou até aqui já comprou Força: sem ela as áreas do fim levariam dezenas de minutos.
  estado.niveis.strength = areas * 3;
  for (const ferramenta of IDS_DAS_FERRAMENTAS_DE_GARI)
    if (ferramentas.includes(ferramenta)) estado.ferramentas.niveis[ferramenta] = 1;
  return estado;
}

/** Pede um sorteio agora, a partir deste instante da partida. */
function desenhar(estado: EstadoDoJogo, segundos: number): boolean {
  Object.assign(estado.reabertura.pedido, {
    etapa: 'none',
    ultimaRegra: -1,
    proximaOfertaEmSegundos: 0,
  });
  estado.segundosJogados = segundos;
  oferecerPedido(estado, []);
  return estado.reabertura.pedido.etapa === 'offered';
}

/** O robô vai até quem pede, aperta E e cumpre. */
function tocar(estado: EstadoDoJogo): boolean {
  const { pedido } = estado.reabertura;
  const pose = pedido.mandante ? poseDoMorador(estado, pedido.mandante) : null;
  if (!pose) return false;
  aceitarPedido({ estado, gastar: () => {}, reaberturaGasta: { valor: 0 } });
  return cumprir(estado);
}

/** A praça menos adiantada em que o jogo oferece este pedido. */
function oferecerPrimeiro(regra: number): { estado: EstadoDoJogo; areas: number } | null {
  for (const areas of [2, 4, 6, 8]) {
    const estado = etapa(1, areas, IDS_DAS_FERRAMENTAS_DE_GARI);
    for (let segundos = 400; segundos < 1000; segundos++) {
      if (desenhar(estado, segundos) && estado.reabertura.pedido.regra === regra)
        return { estado, areas };
    }
  }
  return null;
}

let pronto = 0;
for (let regra = 0; regra < REGRAS_DA_PRACA; regra++) {
  const id = PEDIDOS[regra]?.id;
  const achado = oferecerPrimeiro(regra);
  if (!achado) {
    console.log(`${regra + 1}. ${id}: o jogo não ofereceu`);
    continue;
  }
  const { mandante, premioEmDinheiro } = achado.estado.reabertura.pedido;
  const ok = tocar(achado.estado);
  if (ok) pronto += 1;
  console.log(
    `${regra + 1}. ${id} (${mandante}, $${premioEmDinheiro}, ${achado.areas} áreas limpas): ${ok ? 'cumprido' : 'NÃO cumprido'}`,
  );
}
console.log(`cumpridos: ${pronto} de ${REGRAS_DA_PRACA}`);

const visto = new Map<string, number>();
const failed: string[] = [];
let oferecido = 0;
for (let n = 1; n <= DRAWS; n++) {
  const rolagem = sorteio(n);
  const ferramentas = IDS_DAS_FERRAMENTAS_DE_GARI.filter(() => rolagem() < 0.4);
  const estado = etapa(1 + (n % 10), Math.floor(rolagem() * 8), ferramentas);
  if (!desenhar(estado, 400 + Math.floor(rolagem() * 6000))) continue;
  oferecido += 1;
  const id = PEDIDOS[estado.reabertura.pedido.regra]?.id ?? '?';
  visto.set(id, (visto.get(id) ?? 0) + 1);
  if (!tocar(estado)) failed.push(`sorteio ${n}: ${id} com [${ferramentas.join(', ')}]`);
}
console.log(`\nsorteios: ${DRAWS}, com pedido: ${oferecido}, impossíveis: ${failed.length}`);
console.log([...visto].map(([id, quantidade]) => `${id} ${quantidade}`).join(', '));
for (const linha of failed) console.log(linha);
