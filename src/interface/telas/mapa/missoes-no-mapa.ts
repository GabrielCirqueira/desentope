// Consertos e portões no mapa, com o que já dá para fazer em destaque, e o alfinete da marcada.
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { nomeDaMissao } from '#interface/pecas/texto-da-missao';
import type { Missao } from '#regras/missoes/estado-das-missoes';
import type { EstadoDoJogo } from '#regras/partida/estado';

type Colocar = (elemento: HTMLElement, x: number, z: number) => void;

const SINAL = { repair: '+', gate: '⇥' } as const;

function marcar(quadro: HTMLElement, missao: Missao, nome: string, colocar: Colocar): void {
  const feita = missao.situacao === 'feita';
  const marca = criarElemento(quadro, `mapa-conserto ${missao.situacao}`, 'span');
  marca.classList.toggle('portao', missao.tipo === 'gate');
  marca.textContent = feita ? '✓' : SINAL[missao.tipo === 'gate' ? 'gate' : 'repair'];
  marca.title = nome;
  colocar(marca, missao.x, missao.z);
}

export function marcarMissoes(quadro: HTMLElement, estado: EstadoDoJogo, colocar: Colocar): void {
  const { lista, ponto } = estado.missoes;
  for (const missao of lista) {
    if (missao.regiao !== estado.regiao) continue;
    if (missao.tipo === 'repair' || missao.tipo === 'gate')
      marcar(quadro, missao, nomeDaMissao(missao, estado.versaoDoMapa), colocar);
  }
  if (!ponto) return;
  colocar(criarElemento(quadro, 'mapa-marcada', 'span'), ponto.x, ponto.z);
}
