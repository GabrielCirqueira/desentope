// O palco acha o alvo pelo nome e um lugar para olhar para ele sem nada na frente.
import { Mesh, type Object3D, Raycaster, Vector3 } from 'three';
import { CAMERA } from '#configuracao/jogador/camera';
import { type IdDoMorador, MORADORES } from '#configuracao/moradores/moradores';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { podeFicarEm } from '#regras/jogador/jogador';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Um ponto do mundo; `front` é para onde ele olha, se tiver frente. */
export interface PontoDeVista {
  x: number;
  z: number;
  altura: number;
  frente?: number | undefined;
}

export type IdDoPonto = number | string | PontoDeVista;

const OLHAR = {
  /** Quantos lados se tenta em volta do alvo. */
  lados: 32,
  distancias: [1, 0.85, 1.15, 0.7, 1.3],
  /** O que a linha de visão encontra a esta distância do alvo já é o próprio alvo. */
  proprioEmMetros: 1.1,
  alturaDoAlvo: 0.7,
  alturaDaPessoa: 1,
  alturaDaLoja: 1.6,
  /** Folga até um monte ou objeto grande que não seja o alvo. */
  limpoEmMetros: 1,
} as const;

const alturas: Record<string, number> = {
  big: 0.7,
  pile: 0.5,
  dirt: 0.02,
  drain: 0.05,
  loose: 0.1,
};

/** `12` ou `alvo:12`, `conserto:3`, `loja:0`, `cida`, `caçamba`, o `id` do lugar no mapa ou um ponto. */
export function acharPonto(estado: EstadoDoJogo, id: IdDoPonto): PontoDeVista {
  if (typeof id === 'object') return id;
  const dados = dadosDe(estado);
  const [tipo = '', descanso] = String(id).split(':');
  const indice = Number(descanso ?? id);
  if (typeof id === 'number' || tipo === 'alvo') {
    const alvo = estado.alvos[indice];
    if (alvo) return { x: alvo.x, z: alvo.z, altura: alturas[alvo.tipo] ?? 0.5 };
  }
  const loja = tipo === 'loja' ? dados.lojas[indice] : undefined;
  if (loja) return { x: loja.x, z: loja.z, altura: OLHAR.alturaDaLoja, frente: loja.rotationY };
  const conserto =
    tipo === 'conserto' ? dados.consertos[indice] : dados.consertos.find((r) => r.idDoLugar === id);
  if (conserto)
    return { x: conserto.x, z: conserto.z, altura: OLHAR.alturaDoAlvo, frente: conserto.rotationY };
  if (MORADORES.some((regras) => regras.id === id)) {
    const pose = poseDoMorador(estado, id as IdDoMorador);
    if (pose) return { x: pose.x, z: pose.z, altura: OLHAR.alturaDaPessoa, frente: pose.virado };
  }
  const posto = dados.postos.find((item) => item.tipo === id);
  if (posto) return { x: posto.x, z: posto.z, altura: OLHAR.alturaDoAlvo };
  throw new Error(`Palco: não achei "${String(id)}" na região ${estado.regiao}`);
}

/** Vale como parede: visível, opaco e com espessura. Marca no chão, brilho e fumaça não valem. */
function blocos(objeto: Object3D): boolean {
  if (!(objeto instanceof Mesh)) return false;
  for (let paraCima: Object3D | null = objeto; paraCima; paraCima = paraCima.parent)
    if (!paraCima.visible) return false;
  const material = Array.isArray(objeto.material) ? objeto.material[0] : objeto.material;
  return material?.transparent !== true && material?.depthWrite !== false;
}

function criarVista(desenho: DesenhoDaCena) {
  const raio = new Raycaster();
  raio.layers.enableAll();
  const olho = new Vector3();
  const mira = new Vector3();
  const paredes: Object3D[] = [];
  desenho.cena.updateMatrixWorld(true);
  desenho.cena.traverse((objeto) => {
    if (blocos(objeto)) paredes.push(objeto);
  });
  /** Quantos metros faltam ver até o alvo; zero é visão livre. */
  return (deX: number, deY: number, deZ: number, ate: Vector3): number => {
    olho.set(deX, deY, deZ);
    mira.copy(ate).sub(olho);
    const alcance = mira.length() - OLHAR.proprioEmMetros;
    if (alcance <= 0) return 0;
    raio.set(olho, mira.normalize());
    raio.near = 0;
    raio.far = alcance;
    const batida = raio.intersectObjects(paredes, false)[0];
    return batida ? alcance - batida.distance : 0;
  };
}

