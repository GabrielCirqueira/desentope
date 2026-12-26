// O caminho de cada brinquedo: a mesma conta serve para a câmera, para o Léo e para as crianças.
import { MOVIMENTO_DO_BRINQUEDO } from '#configuracao/parque/movimento-dos-brinquedos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const { swing: golpe, seesaw: gangorra, slide: deslize } = MOVIMENTO_DO_BRINQUEDO;

export interface PontoDoBrinquedo {
  x: number;
  y: number;
  z: number;
}

/** Onde o brinquedo está no parque e para onde está virado. */
export function regraDoBrinquedo(id: string): { x: number; z: number; rotationY: number } | null {
  return dadosDaRegiao('park').consertos.find((regra) => regra.idDoLugar === id) ?? null;
}

/** Das medidas do modelo para o mundo. */
export function mundoDoBrinquedo(id: string, local: PontoDoBrinquedo): PontoDoBrinquedo {
  const regra = regraDoBrinquedo(id);
  if (!regra) return local;
  const cos = Math.cos(regra.rotationY);
  const sin = Math.sin(regra.rotationY);
  return {
    x: regra.x + local.x * cos + local.z * sin,
    y: local.y,
    z: regra.z - local.x * sin + local.z * cos,
  };
}

/** Para onde se olha no começo, na conta da pessoa (frente = -sen, -cos). */
export function giroDoBrinquedo(id: string): number {
  const virada = regraDoBrinquedo(id)?.rotationY ?? 0;
  // Na gangorra se olha para a outra ponta (-x); nos outros, para a frente do modelo (+z).
  return id === gangorra.id ? virada + Math.PI / 2 : virada + Math.PI;
}

export const golpearAngulo = (segundos: number): number =>
  Math.sin((segundos / golpe.periodoEmSegundos) * Math.PI * 2) * golpe.radianos;

export const elevacaoDaGangorra = (segundos: number): number =>
  Math.sin((segundos / gangorra.periodoEmSegundos) * Math.PI * 2) * gangorra.golpeEmMetros;

const misturar = (a: readonly number[], b: readonly number[], parte: number): [number, number] => [
  (a[0] ?? 0) + ((b[0] ?? 0) - (a[0] ?? 0)) * parte,
  (a[1] ?? 0) + ((b[1] ?? 0) - (a[1] ?? 0)) * parte,
];

/** Os olhos no escorregador: sobe a escada em 1 s e desce a rampa em 1,2 s. [z, y]. */
export function deslizarCaminho(segundos: number): [z: number, y: number] {
  if (segundos < deslize.subidaEmSegundos) {
    const parte = segundos / deslize.subidaEmSegundos;
    if (parte < 0.6) return misturar(deslize.escada, deslize.topoDaEscada, parte / 0.6);
    return misturar(deslize.topoDaEscada, deslize.topo, (parte - 0.6) / 0.4);
  }
  const parte = Math.min(1, (segundos - deslize.subidaEmSegundos) / deslize.paraBaixoEmSegundos);
  return misturar(deslize.topo, deslize.fim, parte * parte);
}

/** Onde ficam os olhos, no mundo. `scale` é o balanço de câmera das opções: 0 deixa parado. */
export function olhoDoBrinquedo(
  id: string,
  segundos: number,
  escala: number,
): PontoDoBrinquedo | null {
  const quantia = Math.min(1, escala);
  if (id === golpe.id) {
    const angulo = golpearAngulo(segundos) * quantia;
    const y = golpe.pivoEmMetros - golpe.cordaEmMetros * Math.cos(angulo) + golpe.olhoEmMetros;
    return mundoDoBrinquedo(id, {
      x: golpe.xDoAssento,
      y,
      z: golpe.cordaEmMetros * Math.sin(angulo),
    });
  }
  if (id === gangorra.id) {
    const y = gangorra.olhoEmMetros + elevacaoDaGangorra(segundos) * quantia;
    return mundoDoBrinquedo(id, { x: gangorra.xDoAssento, y, z: 0 });
  }
  if (id !== deslize.id || quantia === 0) return null;
  const [z, y] = deslizarCaminho(segundos);
  return mundoDoBrinquedo(id, { x: 0, y, z });
}

/** Quanto a vista inclina. */
export function inclinacaoDoBrinquedo(id: string, segundos: number, escala: number): number {
  const quantia = Math.min(1, escala);
  if (id === golpe.id)
    return golpearAngulo(segundos) * quantia * MOVIMENTO_DO_BRINQUEDO.parteDaInclinacao;
  if (id === gangorra.id) return MOVIMENTO_DO_BRINQUEDO.inclinacaoDaGangorraEmRadianos;
  if (id !== deslize.id) return 0;
  const { subida, paraBaixo } = MOVIMENTO_DO_BRINQUEDO.inclinacaoDoDeslizeEmRadianos;
  return (segundos > deslize.subidaEmSegundos ? paraBaixo : subida) * quantia;
}
