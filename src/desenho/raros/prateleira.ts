// Os raros achados, na prateleira.
import {
  Box3,
  BufferGeometry,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  type Object3D,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DESENHO_DO_FINAL } from '#configuracao/final/cena-final';
import { PRATELEIRA } from '#configuracao/jogador/pontos-de-uso';
import { type IdDoRaro, RAROS } from '#configuracao/raros/raros';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { EstadoDoJogo } from '#regras/partida/estado';

interface Nicho {
  id: IdDoRaro;
  meshes: Mesh[];
  /** Os materiais originais, para quando o raro for achado. */
  originais: Mesh['material'][];
}

/** O raro no tamanho do nicho, apoiado na base dele. */
function criarNicho(
  modelos: AcervoDeModelos,
  id: IdDoRaro,
  lugar: Vector3,
): { objeto: Object3D; nicho: Nicho } {
  const objeto = modelos.pegarModeloDaLuz(id).clone();
  const caixa = new Box3().setFromObject(objeto);
  const tamanho = caixa.getSize(new Vector3());
  const escala = Math.min(
    PRATELEIRA.larguraDoNichoEmMetros / tamanho.x,
    PRATELEIRA.alturaDoNichoEmMetros / tamanho.y,
  );
  const centro = caixa.getCenter(new Vector3());
  objeto.scale.setScalar(escala);
  objeto.position.set(
    lugar.x - centro.x * escala,
    lugar.y - caixa.min.y * escala,
    lugar.z - centro.z * escala,
  );
  const meshes: Mesh[] = [];
  objeto.traverse((parte) => {
    if (parte instanceof Mesh) meshes.push(parte);
  });
  return { objeto, nicho: { id, meshes, originais: meshes.map((malha) => malha.material) } };
}

function criarTrofeu(prateleira: Object3D, modelos: AcervoDeModelos): Object3D {
  const trofeu = modelos.pegarModelo('trophy').clone();
  const dentro = new Box3().setFromObject(prateleira);
  const mundo = prateleira.getWorldPosition(new Vector3());
  trofeu.position.set(0, dentro.max.y - mundo.y, 0);
  trofeu.scale.setScalar(DESENHO_DO_FINAL.trophy.escala / 2);
  trofeu.visible = false;
  prateleira.add(trofeu);
  return trofeu;
}

/** As silhuetas dos que faltam, juntas numa chamada só: têm todas a mesma cor. */
function juntarSilhuetas(prateleira: Object3D, meshes: readonly Mesh[]): BufferGeometry | null {
  prateleira.updateMatrixWorld(true);
  const local = new Matrix4().copy(prateleira.matrixWorld).invert();
  const partes = meshes.map((malha) => {
    const geometria = malha.geometry.index ? malha.geometry.toNonIndexed() : malha.geometry.clone();
    for (const nome of Object.keys(geometria.attributes)) {
      if (nome !== 'position' && nome !== 'normal') geometria.deleteAttribute(nome);
    }
    return geometria.applyMatrix4(new Matrix4().multiplyMatrices(local, malha.matrixWorld));
  });
  const juntado = partes.length > 0 ? mergeGeometries(partes, false) : null;
  for (const parte of partes) parte.dispose();
  return juntado;
}

/** Os 24 nichos: o raro achado, ou a silhueta dele. A ordem é a da lista de raros. */
export function criarDesenhoDaPrateleira(prateleira: Object3D, modelos: AcervoDeModelos) {
  const lugares = modelos.pegarLugares('shelf');
  const silhueta = new MeshLambertMaterial({ color: PRATELEIRA.corDaSilhueta });
  const objetos: Object3D[] = [];
  const nichos = RAROS.map(({ id }, indice) => {
    const lugar = lugares.get(`slot-${String(indice + 1).padStart(2, '0')}`);
    if (!lugar) throw new Error(`A prateleira não tem o nicho do raro ${id}`);
    const { objeto, nicho } = criarNicho(modelos, id, lugar.position);
    prateleira.add(objeto);
    objetos.push(objeto);
    return nicho;
  });
  // Cidade 100%: o troféu em cima da prateleira.
  const trofeu = criarTrofeu(prateleira, modelos);
  let mostrado = -1;
  const faltando = new Mesh(new BufferGeometry(), silhueta);
  prateleira.add(faltando);
  // A prateleira não se mexe: a posição no mundo é lida uma vez.
  const centro = new Vector3();
  prateleira.getWorldPosition(centro);
  const alcance = modelos.sombrasDoDetalhe
    ? PRATELEIRA.distanciaDoDesenhoEmMetros
    : PRATELEIRA.distanciaDoDesenhoDaLuzEmMetros;
  const pertoAoQuadrado = alcance ** 2;
  let perto = true;

  return {
    atualizar({ rarosAchados, jogador, cidadePerfeita }: EstadoDoJogo): void {
      trofeu.visible = cidadePerfeita;
      const dx = jogador.x - centro.x;
      const dz = jogador.z - centro.z;
      const estaPerto = dx * dx + dz * dz <= pertoAoQuadrado;
      if (estaPerto !== perto) {
        perto = estaPerto;
        for (const objeto of objetos) objeto.visible = estaPerto;
        faltando.visible = estaPerto;
      }
      if (rarosAchados.length === mostrado) return;
      mostrado = rarosAchados.length;
      const sumido: Mesh[] = [];
      for (const { id, meshes, originais } of nichos) {
        const achado = rarosAchados.includes(id);
        meshes.forEach((malha, indice) => {
          if (achado) malha.material = originais[indice] ?? silhueta;
          malha.layers.set(0);
          if (!achado) {
            sumido.push(malha);
            malha.layers.disableAll();
          }
        });
      }
      faltando.geometry.dispose();
      const juntado = juntarSilhuetas(prateleira, sumido);
      faltando.geometry = juntado ?? new BufferGeometry();
      faltando.visible = perto && juntado !== null;
    },
  };
}
