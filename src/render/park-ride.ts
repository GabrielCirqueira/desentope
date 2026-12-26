// A câmera dentro do balanço, da gangorra e do escorregador (F34).
import type { PerspectiveCamera } from 'three';
import { toyEye, toyPitch } from '#regras/parque/movimento-dos-brinquedos';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';

export function applyParkRide(camera: PerspectiveCamera, state: GameState, scale: number): void {
  const { ride } = state.toys;
  if (!ride) return;
  const eye = toyEye(ride.id, ride.seconds, scale);
  if (!eye) return;
  const ground = regionData('park').ground.heightAt(eye.x, eye.z) ?? 0;
  camera.position.set(eye.x, ground + eye.y, eye.z);
  camera.rotation.x += toyPitch(ride.id, ride.seconds, scale);
}
