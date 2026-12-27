// O caminho do cachorro entre os montes: por onde ir quando a linha reta até a pessoa está fechada.
import { CACHORRO } from '#configuracao/moradores/bichos';
import { livreDeParede } from '#regras/jogador/paredes-que-mudam';
import { ocupaChao, ocupaPonto } from '#regras/moradores/montes-no-caminho';
import type { EstadoDoJogo } from '#regras/partida/estado';

const { casaEmMetros: CASA, casasPorLado: LADO, chegadaEmMetros } = CACHORRO.desvio;
const MEIO = (LADO - 1) / 2;
const COMECO = MEIO * LADO + MEIO;
const VIZINHAS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;

interface Ponto {
  x: number;
  z: number;
}

/** Procura a partir do cachorro, casa por casa. Devolve as paradas, da última à primeira; vazio: não há. */
export function acharDesvio(estado: EstadoDoJogo, de: Ponto, ate: Ponto): Ponto[] {
  const montes = estado.alvos.filter(ocupaChao);
  const veioDe = new Int32Array(LADO * LADO).fill(-1);
  const fila = [COMECO];
  veioDe[COMECO] = COMECO;
  // As casas são presas ao chão, e não ao cachorro: assim o caminho não muda enquanto ele anda.
  const x0 = (Math.round(de.x / CASA) - MEIO) * CASA;
  const z0 = (Math.round(de.z / CASA) - MEIO) * CASA;
  const lugar = (casa: number): Ponto => ({
    x: x0 + (casa % LADO) * CASA,
    z: z0 + Math.floor(casa / LADO) * CASA,
  });
  const aberta = ({ x, z }: Ponto): boolean =>
    !montes.some((monte) => ocupaPonto(monte, x, z)) && livreDeParede(estado, x, z);
  for (let i = 0; i < fila.length; i++) {
    const casa = fila[i] as number;
    const { x, z } = lugar(casa);
    if (Math.hypot(ate.x - x, ate.z - z) <= chegadaEmMetros) return voltar(casa, veioDe, lugar);
    for (const vizinha of vizinhasDe(casa)) {
      if (veioDe[vizinha] !== -1) continue;
      // Fechada fica marcada, para não ser olhada de novo, mas não abre caminho.
      veioDe[vizinha] = casa;
      if (aberta(lugar(vizinha))) fila.push(vizinha);
    }
  }
  return [];
}

function vizinhasDe(casa: number): number[] {
  const coluna = casa % LADO;
  const linha = Math.floor(casa / LADO);
  // Na beira da grade não se abre mais nada.
  if (coluna === 0 || linha === 0 || coluna === LADO - 1 || linha === LADO - 1) return [];
  return VIZINHAS.map(([dx, dz]) => casa + dz * LADO + dx);
}

function voltar(fim: number, veioDe: Int32Array, lugar: (casa: number) => Ponto): Ponto[] {
  const paradas: Ponto[] = [];
  for (let casa = fim; casa !== COMECO; casa = veioDe[casa] as number) paradas.push(lugar(casa));
  return paradas;
}
