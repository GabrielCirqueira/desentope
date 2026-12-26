// O gato: passeia pela praça e foge de barulho.

import { JOGADOR } from '#configuracao/jogador/corpo';
import { GATO } from '#configuracao/moradores/bichos';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import { andarPara } from '#regras/moradores/estado-dos-bichos';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** O primeiro lugar limpo a partir de `from`; fugindo, o mais longe da pessoa. */
function proximoPonto(estado: EstadoDoJogo, from: number, fugindo: boolean): number {
  const pontos = GATO.pontos[estado.regiao];
  const limpo = pontos
    .map((ponto, indice) => ({ ponto, indice }))
    .filter(
      ({ ponto }) => estado.regiao !== 'plaza' || !temLodoEm(estado.lodo, ponto[0], ponto[1]),
    );
  if (limpo.length === 0) return from;
  if (!fugindo) return (limpo.find(({ indice }) => indice > from) ?? limpo[0])?.indice ?? from;
  const { jogador } = estado;
  const longe = ([x, z]: readonly [number, number]) => Math.hypot(x - jogador.x, z - jogador.z);
  return [...limpo].sort((a, b) => longe(b.ponto) - longe(a.ponto))[0]?.indice ?? from;
}

function assustado(estado: EstadoDoJogo): boolean {
  const { jogador, movimento, bichos } = estado;
  const correndo =
    Math.hypot(movimento.vx, movimento.vz) > JOGADOR.caminhadaEmMetrosPorSegundo * 1.15;
  return (
    correndo && Math.hypot(jogador.x - bichos.cat.x, jogador.z - bichos.cat.z) < GATO.sustoEmMetros
  );
}

export function moverGato(estado: EstadoDoJogo, dt: number): void {
  const { cat: gato } = estado.bichos;
  const pontos = GATO.pontos[estado.regiao];
  // O gato aparece depois do primeiro conserto.
  const era = gato.mostrado;
  gato.mostrado = estado.reabertura.consertado.some(Boolean);
  if (!gato.mostrado) return;
  if (!era) {
    gato.ponto = proximoPonto(estado, -1, false);
    [gato.x, gato.z] = pontos[gato.ponto] ?? [0, 0];
  }
  gato.moverEspera -= dt;
  const fuga = !gato.fugindo && assustado(estado);
  if (fuga || gato.moverEspera <= 0) {
    gato.ponto = proximoPonto(estado, gato.ponto, fuga);
    gato.fugindo = fuga;
    gato.moverEspera = GATO.segundosParaMoverIntervalo;
  }
  const [x, z] = pontos[gato.ponto] ?? [gato.x, gato.z];
  const velocidade = gato.fugindo ? GATO.fugaEmMetrosPorSegundo : GATO.caminhadaEmMetrosPorSegundo;
  const esquerda = andarPara(estado, gato, x, z, velocidade * dt);
  // Encostou em alguma coisa: dorme ali mesmo.
  gato.dormindo = esquerda < 0.2 || !gato.andando;
  if (gato.dormindo) gato.fugindo = gato.andando = false;
}
