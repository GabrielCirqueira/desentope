// Lodo: uma imagem de 512 x 512 diz onde está sujo (1) e limpo (0). O material lê essa imagem.
// Passar a ferramenta só apaga um círculo nela. Não cria objeto nenhum.
import * as THREE from 'three';
export const LODO = { size: 512, x0: -26, z0: -30, meters: 52, points: 600000, height: 1.5 };
export const TOOLS = [
  { key: 'Escova', width: .55, head: [.5, .1, .16], color: 14, bristle: 22 },
  { key: 'Vassoura', width: 1.1, head: [1.0, .1, .16], color: 17, bristle: 14 },
  { key: 'Rodo', width: 2.0, head: [1.9, .12, .1], color: 19, bristle: 8 },
  { key: 'Lavadora', width: 3.4, head: [3.2, .34, .6], color: 46, bristle: 22 },
];
export function createLodo(blocked) {
  const N = LODO.size, S = N / LODO.meters, d = new Uint8Array(N * N); let total = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { d[j * N + i] = 255; if (!blocked(LODO.x0 + (i + .5) / S, LODO.z0 + (j + .5) / S)) total += 255; }
  const tex = new THREE.DataTexture(d, N, N, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true; let left = total;
  // apaga em volta do ponto e devolve quanto saiu, em pontos do contador
  function wipe(x, z, radius, force = 1) {
    const cx = (x - LODO.x0) * S, cz = (z - LODO.z0) * S, r = radius * S, a = Math.max(0, Math.floor(cx - r - 1)), b = Math.min(N - 1, Math.ceil(cx + r + 1)), c = Math.max(0, Math.floor(cz - r - 1)), e = Math.min(N - 1, Math.ceil(cz + r + 1)); let out = 0;
    for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) { const k = j * N + i, v = d[k]; if (!v) continue; const q = Math.hypot(i + .5 - cx, j + .5 - cz), w = Math.max(0, Math.min(1, (r - q) / 1.5 + .5)); const n = Math.min(v, Math.round(255 * Math.max(0, 1 - w * force))); if (n < v) { out += v - n; d[k] = n < 14 ? 0 : n; } }
    if (out) tex.needsUpdate = true; out = Math.min(left, out); left -= out; return out / total * LODO.points;
  }
  return { tex, wipe, left: () => left / total, at: (x, z) => { const i = Math.floor((x - LODO.x0) * S), j = Math.floor((z - LODO.z0) * S); return i < 0 || j < 0 || i >= N || j >= N ? 0 : d[j * N + i] / 255; } };
}
