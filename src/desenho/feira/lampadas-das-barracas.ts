// A luz de cada barraca montada: um varal de lâmpadas na frente e o clarão no chão.
import {
  AdditiveBlending,
  CircleGeometry,
  type Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  SphereGeometry,
} from 'three';
import { LAMPADAS_DA_BARRACA as LUZ } from '#configuracao/feira/rua-da-feira';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const provisorio = new Object3D();

/** As duas malhas, uma chamada de desenho cada. */
function criarMalhas(barracas: number) {
  const lampadas = new InstancedMesh(
    new SphereGeometry(LUZ.raioEmMetros, 8, 6),
    new MeshBasicMaterial({ color: LUZ.cor }),
    barracas * LUZ.quantas,
  );
  const claroes = new InstancedMesh(
    new CircleGeometry(LUZ.claraoEmMetros, 24).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      color: LUZ.corDoClarao,
      transparent: true,
      opacity: LUZ.forcaDoClarao,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    barracas,
  );
  lampadas.frustumCulled = false;
  claroes.frustumCulled = false;
  return { lampadas, claroes };
}

export function criarLampadasDasBarracas(grupo: Group) {
  const { consertos, terreno } = dadosDaRegiao('market');
  const { lampadas, claroes } = criarMalhas(consertos.length);
  grupo.add(lampadas, claroes);
  let mostrado = '';

  /** Põe as lâmpadas da barraca `b`, ou as encolhe a nada. */
  function colocar(b: number, acesa: boolean): void {
    const barraca = consertos[b];
    if (!barraca) return;
    const giro = barraca.rotationY ?? 0;
    const [cos, sin] = [Math.cos(giro), Math.sin(giro)];
    const y = terreno.alturaEm(barraca.x, barraca.z) ?? 0;
    provisorio.scale.setScalar(acesa ? 1 : 0);
    const frente = LUZ.frenteEmMetros;
    for (let i = 0; i < LUZ.quantas; i++) {
      const parte = i / (LUZ.quantas - 1);
      const lado = (parte - 0.5) * LUZ.larguraEmMetros;
      const caimento = LUZ.caimentoEmMetros * 4 * parte * (1 - parte);
      provisorio.position.set(
        barraca.x + cos * lado + sin * frente,
        y + LUZ.alturaEmMetros - caimento,
        barraca.z - sin * lado + cos * frente,
      );
      provisorio.updateMatrix();
      lampadas.setMatrixAt(b * LUZ.quantas + i, provisorio.matrix);
    }
    provisorio.position.set(barraca.x + sin * frente, y + 0.03, barraca.z + cos * frente);
    provisorio.updateMatrix();
    claroes.setMatrixAt(b, provisorio.matrix);
  }

  return {
    /** Só refaz quando uma barraca é montada ou outra partida é aberta. */
    atualizar(estado: EstadoDoJogo): void {
      // Na cena do fim os varais se acendem um a um, até a metade dela.
      const cena = estado.cenaDaRegiaoEmSegundos;
      const ate =
        cena === null
          ? consertos.length
          : Math.floor((cena / LUZ.acenderEmSegundos) * consertos.length);
      const agora = `${estado.reabertura.consertado.join()}/${Math.min(ate, consertos.length)}`;
      if (agora === mostrado) return;
      mostrado = agora;
      for (let b = 0; b < consertos.length; b++)
        colocar(b, b < ate && estado.reabertura.consertado[b] === true);
      lampadas.instanceMatrix.needsUpdate = true;
      claroes.instanceMatrix.needsUpdate = true;
    },
    dispose(): void {
      lampadas.material.dispose();
      claroes.material.dispose();
      lampadas.dispose();
      claroes.dispose();
    },
  };
}
