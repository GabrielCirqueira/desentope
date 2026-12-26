import { Mesh, MeshBasicMaterial, type Object3D, PlaneGeometry, type Scene, Vector3 } from 'three';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import { BIG_SHOW } from '#configuracao/objetos-grandes/espetaculo';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { PileShape } from '#desenho/lixo/montes/sensacao-do-monte';
import { waiting } from '#desenho/objetos-grandes/antes-de-voar';
import type { Target } from '#regras/lixo/alvos/alvos';
import { bigProgress } from '#regras/objetos-grandes/objetos-grandes';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

const STAGES = FEEL.big.trembleMeters.length;

/** Em qual terço está o progresso: 0, 1 ou 2. */
function stageOf(progress: number): number {
  return Math.min(STAGES - 1, Math.floor(progress * STAGES));
}

/**
 * Como o objeto grande se mostra enquanto é puxado: treme, e a partir do segundo terço inclina
 * para quem puxa. Escreve em `out`; falso se ele está parado.
 */
export function bigShape(
  data: RegionData,
  target: Target,
  fromX: number,
  fromZ: number,
  timeSeconds: number,
  out: PileShape,
): boolean {
  if (target.damage <= 0) return false;
  const progress = Math.min(1, bigProgress(data, target));
  const stage = stageOf(progress);
  const wave = Math.sin(timeSeconds * FEEL.big.trembleWavesPerSecond * Math.PI * 2);
  const amplitude = FEEL.big.trembleMeters[stage] ?? 0;
  const dx = target.x - fromX;
  const dz = target.z - fromZ;
  const length = Math.hypot(dx, dz) || 1;
  out.fraction = 1;
  out.lean = -FEEL.big.maxTiltRadians * progress;
  out.dirX = dx / length;
  out.dirZ = dz / length;
  // O tremor vai de lado, perpendicular a quem puxa.
  out.shakeX = (-dz / length) * wave * amplitude;
  out.shakeZ = (dx / length) * wave * amplitude;
  return true;
}

export interface Flight {
  object: Object3D;
  model: string;
  from: Vector3;
  /** De onde o voo sai: o barco arrasta antes de voar. */
  takeOff: Vector3;
  /** Começa negativo nos que fazem algo no lugar antes de voar. */
  seconds: number;
  rotationY: number;
  area: number;
}

const to = new Vector3();

/**
 * O objeto grande que se soltou voa em arco até o caminhão, em 1,2 s, e termina com um baque.
 * O dinheiro já entrou nas regras quando ele soltou; aqui é só o que se vê.
 */
export function createBigObjectView(
  scene: Scene,
  models: ModelStore,
  truck: Vector3,
  onLand: (at: Vector3, area: number) => void,
) {
  const flights: Flight[] = [];
  // Os que já pousaram esperam aqui, por modelo, para o próximo voo não criar objeto de novo.
  const spare = new Map<string, Object3D[]>();
  const landing = new Vector3();
  const { screen } = BIG_SHOW;
  const glass = new Mesh(
    new PlaneGeometry(screen.widthMeters, screen.heightMeters),
    new MeshBasicMaterial({ color: screen.color }),
  );
  glass.position.set(0, screen.upMeters, screen.outMeters);

  function take(name: string): Object3D {
    const free = spare.get(name)?.pop();
    if (free) return free;
    const clone = models.getModel(name as never).clone(true);
    // O objeto voa por cima da praça toda: o volume dele não decide se aparece.
    clone.traverse((child) => {
      child.frustumCulled = false;
    });
    return clone;
  }

  return {
    react(event: GameEvent, state: GameState): void {
      if (event.type !== 'bigReleased') return;
      const target = state.targets[event.target];
      if (!target?.model) return;
      const object = take(target.model);
      object.position.set(target.x, target.y, target.z);
      object.rotation.set(0, target.rotationY, 0);
      object.visible = true;
      object.scale.setScalar(1);
      scene.add(object);
      if (target.model === 'arcade') object.add(glass);
      flights.push({
        object,
        model: target.model,
        from: new Vector3(target.x, target.y, target.z),
        takeOff: new Vector3(target.x, target.y, target.z),
        seconds: -(BIG_SHOW.holdSeconds[target.model] ?? 0),
        rotationY: target.rotationY,
        area: target.area,
      });
    },
    update(dtSeconds: number): void {
      to.copy(truck);
      to.y += FEEL.big.landHeightMeters;
      for (let i = flights.length - 1; i >= 0; i--) {
        const flight = flights[i];
        if (!flight) continue;
        flight.seconds += dtSeconds;
        if (waiting(flight)) continue;
        const t = Math.min(1, flight.seconds / FEEL.big.flightSeconds);
        // Sobe primeiro e só depois anda: o caminhão pode estar atrás de quem puxa.
        flight.object.position.lerpVectors(flight.takeOff, to, t * t);
        flight.object.position.y += Math.sin(Math.PI * t ** FEEL.big.arcPower) * FEEL.big.arcMeters;
        flight.object.rotation.z = t * 0.9;
        const pop = Math.min(1, flight.seconds / FEEL.big.popSeconds);
        // A piscina voa murcha; os outros dão um estalo ao sair.
        if (flight.model !== 'kiddie-pool') {
          flight.object.scale.setScalar(1 + Math.sin(Math.PI * pop) * FEEL.big.popScale);
        }
        if (t < 1) continue;
        scene.remove(flight.object);
        flight.object.remove(glass);
        landing.copy(to);
        onLand(landing, flight.area);
        const list = spare.get(flight.model) ?? [];
        list.push(flight.object);
        spare.set(flight.model, list);
        flights.splice(i, 1);
      }
    },
    dispose(): void {
      for (const flight of flights) scene.remove(flight.object);
      flights.length = 0;
      glass.removeFromParent();
      glass.geometry.dispose();
      glass.material.dispose();
      spare.clear();
    },
  };
}
