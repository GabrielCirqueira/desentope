// O cachorro dá a volta em montes e objetos grandes, e sai do meio de um que ele encontre em cima.
import { PROCURA_DE_PONTO_LIVRE as PROCURA } from '#configuracao/jogador/paredes';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { CACHORRO } from '#configuracao/moradores/bichos';
import { livreDeParede } from '#regras/jogador/paredes-que-mudam';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { acharDesvio } from '#regras/moradores/achar-desvio';
import type { Bicho, EstadoDosBichos } from '#regras/moradores/estado-dos-bichos';
import type { EstadoDoJogo } from '#regras/partida/estado';

type Cachorro = EstadoDosBichos['dog'];

export const ocupaChao = (alvo: Alvo): boolean =>
  alvo.pecasRestantes > 0 && (alvo.tipo === 'pile' || alvo.tipo === 'big');

/** O ponto cai dentro do alvo, com a folga do cachorro. */
export const ocupaPonto = (alvo: Alvo, x: number, z: number): boolean =>
  Math.hypot(alvo.x - x, alvo.z - z) <
  RAIO_DO_ALVO_EM_METROS[alvo.tipo] + CACHORRO.desvio.folgaEmMetros;

export function monteNoPonto(estado: EstadoDoJogo, x: number, z: number): Alvo | null {
  for (const alvo of estado.alvos) if (ocupaChao(alvo) && ocupaPonto(alvo, x, z)) return alvo;
  return null;
}

const livre = (estado: EstadoDoJogo, x: number, z: number): boolean =>
  livreDeParede(estado, x, z) && monteNoPonto(estado, x, z) === null;

/** Põe o cachorro no ponto livre mais próximo. Falso: não há nenhum por perto. */
export function sairDoMonte(estado: EstadoDoJogo, corpo: Bicho): boolean {
  if (!monteNoPonto(estado, corpo.x, corpo.z)) return true;
  for (
    let raio = PROCURA.passoEmMetros;
    raio <= PROCURA.raioEmMetros;
    raio += PROCURA.passoEmMetros
  )
    for (let i = 0; i < PROCURA.direcoes; i++) {
      const angulo = (i / PROCURA.direcoes) * Math.PI * 2;
      const x = corpo.x + Math.sin(angulo) * raio;
      const z = corpo.z + Math.cos(angulo) * raio;
      if (!livre(estado, x, z)) continue;
      corpo.x = x;
      corpo.z = z;
      return true;
    }
  return false;
}

/** Um passo neste rumo, se o lugar está livre. */
function pisar(estado: EstadoDoJogo, corpo: Bicho, rumo: number, passo: number): boolean {
  const x = corpo.x + Math.sin(rumo) * passo;
  const z = corpo.z + Math.cos(rumo) * passo;
  if (!livre(estado, x, z)) return false;
  corpo.x = x;
  corpo.z = z;
  corpo.virado = rumo;
  return true;
}

/** Perto assim de uma parada, segue para a próxima. */
const CHEGOU_EM_METROS = 0.2;

function linhaLivre(estado: EstadoDoJogo, corpo: Cachorro, x: number, z: number): boolean {
  const { casaEmMetros, chegadaEmMetros } = CACHORRO.desvio;
  const longe = Math.hypot(x - corpo.x, z - corpo.z);
  for (
    let metros = casaEmMetros / 2;
    metros < longe - chegadaEmMetros;
    metros += casaEmMetros / 2
  ) {
    const parte = metros / longe;
    if (!livre(estado, corpo.x + (x - corpo.x) * parte, corpo.z + (z - corpo.z) * parte))
      return false;
  }
  return true;
}

/** Um passo até o ponto, reto ou, com algo no meio, pelo caminho livre mais curto. */
export function andarContornando(
  estado: EstadoDoJogo,
  corpo: Cachorro,
  x: number,
  z: number,
  passo: number,
  dt: number,
): void {
  corpo.novoDesvioEmSegundos -= dt;
  if (corpo.novoDesvioEmSegundos <= 0) {
    corpo.novoDesvioEmSegundos = CACHORRO.desvio.intervaloEmSegundos;
    corpo.desvio = linhaLivre(estado, corpo, x, z) ? [] : acharDesvio(estado, corpo, { x, z });
  }
  const parada = corpo.desvio.at(-1);
  if (parada && Math.hypot(parada.x - corpo.x, parada.z - corpo.z) < CHEGOU_EM_METROS)
    corpo.desvio.pop();
  const { x: paraX, z: paraZ } = corpo.desvio.at(-1) ?? { x, z };
  const longe = Math.hypot(paraX - corpo.x, paraZ - corpo.z);
  corpo.andando = longe > 0.05 && passo > 0;
  if (!corpo.andando) return;
  const rumo = Math.atan2(paraX - corpo.x, paraZ - corpo.z);
  const dado = Math.min(passo, longe);
  corpo.andando = [0, 0.6, -0.6, 1.2, -1.2].some((giro) => pisar(estado, corpo, rumo + giro, dado));
}
