// Partículas de lascas, poeira e faíscas.
import {
  BoxGeometry,
  Color,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Quaternion,
  type Scene,
  Vector3,
} from 'three';
import type { Material } from '#configuracao/lixo/materiais';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';

interface Particula {
  vida: number;
  position: Vector3;
  velocidade: Vector3;
  tipo: Material['particula'] | null;
  /** Ângulo de partida do grão, para não saírem todos iguais. */
  angulo: number;
}

export interface Particulas {
  avisar(
    lugar: { x: number; y: number; z: number },
    quantidade: number,
    tipo: Material['particula'],
    /** Os grãos que iriam para este ponto vão para o lado contrário. */
    longeDe?: Vector3,
  ): void;
  atualizar(dtEmSegundos: number): void;
}

const matriz = new Matrix4();
const tamanho = new Vector3();
const giro = new Quaternion();
const euler = new Euler();
const tom = new Color();

const emVolta = () => Math.random() * 2 - 1;

/** Espelha no chão a velocidade que levaria o grão até o ponto. */
function desviar(velocidade: Vector3, de: { x: number; z: number }, ate: Vector3): void {
  if (velocidade.x * (ate.x - de.x) + velocidade.z * (ate.z - de.z) <= 0) return;
  velocidade.x = -velocidade.x;
  velocidade.z = -velocidade.z;
}

/** Reserva fixa, criada no carregamento: acabou, reaproveita a mais antiga. */
export function criarParticulas(cena: Scene, brilhos = false): Particulas {
  const quantidade = SENSACAO.particulas.reserva;
  // Faísca não recebe sombra nem luz: a própria cor já é o brilho.
  const material = brilhos ? new MeshBasicMaterial() : new MeshLambertMaterial();
  const malha = new InstancedMesh(new BoxGeometry(1, 1, 1), material, quantidade);
  malha.frustumCulled = false;
  const reserva: Particula[] = Array.from({ length: quantidade }, () => ({
    vida: 0,
    position: new Vector3(),
    velocidade: new Vector3(),
    tipo: null,
    angulo: 0,
  }));
  for (let i = 0; i < quantidade; i++) {
    malha.setMatrixAt(i, matriz.makeScale(0, 0, 0));
    malha.setColorAt(i, tom.set(0xffffff));
  }
  cena.add(malha);
  let cursor = 0;

  return {
    avisar(lugar, quantia, tipo, longeDe) {
      const velocidade = SENSACAO.particulas.velocidadeEmMetrosPorSegundo;
      for (let i = 0; i < quantia; i++) {
        const particula = reserva[cursor];
        if (particula) {
          particula.vida = SENSACAO.particulas.vidaEmSegundos;
          particula.position.set(lugar.x, lugar.y, lugar.z);
          particula.velocidade.set(
            emVolta() * velocidade,
            Math.random() * velocidade,
            emVolta() * velocidade,
          );
          if (longeDe) desviar(particula.velocidade, lugar, longeDe);
          particula.tipo = tipo;
          particula.angulo = tipo.cambalhotaEmRadianosPorSegundo ? Math.random() * Math.PI * 2 : 0;
          malha.setColorAt(cursor, tom.set(tipo.cor));
        }
        cursor = (cursor + 1) % quantidade;
      }
      if (malha.instanceColor) malha.instanceColor.needsUpdate = true;
    },
    atualizar(dtEmSegundos) {
      for (const [indice, particula] of reserva.entries()) {
        if (particula.vida <= 0 || !particula.tipo) continue;
        particula.vida -= dtEmSegundos;
        const gravidade =
          SENSACAO.particulas.gravidadeEmMetrosPorSegundo * particula.tipo.escalaDaGravidade;
        particula.velocidade.y -= gravidade * dtEmSegundos;
        particula.position.addScaledVector(particula.velocidade, dtEmSegundos);
        const restante = Math.max(0, particula.vida / SENSACAO.particulas.vidaEmSegundos);
        const [x, y, z] = particula.tipo.forma;
        tamanho.set(x, y, z).multiplyScalar(SENSACAO.particulas.sizeMeters * restante);
        particula.angulo += particula.tipo.cambalhotaEmRadianosPorSegundo * dtEmSegundos;
        giro.setFromEuler(euler.set(particula.angulo, particula.angulo / 2, 0));
        malha.setMatrixAt(indice, matriz.compose(particula.position, giro, tamanho));
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
