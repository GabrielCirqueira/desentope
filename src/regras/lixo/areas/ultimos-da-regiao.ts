// As últimas coisas que faltam na região inteira, com o objeto do mapa que ajuda a achar cada uma.
import { RESTO } from '#configuracao/lixo/resto-da-area';
import {
  REFERENCIA_ATE_EM_METROS,
  REFERENCIAS_DO_MAPA,
} from '#configuracao/missoes/referencias-do-mapa';
import { acharLama, type PontoDoResto } from '#regras/lixo/areas/ponto-do-resto';
import { limpoAutomaticoEm } from '#regras/lodo/apagar-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface UltimoResto extends PontoDoResto {
  area: number;
  /** O fim da chave do texto do objeto mais perto; nulo longe de todos. */
  referencia: string | null;
  /** O objeto fica entre a pessoa e o resto. */
  atras: boolean;
}

type Achado = PontoDoResto & { area: number };

/** Cada área com lama conta uma vez, no ponto mais perto da pessoa. */
function juntarLama(estado: EstadoDoJogo, achados: Achado[]): void {
  const { lodo } = estado;
  for (const [area, daArea] of estado.areas.entries()) {
    if (daArea.done || (lodo.restante[area] ?? 0) <= limpoAutomaticoEm(lodo, area)) continue;
    const lama = acharLama(estado, area);
    if (lama) achados.push({ ...lama, area });
    if (achados.length > RESTO.quantidadeDeUltimos) return;
  }
}

/** Nulo assim que passa do limite: na maior parte da partida, sai logo. */
function juntarRestos(estado: EstadoDoJogo): Achado[] | null {
  const achados: Achado[] = [];
  const maximo = RESTO.quantidadeDeUltimos;
  for (const { tipo, x, y, z, area, pecasRestantes } of estado.alvos) {
    if (pecasRestantes <= 0) continue;
    if (achados.length === maximo) return null;
    achados.push({ tipo, x, y, z, area });
  }
  for (const { alvo, area } of pegarItensDoRaroVisivel(estado))
    achados.push({ tipo: 'raro', x: alvo.x, y: alvo.y, z: alvo.z, area });
  if (achados.length <= maximo) juntarLama(estado, achados);
  return achados.length > maximo ? null : achados;
}

function descrever(estado: EstadoDoJogo, achado: Achado): UltimoResto {
  const { jogador } = estado;
  let referencia: string | null = null;
  let atras = false;
  let menor = REFERENCIA_ATE_EM_METROS;
  for (const { model: modelo, position: posicao } of dadosDe(estado).mapa.items) {
    const nome = REFERENCIAS_DO_MAPA[modelo];
    const dx = achado.x - posicao[0];
    const dz = achado.z - posicao[2];
    const metros = Math.hypot(dx, dz);
    if (!nome || metros >= menor) continue;
    menor = metros;
    referencia = nome;
    atras = dx * (posicao[0] - jogador.x) + dz * (posicao[2] - jogador.z) > 0;
  }
  return { ...achado, referencia, atras };
}

/** O ralo fica por último: ele só abre com o resto da área limpo. */
export function listarUltimos(estado: EstadoDoJogo): UltimoResto[] {
  const { x, z } = estado.jogador;
  const ordem = (resto: Achado): number =>
    Math.hypot(resto.x - x, resto.z - z) + (resto.tipo === 'drain' ? RESTO.raloPorUltimo : 0);
  return (juntarRestos(estado) ?? [])
    .sort((a, b) => ordem(a) - ordem(b))
    .map((achado) => descrever(estado, achado));
}
