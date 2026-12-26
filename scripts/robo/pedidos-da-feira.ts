// F31: o robô cumpre os 5 pedidos da feira, cada um oferecido pelo próprio jogo.
// Uso: npx vite-node scripts/robo/pedidos-da-feira.ts

import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { oferecerPedido } from '#regras/pedidos/pedidos';
import { pegarRarosVisiveis } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';
import { cumprir } from '../../testes/robo/pedidos';
import { aceitarPedido } from '../../testes/robo/reabertura';

const SEEDS = 10;
const REGRAS_DA_FEIRA = PEDIDOS.map((regras, indice) => ({ regras, indice })).filter(
  (item) => item.regras.regiao === 'market',
);

function limparArea(estado: EstadoDoJogo, area: number): void {
  const registro = estado.areas[area];
  if (registro) registro.done = true;
  for (const alvo of estado.alvos) if (alvo.area === area) alvo.pecasRestantes = 0;
  for (const [k, zona] of estado.lodo.zonas.entries()) {
    if (zona === area) estado.lodo.casas[k] = 0;
  }
  estado.lodo.esquerda[area] = 0;
}

/** A feira adiantada: só a área `dirty` para limpar, 3 barracas montadas e ferramentas na mão. */
function etapa(semente: number, sujo: number): EstadoDoJogo {
  const estado = criarEstadoInicial(semente);
  estado.regioesAbertas.push('market');
  entrarRegiao(estado, 'market');
  estado.reabertura.pedidosProntos = 1;
  for (let area = 0; area < estado.areas.length; area++) {
    if (area !== sujo) limparArea(estado, area);
  }
  estado.rarosAchados.push(...pegarRarosVisiveis(estado));
  for (let i = 0; i < 3 && i < dadosDe(estado).consertos.length; i++)
    estado.reabertura.consertado[i] = true;
  estado.dinheiro = 100_000;
  estado.niveis.strength = 18;
  for (const ferramenta of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[ferramenta] = 1;
  return estado;
}

/** Sorteia até o jogo oferecer este pedido. */
function oferecer(semente: number, regra: number): EstadoDoJogo | null {
  for (const sujo of [-1, 0, 1, 2, 3, 4, 5]) {
    const estado = etapa(semente, sujo);
    for (let segundos = 1300; segundos < 1400; segundos++) {
      Object.assign(estado.reabertura.pedido, {
        etapa: 'none',
        ultimaRegra: -1,
        proximaOfertaEmSegundos: 0,
      });
      estado.segundosJogados = segundos;
      oferecerPedido(estado, []);
      const { pedido } = estado.reabertura;
      if (pedido.etapa === 'offered' && pedido.regra === regra) return estado;
    }
  }
  return null;
}

function tocar(estado: EstadoDoJogo): boolean {
  const { mandante } = estado.reabertura.pedido;
  if (!mandante || !poseDoMorador(estado, mandante)) return false;
  aceitarPedido({ estado, gastar: () => {}, reaberturaGasta: { valor: 0 } });
  return cumprir(estado);
}

for (const { regras, indice } of REGRAS_DA_FEIRA) {
  const marcas: string[] = [];
  for (let semente = 1; semente <= SEEDS; semente++) {
    const estado = oferecer(semente, indice);
    if (!estado) marcas.push('não oferecido');
    else marcas.push(tocar(estado) ? 'cumprido' : 'NÃO cumprido');
  }
  const pronto = marcas.filter((marca) => marca === 'cumprido').length;
  const failed = marcas
    .map((marca, i) => `s${i + 1} ${marca}`)
    .filter((m) => !m.endsWith(' cumprido'));
  console.log(
    `${regras.id} (${regras.mandante}): cumprido em ${pronto} de ${SEEDS} ${failed.join(', ')}`,
  );
}

/** Quanto custa um sorteio, que o jogo faz no meio da partida (o pior de 50). */
let pior = 0;
for (let i = 0; i < 50; i++) {
  const estado = etapa(1, i % 6);
  Object.assign(estado.reabertura.pedido, {
    etapa: 'none',
    ultimaRegra: -1,
    proximaOfertaEmSegundos: 0,
  });
  estado.segundosJogados = 1300 + i;
  const from = performance.now();
  oferecerPedido(estado, []);
  pior = Math.max(pior, performance.now() - from);
}
console.log(`pior sorteio: ${pior.toFixed(1)} ms`);