function lotado(estado: EstadoDoJogo, ponto: PontoDeVista, x: number, z: number): boolean {
  return estado.alvos.some(
    (alvo) =>
      alvo.pecasRestantes > 0 &&
      (alvo.tipo === 'pile' || alvo.tipo === 'big') &&
      Math.hypot(alvo.x - ponto.x, alvo.z - ponto.z) > 0.1 &&
      Math.hypot(alvo.x - x, alvo.z - z) < OLHAR.limpoEmMetros,
  );
}

interface Lugar {
  x: number;
  y: number;
  z: number;
  escondido: number;
}

/** Os lugares em volta, do mais perto da frente para o mais longe dela: 0, +1, -1, +2, -2... */
function lugaresEmVolta(
  ponto: PontoDeVista,
  metros: number,
  comeco: number,
): { x: number; z: number }[] {
  return Array.from({ length: OLHAR.lados }, (_, i) => {
    const virada = Math.ceil(i / 2) * (i % 2 === 0 ? 1 : -1);
    const angulo = comeco + (virada / OLHAR.lados) * Math.PI * 2;
    return { x: ponto.x + Math.sin(angulo) * metros, z: ponto.z + Math.cos(angulo) * metros };
  });
}

export interface ResultadoDoOlhar {
  livre: boolean;
  x: number;
  z: number;
}

/** O melhor lugar a esta distância: o primeiro com a visão livre ou o menos tapado. */
function melhorLugar(
  desenho: DesenhoDaCena,
  estado: EstadoDoJogo,
  ponto: PontoDeVista,
  mira: Vector3,
  lugares: { x: number; z: number }[],
): Lugar | null {
  const dados = dadosDe(estado);
  const vista = criarVista(desenho);
  let melhor: Lugar | null = null;
  for (const { x, z } of lugares) {
    if (!podeFicarEm(dados, x, z) || lotado(estado, ponto, x, z)) continue;
    const y = dados.terreno.alturaEm(x, z) ?? 0;
    const escondido = vista(x, y + CAMERA.alturaDoOlhoEmMetros, z, mira);
    if (!melhor || escondido < melhor.escondido) melhor = { x, z, y, escondido };
    if (escondido === 0) break;
  }
  return melhor;
}

/**
 * Põe a pessoa a essa distância, virada para o alvo. Tenta primeiro a frente dele e depois os
 * lados; `ladoEmGraus` muda o ponto de partida.
 */
export function olharPara(
  desenho: DesenhoDaCena,
  estado: EstadoDoJogo,
  id: IdDoPonto,
  metros: number,
  ladoEmGraus = 0,
): ResultadoDoOlhar {
  const ponto = acharPonto(estado, id);
  const chao = dadosDe(estado).terreno.alturaEm(ponto.x, ponto.z) ?? 0;
  const mira = new Vector3(ponto.x, chao + ponto.altura, ponto.z);
  const comeco = (ponto.frente ?? 0) + (ladoEmGraus * Math.PI) / 180;
  // Sem lugar na distância pedida (rua, muro), vale um pouco mais perto ou mais longe.
  const lugares = OLHAR.distancias.flatMap((parte) =>
    lugaresEmVolta(ponto, metros * parte, comeco),
  );
  const melhor = melhorLugar(desenho, estado, ponto, mira, lugares);
  if (!melhor) throw new Error(`Palco: nenhum lugar a ${metros} m de "${JSON.stringify(id)}"`);
  const { x, y, z, escondido } = melhor;
  const giro = Math.atan2(x - ponto.x, z - ponto.z);
  const longe = Math.hypot(x - ponto.x, z - ponto.z);
  const inclinacao = Math.atan2(mira.y - (y + CAMERA.alturaDoOlhoEmMetros), longe);
  Object.assign(estado.jogador, { x, y, z, giro, inclinacao });
  Object.assign(estado.jogadorAnterior, estado.jogador);
  return { livre: escondido === 0, x, z };
}
