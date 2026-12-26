// A mancha que a pessoa olha ou está limpando. Ela não prende a mira, como o monte prende.
import { CAMERA } from '#configuracao/jogador/camera';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { anguloPara, lerOlho } from '#regras/lixo/alvos/alvo-na-mira';
import { recolherProximoDaqui } from '#regras/lixo/alvos/grade-de-alvos';
import type { EstadoDoJogo } from '#regras/partida/estado';

const candidatos: number[] = [];

/** Onde o olhar encontra a altura da mancha: alagada, ela boia na água. */
function distanciaDoOlhar(estado: EstadoDoJogo, alvo: Alvo): number {
  const { x, y, z, giro, inclinacao } = estado.jogador;
  const altura = Math.max(alvo.y, pegarAguaDaPracaEmMetros(estado));
  const descida = y + CAMERA.alturaDoOlhoEmMetros - altura;
  if (inclinacao >= 0 || descida <= 0) return Number.POSITIVE_INFINITY;
  const plano = descida / Math.tan(-inclinacao);
  return Math.hypot(alvo.x - x + Math.sin(giro) * plano, alvo.z - z + Math.cos(giro) * plano);
}

/** Limpando, vale onde a água ou a cabeça está; se não, o meio da mira. */
function notaDe(estado: EstadoDoJogo, alvo: Alvo): number {
  const { jato, ferramentaDoChao: cabeca } = estado;
  const ponto = jato.em ? jato : cabeca.limpando ? cabeca : null;
  if (ponto) return Math.hypot(alvo.x - ponto.x, alvo.z - ponto.z) / MIRA.pertoDaManchaEmMetros;
  if (alvo.emPe)
    return anguloPara(alvo, MIRA.alcanceDaManchaEmMetros) / MIRA.coneDaManchaEmRadianos;
  return distanciaDoOlhar(estado, alvo) / MIRA.pertoDaManchaEmMetros;
}

export function pegarManchaNaMira(estado: EstadoDoJogo): Alvo | null {
  if (estado.alvoDaMira >= 0 || estado.terminado) return null;
  const { x, z } = estado.jogador;
  lerOlho(estado);
  recolherProximoDaqui(estado.alvos, x, z, candidatos, MIRA.alcanceDaManchaEmMetros);
  let melhor: Alvo | null = null;
  let melhorNota = 1;
  for (const indice of candidatos) {
    const alvo = estado.alvos[indice];
    if (alvo?.tipo !== 'dirt' || alvo.pecasRestantes === 0) continue;
    const nota = notaDe(estado, alvo);
    if (nota >= melhorNota) continue;
    melhor = alvo;
    melhorNota = nota;
  }
  return melhor;
}
