// Monta a praça a partir do mapa e dos modelos do kit.
import * as THREE from 'three';
import { createSurface } from './look.js';

export function decode(pack) {
  const b = Uint8Array.from(atob(pack.bin), (c) => c.charCodeAt(0)).buffer, lin = pack.pal.map(([h, r, m, e, a]) => ({ c: new THREE.Color('#' + h), r, m, e, a }));
  const out = {};
  for (const [name, [o, nv, ni]] of Object.entries(pack.models)) {
    const p16 = new Int16Array(b, o, nv * 3), n8 = new Int8Array(b, o + nv * 6, nv * 3), k8 = new Uint8Array(b, o + nv * 9, nv); let q = o + nv * 10; q += (4 - ((q - o) % 4)) % 4;
    const idx = nv > 65535 ? new Uint32Array(b, q, ni) : new Uint16Array(b, q, ni), g = new THREE.BufferGeometry(), P = new Float32Array(nv * 3), C = new Float32Array(nv * 3), S = new Float32Array(nv * 4), N = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = p16[i * 3 + j] / 1000; N[i * 3 + j] = n8[i * 3 + j] / 127; } const m = lin[k8[i]] ?? lin[0]; C.set([m.c.r, m.c.g, m.c.b], i * 3); S.set([m.r, m.m, m.e, k8[i]], i * 4); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('surf', new THREE.BufferAttribute(S, 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); g.computeBoundingBox(); out[name] = g;
  }
  return out;
}
const ONE = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
export const matrixOf = (x, y, z, r = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(Y, r), ONE.clone().multiplyScalar(s));

function merge(list) {
  let nv = 0, ni = 0; for (const [g] of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), S = new Float32Array(nv * 4), I = new Uint32Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let a = 0, b = 0;
  for (const [g, m] of list) { const p = g.attributes.position, n = g.attributes.normal; nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3); } C.set(g.attributes.color.array, a * 3); S.set(g.attributes.surf.array, a * 4); for (let i = 0; i < g.index.count; i++) I[b + i] = g.index.array[i] + a; a += p.count; b += g.index.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('surf', new THREE.BufferAttribute(S, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
const LEAFY = /tree|bush|planter|flower|palm/, SOLID = /^(scenery|props|stations|big|piles)\//;

export function buildPlaza(pack, geo, extra) {
  const root = new THREE.Group(), blocks = new Map(), solids = [], items = pack.items.concat(extra);
  for (const [m, x, y, z, r, s] of items) {
    if (!geo[m]) continue; const leaf = LEAFY.test(m), key = `${Math.floor(x / 16)},${Math.floor(z / 16)},${leaf}`; if (!blocks.has(key)) blocks.set(key, { leaf, list: [] }); blocks.get(key).list.push([geo[m], matrixOf(x, y, z, r, s)]);
    if (SOLID.test(m)) solids.push(solid(geo[m], x, z, r, y, /tree|palm|lamp|sign/.test(m) ? .35 : 0));
  }
  const flat = createSurface(), leafy = createSurface({ sway: true });
  for (const { leaf, list } of blocks.values()) { const o = new THREE.Mesh(merge(list), leaf ? leafy : flat); o.castShadow = o.receiveShadow = true; root.add(o); }
  return { root, solids };
}
export function solid(g, x, z, r, y, radius) { const b = g.boundingBox; return { x, z, r, y, top: y + b.max.y, radius, x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }; }

// Prédios distantes: fecham o horizonte sem custar quase nada
export function buildSkyline() {
  const g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), n = 150, c = new THREE.Color(), m = new THREE.MeshLambertMaterial({ color: '#dfe6ea' }); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  m.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 bp;varying vec3 bn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nbp=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))*position;bn=normal;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 bp;varying vec3 bn;').replace('#include <color_fragment>', '#include <color_fragment>\nif(abs(bn.y)<.5){vec2 w=vec2(abs(bn.x)>.5?bp.z:bp.x,bp.y)/vec2(2.2,3.);vec2 f=fract(w);diffuseColor.rgb*=1.-.3*step(.25,f.x)*step(f.x,.75)*step(.3,f.y)*step(f.y,.78);}'); };
  const o = new THREE.InstancedMesh(g, m, n);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + R() * .05, d = 74 + R() * 80, w = 8 + R() * 8; o.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * d, 0, -4 + Math.cos(a) * d), new THREE.Quaternion().setFromAxisAngle(Y, a), new THREE.Vector3(w, 12 + (d - 74) * .16 + R() * R() * 18, w))); o.setColorAt(i, c.setHSL(.05 + R() * .55, .25, .6 + R() * .18)); }
  o.frustumCulled = false; return o;
}
