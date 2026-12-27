// Onde o cachorro e o gato estão e o que cada um faz agora.
import { GATO } from '#configuracao/moradores/bichos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

export interface Bicho {
  mostrado: boolean;
  x: number;
  z: number;
  virado: number;
  andando: boolean;
  /** Segundos que faltam do carinho. */
  acariciado: number;
}

export interface EstadoDosBichos {
  dog: Bicho & {
    sentando: boolean;
    /** Segundos que faltam apontando; acima de zero, ele está parado olhando o raro. */
    apontando: number;
    esperaDoPonto: number;
    /** Com um monte no caminho: as paradas do desvio, da última à primeira, e quanto falta para procurar outro. */
    desvio: { x: number; z: number }[];
    novoDesvioEmSegundos: number;
  };
  cat: Bicho & { ponto: number; dormindo: boolean; fugindo: boolean; moverEspera: number };
  /** A opção "Cachorro acompanha". */
  companhia: boolean;
  estavaSegurado: boolean;
}

const bicho = (): Bicho => ({
  mostrado: false,
  x: 0,
  z: 0,
  virado: 0,
  andando: false,
  acariciado: 0,
});

export const criarBichos = (): EstadoDosBichos => ({
  dog: {
    ...bicho(),
    sentando: false,
    apontando: 0,
    esperaDoPonto: 0,
    desvio: [],
    novoDesvioEmSegundos: 0,
  },
  cat: {
    ...bicho(),
    ponto: 0,
    dormindo: true,
    fugindo: false,
    moverEspera: GATO.segundosParaMoverIntervalo,
  },
  companhia: true,
  estavaSegurado: false,
});

/** Anda até o ponto sem atravessar o que tem corpo; devolve quanto ainda falta. */
export function andarPara(
  estado: EstadoDoJogo,
  corpo: Bicho,
  x: number,
  z: number,
  passo: number,
): number {
  const dx = x - corpo.x;
  const dz = z - corpo.z;
  const restante = Math.hypot(dx, dz);
  corpo.andando = restante > 0.05 && passo > 0;
  if (!corpo.andando) return restante;
  const parte = Math.min(1, passo / restante);
  const proximoX = corpo.x + dx * parte;
  const proximoZ = corpo.z + dz * parte;
  const { obstaculos } = dadosDe(estado);
  corpo.virado = Math.atan2(dx, dz);
  if (!obstaculos.batidas(proximoX, proximoZ)) {
    corpo.x = proximoX;
    corpo.z = proximoZ;
  } else if (!obstaculos.batidas(proximoX, corpo.z)) corpo.x = proximoX;
  else if (!obstaculos.batidas(corpo.x, proximoZ)) corpo.z = proximoZ;
  else corpo.andando = false;
  return restante * (1 - parte);
}
