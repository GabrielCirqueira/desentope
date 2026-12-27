// Nenhuma mancha fica em banco, carro ou parede: a que cairia ali vai para o chão livre mais próximo.
import { DEITAR_MANCHA, RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { ehAlcancavel, type Ponto } from '#regras/lixo/espalhamento/lugares';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const VOLTA = Math.PI * 2;

/** O miolo e a volta dela no mesmo piso plano, sem nada do cenário em cima. */
function cabeDeitada(dados: DadosDaRegiao, x: number, z: number, altura: number): boolean {
  const { voltaEmMetros, lados } = DEITAR_MANCHA;
  if (dados.obstaculos.batidas(x, z)) return false;
  for (let n = 0; n < lados; n++) {
    const px = x + Math.cos((n / lados) * VOLTA) * voltaEmMetros;
    const pz = z + Math.sin((n / lados) * VOLTA) * voltaEmMetros;
    if (dados.obstaculos.batidas(px, pz) || dados.terreno.alturaEm(px, pz) !== altura) return false;
  }
  return true;
}

/** Sem monte, objeto grande, ralo ou outra mancha no mesmo lugar. */
function semVizinho(alvos: readonly Alvo[], mancha: Alvo, x: number, z: number): boolean {
  return alvos.every((outro) => {
    if (outro === mancha || outro.tipo === 'loose') return true;
    const longe = RAIO_DO_ALVO_EM_METROS[outro.tipo] + RAIO_DO_ALVO_EM_METROS.dirt;
    return Math.hypot(outro.x - x, outro.z - z) >= longe;
  });
}

function acharChaoLivre(
  dados: DadosDaRegiao,
  alvos: readonly Alvo[],
  mancha: Alvo,
): (Ponto & { y: number }) | null {
  const { passoEmMetros, ateEmMetros } = DEITAR_MANCHA;
  for (let raio = 0; raio <= ateEmMetros; raio += passoEmMetros) {
    const pontos = Math.max(1, Math.ceil((raio * VOLTA) / passoEmMetros));
    for (let n = 0; n < pontos; n++) {
      const x = mancha.x + Math.cos((n / pontos) * VOLTA) * raio;
      const z = mancha.z + Math.sin((n / pontos) * VOLTA) * raio;
      const y = dados.terreno.alturaEm(x, z);
      if (y === null || !cabeDeitada(dados, x, z, y) || !semVizinho(alvos, mancha, x, z)) continue;
      if (ehAlcancavel(dados, { x, z })) return { x, y, z };
    }
  }
  return null;
}

/**
 * Depois do sorteio, e sem usar o sorteio: a mesma semente continua dando a mesma região. No
 * arquivo salvo nada muda: o que falta da mancha fica no mesmo lugar da lista.
 */
export function deitarManchas(dados: DadosDaRegiao, alvos: readonly Alvo[]): void {
  for (const alvo of alvos) {
    if (alvo.tipo !== 'dirt') continue;
    const chao = dados.terreno.alturaEm(alvo.x, alvo.z);
    const deitada = !alvo.emPe && chao === alvo.y;
    if (deitada && cabeDeitada(dados, alvo.x, alvo.z, alvo.y)) continue;
    alvo.emPe = false;
    const livre = acharChaoLivre(dados, alvos, alvo);
    if (livre) Object.assign(alvo, livre);
    else alvo.y = chao ?? 0;
  }
}
