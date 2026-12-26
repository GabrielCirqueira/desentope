// O robô cumpre os pedidos de uma região, cada um oferecido pelo próprio jogo.

import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { PEDIDOS } from '#configuracao/pedidos/pedidos';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { oferecerPedido } from '#regras/pedidos/pedidos';
import { pegarRarosVisiveis } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';
import { cumprir } from '../../testes/robo/atender/pedidos';
import { aceitarPedido } from '../../testes/robo/atender/reabertura';

const SEMENTES = 10;

function limparArea(estado: EstadoDoJogo, area: number): void {
  const registro = estado.areas[area];
  if (registro) registro.done = true;
  for (const alvo of estado.alvos) if (alvo.area === area) alvo.pecasRestantes = 0;
  for (const [k, zona] of estado.lodo.zonas.entries()) {
    if (zona === area) estado.lodo.casas[k] = 0;
  }
  estado.lodo.esquerda[area] = 0;
}

export type RegiaoDosPedidos = 'market' | 'park';

/** A região adiantada: só a área `sujo` para limpar, 3 consertos feitos e ferramentas na mão. */
export function adiantar(regiao: RegiaoDosPedidos, semente: number, sujo: number): EstadoDoJogo {
  const estado = criarEstadoInicial(semente);
  estado.regioesAbertas.push('market');
  if (regiao === 'park') estado.regioesAbertas.push('park');
  entrarRegiao(estado, regiao);
  estado.reabertura.pedidosProntos = 1;
  for (let area = 0; area < estado.areas.length; area++) {
    if (area !== sujo) limparArea(estado, area);
  }
  estado.rarosAchados.push(...pegarRarosVisiveis(estado));
  for (let i = 0; i < 3 && i < dadosDe(estado).consertos.length; i++)
    estado.reabertura.consertado[i] = true;
  if (regiao === 'park') estado.reabertura.adubo = 100;
  estado.dinheiro = 100_000;
  estado.niveis.strength = 18;
  for (const ferramenta of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[ferramenta] = 1;
  return estado;
}

/** Sorteia até o jogo oferecer este pedido. */
function oferecer(regiao: RegiaoDosPedidos, semente: number, regra: number): EstadoDoJogo | null {
  for (const sujo of [-1, 0, 1, 2, 3, 4, 5]) {
    const estado = adiantar(regiao, semente, sujo);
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

/** Escreve, pedido por pedido, em quantas partidas o robô o cumpriu. */
export function conferirPedidos(regiao: RegiaoDosPedidos): void {
  for (const [indice, regras] of PEDIDOS.entries()) {
    if (regras.regiao !== regiao) continue;
    const marcas: string[] = [];
    for (let semente = 1; semente <= SEMENTES; semente++) {
      const estado = oferecer(regiao, semente, indice);
      if (!estado) marcas.push('não oferecido');
      else marcas.push(tocar(estado) ? 'cumprido' : 'NÃO cumprido');
    }
    const pronto = marcas.filter((marca) => marca === 'cumprido').length;
    const falharam = marcas
      .map((marca, i) => `s${i + 1} ${marca}`)
      .filter((m) => !m.endsWith(' cumprido'));
    console.log(
      `${regras.id} (${regras.mandante}): cumprido em ${pronto} de ${SEMENTES} ${falharam.join(', ')}`,
    );
  }
}
