import * as THREE from 'three';
import { materialDaLama, materialDoPiso, materialLeve, materialDoRolo, FRAG_PASSADA, FRAG_ASSA } from './lama-material.js';

const TAM = 16, N = 160, CEL = TAM / N, SOL = new THREE.Vector3(9, 10, -7.4);
const tela = document.getElementById('jogo'), $ = id => document.getElementById(id);
const teste = new URLSearchParams(location.search).has('teste');
// sem placa de video o navegador desenha pelo processador: ja comeca no mais leve
const placa = (() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return ''; const e = g.getExtension('WEBGL_debug_renderer_info'), n = String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''); g.getExtension('WEBGL_lose_context')?.loseContext(); return n; })();
const semPlaca = /swiftshader|llvmpipe|software|basic render/i.test(placa);
const R = new THREE.WebGLRenderer({ canvas: tela, antialias: !semPlaca, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .1, 80);

// ceu: serve de fundo e de reflexo
const ceu = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 v; void main(){ vec3 d=normalize(v); float h=d.y; vec3 c=mix(vec3(.86,.80,.70),vec3(.20,.45,.82),smoothstep(-.02,.55,h)); c=mix(c,vec3(.34,.27,.21),smoothstep(-.12,-.4,h)); float n=sin(d.x*7.+d.z*3.)*sin(d.z*8.-d.x*2.+1.); c+=smoothstep(.35,1.,n)*smoothstep(.12,.4,h)*.5; float s=max(0.,dot(d,normalize(vec3(.55,.62,-.45)))); c+=vec3(1.,.86,.6)*(pow(s,400.)*14.+pow(s,14.)*.35); gl_FragColor=vec4(c,1.); }' }));
{ const c2 = new THREE.Scene(); c2.add(ceu.clone()); const p = new THREE.PMREMGenerator(R); cena.environment = p.fromScene(c2, .01).texture; cena.environmentIntensity = .62; }
ceu.name = 'ceu'; cena.add(ceu); cena.fog = new THREE.Fog(0xcdbb9e, 13, 26);
const sol = new THREE.DirectionalLight(0xffe7c4, 3.4); sol.position.copy(SOL); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; cena.add(sol, new THREE.HemisphereLight(0xcfe0f5, 0x6b5237, .35));

// ruido que se repete
let semente = 7; const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
function ruido(L) {
  const grade = n => { const g = Float32Array.from({ length: n * n }, sorteio); return (x, y) => { x *= n; y *= n; const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), G = (i, j) => g[((j % n + n) % n) * n + (i % n + n) % n]; return (G(a, b) * (1 - s) + G(a + 1, b) * s) * (1 - t) + (G(a, b + 1) * (1 - s) + G(a + 1, b + 1) * s) * t; }; };
  const camadas = (l) => { const f = l.map(grade); return (x, y) => { let s = 0, w = .5, z = 0; for (const g of f) { s += g(x, y) * w; z += w; w *= .5; } return s / z; }; };
  const c = [camadas([4, 8, 16]), camadas([8, 16, 32, 64]), camadas([32, 64, 128]), camadas([64, 128])], d = new Uint8Array(L * L * 4);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) for (let k = 0; k < 4; k++) { let v = c[k](x / L, y / L); if (k === 1) v = 1 - Math.abs(v * 2 - 1) * 1.7; v = (v - .5) * (k === 1 ? 1.1 : 1.7) + .5; d[(y * L + x) * 4 + k] = Math.max(0, Math.min(255, v * 255)); }
  const t = new THREE.DataTexture(d, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.imagem = d; t.lado = L; return t;
}
const RU = ruido(256), le = (x, y, k) => { const L = RU.lado, i = ((x * L | 0) % L + L) % L, j = ((y * L | 0) % L + L) % L; return RU.imagem[(j * L + i) * 4 + k] / 255; };

// regra: a mesma grade do jogo, 10 cm por casa
const grade = new Float32Array(N * N), blocos = new Uint8Array(TAM * TAM); let totalInicial = 1;
const alvo = (n, mip) => new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: !!mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, anisotropy: mip && !semPlaca ? 4 : 1 });
const RES = semPlaca ? 512 : 1024; let A = alvo(RES), B = alvo(RES); const assado = alvo(1024, true);
const U = { uMasc: { value: A.texture }, uAssado: { value: assado.texture }, uTam: { value: TAM }, uEsp: { value: 14 / 7.5 }, uPasso: { value: TAM / RES * 1.5 } }, uAgua = { value: .035 };
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), camQ = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cenaQ = new THREE.Scene(); cenaQ.add(quad);
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const passada = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FRAG_PASSADA, depthTest: false, uniforms: { uAntes: { value: null }, uRuido: { value: RU }, uTam: { value: TAM }, uDt: { value: 0 }, uMeia: { value: 1 }, uTira: { value: 1 }, uCordao: { value: 0 }, uAnda: { value: 0 }, uPos: { value: new THREE.Vector2 }, uDir: { value: new THREE.Vector2(0, -1) } } });
const copia = new THREE.ShaderMaterial({ vertexShader: VS, depthTest: false, uniforms: { t: { value: null } }, fragmentShader: 'varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,vUv).r,0.,0.,0.); }' });
function pinta(mat, dest) { quad.material = mat; R.setRenderTarget(dest); R.render(cenaQ, camQ); R.setRenderTarget(null); }
pinta(new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FRAG_ASSA, depthTest: false, uniforms: { uRuido: { value: RU }, uTam: { value: TAM } } }), assado);
let resta = 0;
function suja() {
  const d = new Float32Array(N * N * 4); totalInicial = 0; blocos.fill(0);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) * CEL - TAM / 2, z = (j + .5) * CEL - TAM / 2, r = Math.max(Math.abs(x) / 7.2, Math.abs(z) / 6.6);
    const v = Math.min(1, Math.max(0, (1.12 - r + (le(x * .06 + .2, z * .06, 0) - .5) * .55) * 5)); grade[j * N + i] = v; d[(j * N + i) * 4] = v; totalInicial += v;
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; copia.uniforms.t.value = t; pinta(copia, A); U.uMasc.value = A.texture; cheio = 0; resta = totalInicial; t.dispose();
}

// piso de pedra portuguesa
function piso() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#857d70'; g.fillRect(0, 0, 1024, 1024); const n = 32, w = 1024 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * w, y = j * w, onda = Math.sin((x + w / 2) / 1024 * Math.PI * 4) * 70, esc = ((y + w / 2 + onda + 2048) % 512) < 200, v = (sorteio() - .5) * 26, b = esc ? [62, 64, 68] : [224, 214, 194]; g.fillStyle = `rgb(${b.map(q => q + v | 0)})`; const k = 1.6 + sorteio() * 1.2; g.beginPath(); g.roundRect(x + k, y + k, w - 2 * k, w - 2 * k, 5); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(TAM * 2.5 / 4, TAM * 2.5 / 4); t.anisotropy = 16; return t;
}
const brilhos = Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, 1)); let vez = 0;
{ const g = new THREE.PlaneGeometry(TAM * 2.5, TAM * 2.5); g.rotateX(-Math.PI / 2); const mapa = piso(); const m = new THREE.Mesh(g, materialDoPiso(U, mapa, brilhos)); m.receiveShadow = true; m.name = 'piso'; cena.add(m); const l = new THREE.Mesh(g, materialLeve(U, mapa, brilhos)); l.name = 'leve'; cena.add(l); }
// agua rasa e transparente: o limpo precisa aparecer
const agua = (() => { const g = new THREE.PlaneGeometry(TAM * 2.5, TAM * 2.5); g.rotateX(-Math.PI / 2); const m = new THREE.MeshStandardMaterial({ color: 0x5fb3ac, transparent: true, opacity: .13, roughness: .06, depthWrite: false }); const t = { value: 0 };
  m.onBeforeCompile = s => { s.uniforms.uT = t; s.uniforms.uRuido = { value: RU }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vC; uniform float uT; uniform sampler2D uRuido;').replace('#include <normal_fragment_maps>', 'vec2 o=(texture2D(uRuido,vC*.13+uT*.012).rg+texture2D(uRuido,vC*.21-uT*.015).gr-1.)*.05; normal=normalize((viewMatrix*vec4(o.x,1.,o.y,0.)).xyz);').replace('#include <opaque_fragment>', 'float fr=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),4.); diffuseColor.a=.10+.42*fr; \n#include <opaque_fragment>'); };
  const a = new THREE.Mesh(g, m); a.position.y = .035; a.t = t; a.name = 'agua'; cena.add(a); return a; })();
// a lama vem antes do piso: o que ela cobre nao e desenhado de novo
{ const mat = materialDaLama(U, uAgua); for (const [nome, n] of [['lama-ultra', 320], ['lama-normal', 180]]) { const g = new THREE.PlaneGeometry(TAM, TAM, n, n); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.name = nome; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = -1; cena.add(m); } }

// Escovao
const maq = new THREE.Group(), corpo = new THREE.Group(); maq.add(corpo); cena.add(maq); let larg = 1.7;
const mt = (c, r = .45) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), cx = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; corpo.add(o); return o; };
const lar = mt(0xe8531c, .35), pre = mt(0x17191d, .6), bor = cx(1, .10, .035, 0, .06, -.02, pre), asa = cx(1, .11, .20, 0, .17, .10, lar), fil = cx(1, .028, .215, 0, .105, .10, mt(0xb9c0c6, .25));
cx(.46, .22, .30, 0, .30, .14, lar); cx(.30, .06, .2, 0, .44, .14, mt(0xf1efe8)); cx(.15, .07, .01, 0, .32, .295, mt(0xe9f3c8)); for (const k of [-1, 1]) cx(.03, .30, .03, k * .2, .52, .24, pre); cx(.43, .035, .035, 0, .67, .24, pre);
const RO = { uCheio: { value: 0 }, uGiro: { value: 0 }, uLarg: { value: larg } };
const rolo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 64, 16), materialDoRolo(RU, RO, false)); rolo.frustumCulled = false; rolo.receiveShadow = true; rolo.position.set(0, .03, -.03); maq.add(rolo);
const roloLeve = materialDoRolo(RU, RO, true), roloBom = rolo.material;
const medida = w => { larg = w; for (const o of [bor, asa, fil]) o.scale.x = w; RO.uLarg.value = w * .97; };

// torroes: reserva fixa, nada criado durante o jogo
const T = 90, tor = (() => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .28 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 + x); p.setXYZ(i, x * k, y * k * .8, z * k); } g.computeVertexNormals(); const m = new THREE.InstancedMesh(g, mt(0x4a2c17, .38), T); m.castShadow = true; m.frustumCulled = false; cena.add(m); return m; })();
const pt = Array.from({ length: T }, () => ({ v: 0 })), M = new THREE.Matrix4, Q = new THREE.Quaternion, E = new THREE.Euler, V = new THREE.Vector3, S = new THREE.Vector3; let vt = 0;
function joga(x, z, vx, vy, vz, r) { Object.assign(pt[vt = (vt + 1) % T], { v: 1, x, y: .08, z, vx, vy, vz, r, a: sorteio() * 6, chao: 0 }); }
const espesso = (x, z) => { const i = Math.floor((x + TAM / 2) / CEL), j = Math.floor((z + TAM / 2) / CEL); return i < 0 || j < 0 || i >= N || j >= N ? 0 : grade[j * N + i]; };

// som
let ac, som = {}; const voz = {};
async function ligaSom() { if (ac) return; ac = new AudioContext; for (const n of ['atrito_1', 'lama_2', 'bloco_1', 'torrao_1', 'torrao_3', 'torrao_5']) try { som[n] = await ac.decodeAudioData(await (await fetch('som/' + n + '.ogg')).arrayBuffer()); } catch { /* sem som */ }
  for (const n of ['atrito_1', 'lama_2']) if (som[n]) { const b = ac.createBufferSource(), g = ac.createGain(); b.buffer = som[n]; b.loop = true; g.gain.value = 0; b.connect(g).connect(ac.destination); b.start(); voz[n] = { b, g }; } }
function toca(n, vol, tom = 1) { if (!ac || !som[n] || !$('som').checked) return; const b = ac.createBufferSource(), g = ac.createGain(); b.buffer = som[n]; b.playbackRate.value = tom; g.gain.value = vol; b.connect(g).connect(ac.destination); b.start(); }

const pos = new THREE.Vector2(-5.4, 4.6), vel = new THREE.Vector2, dir = new THREE.Vector2(0, -1), mira = pos.clone(), tmp = new THREE.Vector2; let cheio = 0, aperta = false, auto = true, tempo = 0, seg = 0, ultimo = -9, sujo = 1;
suja(); medida(larg);
const rota = [[-5.2, 4.4], [-5.2, -3.6], [-3.6, -3.9], [-3.5, 4.2], [-1.9, 4.4], [-1.8, -3.8], [0, -3.8], [0, 4.2], [1.7, 4.2], [1.8, -3.8], [3.6, -3.8], [3.6, 4.2], [5.3, 4.2], [5.3, -3.8]]; let ir = 0;

function passo(dt) {
  tempo += dt; agua.t.value = tempo; let limpa = aperta;
  if (auto) { const [x, z] = rota[ir]; mira.set(x, z); limpa = true; if (pos.distanceTo(mira) < .35 && ir < rota.length - 1) ir++; }
  const antes = pos.clone(), peso = 1 - .38 * cheio * (limpa ? 1 : 0); tmp.copy(mira).sub(pos); const d = tmp.length(), vmax = (auto ? 2.5 : 4.2) * peso; tmp.multiplyScalar(d > 1e-4 ? Math.min(vmax, d * 6) / d : 0); vel.lerp(tmp, 1 - Math.exp(-dt * 9)); pos.addScaledVector(vel, dt);
  const v = vel.length(); if (v > .25) { tmp.copy(vel).divideScalar(v); const dot = dir.dot(tmp); if (dot < -.95) tmp.set(-dir.y, dir.x); const a0 = Math.atan2(dir.y, dir.x); dir.lerp(tmp, 1 - Math.exp(-dt * 8)).normalize(); const gira = Math.abs(Math.atan2(Math.sin(Math.atan2(dir.y, dir.x) - a0), Math.cos(Math.atan2(dir.y, dir.x) - a0))) / dt; if (gira > 1.6) solta(dt * 1.6); }
  const anda = Math.max(0, tmp.copy(pos).sub(antes).dot(dir)); let tirou = 0; const meia = larg / 2, lx = -dir.y, lz = dir.x, forca = $('forca').checked ? 1 : .62;
  if (limpa && anda > 0) {
    const raio = meia + .3, i0 = Math.max(0, (pos.x - raio + 8) / CEL | 0), i1 = Math.min(N - 1, (pos.x + raio + 8) / CEL | 0), j0 = Math.max(0, (pos.y - raio + 8) / CEL | 0), j1 = Math.min(N - 1, (pos.y + raio + 8) / CEL | 0), tocou = new Set;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + .5) * CEL - 8, z = (j + .5) * CEL - 8, qx = x - pos.x, qz = z - pos.y, f = qx * dir.x + qz * dir.y, s = qx * lx + qz * lz; if (f > .06 || f < -anda - .05 || Math.abs(s) > meia) continue; const k = j * N + i, a = grade[k]; if (a <= 0) continue; const n = Math.max(0, a - forca); tirou += a - n; grade[k] = n; resta -= a - n; tocou.add(Math.floor(x + 8) + Math.floor(z + 8) * TAM); }
    for (const b of tocou) if (!blocos[b]) { const bx = b % TAM, bz = b / TAM | 0; let s = 0; for (let j = bz * 10; j < bz * 10 + 10; j++) for (let i = bx * 10; i < bx * 10 + 10; i++) s += grade[j * N + i]; if (s < 4) { blocos[b] = 1; brilhos[vez = (vez + 1) % 6].set(bx - 7.5, bz - 7.5, 0); seg = tempo - ultimo < 1.2 ? Math.min(7, seg + 1) : 0; ultimo = tempo; toca('bloco_1', .32, 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][seg] / 12)); } }
  }
  const rit = tirou / (larg * 10 * Math.max(.02, anda * 10)); cheio = Math.min(1, cheio + tirou * .0032 / larg); if (!limpa) solta(dt * 2.2); else if (rit < .15) cheio = Math.max(0, cheio - dt * .35);
  if (tirou > 0 && sorteio() < dt * (10 + 26 * cheio)) { const l = sorteio() < .5 ? -1 : 1, k = meia * (.75 + .25 * sorteio()); joga(pos.x + lx * l * k + dir.x * .15, pos.y + lz * l * k + dir.y * .15, lx * l * (.5 + sorteio()) + dir.x * v * .5, .7 + sorteio() * 1.1, lz * l * (.5 + sorteio()) + dir.y * v * .5, .012 + sorteio() * .022); }
  const u = passada.uniforms; u.uDt.value = dt; u.uMeia.value = meia; u.uTira.value = forca; u.uCordao.value = Math.min(1, .25 + cheio) * (tirou > 0 ? .11 : 0); u.uAnda.value = limpa ? anda : 0; u.uPos.value.copy(pos); u.uDir.value.copy(dir); u.uAntes.value = A.texture; pinta(passada, B); [A, B] = [B, A]; U.uMasc.value = A.texture;
  for (const b of brilhos) b.z = Math.min(1, b.z + dt / .55);
  for (let i = 0; i < T; i++) { const p = pt[i]; if (p.v > 0) { if (!p.chao) { p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a += dt * 7; const c = espesso(p.x, p.z) > .4 ? .09 : .012; if (p.y < c && p.vy < 0) { p.chao = 1; p.y = c; } } else p.v = Math.max(0, p.v - dt / .7); } const e = p.v > 0 ? p.r : 0, ch = p.chao; M.compose(V.set(p.x || 0, p.y || 0, p.z || 0), Q.setFromEuler(E.set(ch ? 0 : p.a || 0, p.a || 0, 0)), S.set(e * (ch ? 1.7 : 1) * Math.min(1, p.v * 2), e * (ch ? .35 : 1) * p.v, e * (ch ? 1.7 : 1) * Math.min(1, p.v * 2))); tor.setMatrixAt(i, M); } tor.instanceMatrix.needsUpdate = true;
  RO.uGiro.value += anda * 3.2; RO.uCheio.value += (cheio - RO.uCheio.value) * (1 - Math.exp(-dt * 10)); rolo.visible = RO.uCheio.value > .015;
  maq.position.set(pos.x, 0, pos.y); maq.rotation.y = Math.atan2(-dir.x, -dir.y); const tr = limpa ? Math.min(1, rit) * Math.min(1, v) : 0; corpo.position.set(0, .012 + Math.sin(tempo * 61) * .004 * tr, 0); corpo.rotation.set(-.05 * tr - .03 * cheio, 0, Math.sin(tempo * 47) * .006 * tr);
  if (voz.atrito_1) { const l = $('som').checked && limpa && v > .2 ? 1 : 0, q = .12; voz.atrito_1.g.gain.setTargetAtTime(l * .20, ac.currentTime, q); voz.atrito_1.b.playbackRate.setTargetAtTime(.85 + v * .09, ac.currentTime, q); if (voz.lama_2) voz.lama_2.g.gain.setTargetAtTime(l * .42 * Math.min(1, rit), ac.currentTime, q); }
  if ((tempo * 5 | 0) !== ((tempo - dt) * 5 | 0)) { sujo = Math.max(0, resta) / totalInicial; $('pct').textContent = Math.round((1 - sujo) * 100) + '%'; $('barra').style.width = (1 - sujo) * 100 + '%'; }
}
function solta(k) { if (cheio < .04) return; const n = Math.min(3, Math.ceil(k * 14 * cheio)), lx = -dir.y, lz = dir.x; for (let i = 0; i < n; i++) { const s = (sorteio() * 2 - 1), a = larg / 2 * s; joga(pos.x + lx * a + dir.x * .2, pos.y + lz * a + dir.y * .2, dir.x * (.7 + sorteio()) + lx * s * .8, .5 + sorteio() * .9, dir.y * (.7 + sorteio()) + lz * s * .8, .025 + .05 * sorteio() * (.4 + cheio)); } if (cheio > .25 && sorteio() < k * 6) toca(['torrao_1', 'torrao_3', 'torrao_5'][sorteio() * 3 | 0], .4, .8 + sorteio() * .3); cheio = Math.max(0, cheio - k); }

// niveis: comeca no Normal e so desce, ate rodar liso
const NIVEIS = [['Ultra', 1], ['Normal', 1], ['Normal', .75], ['Leve', .8], ['Leve', .6], ['Leve', .45], ['Leve', .33]]; let nivel = semPlaca ? 4 : 1, escala = 1, fixo = false;
function usa(i) { nivel = i; const [nome, e] = NIVEIS[i], leve = nome === 'Leve'; escala = e; const o = n => cena.getObjectByName(n); o('lama-ultra').visible = nome === 'Ultra'; o('lama-normal').visible = nome === 'Normal'; o('piso').visible = !leve; o('leve').visible = leve; o('agua').visible = !leve && $('agua').checked; sol.castShadow = !leve; R.toneMapping = leve ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; rolo.material = leve ? roloLeve : roloBom; rolo.receiveShadow = !leve; ajusta(); $('nivel').value = nome; }
function ajusta() { const w = tela.clientWidth, h = tela.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, 1.5) * escala); R.setSize(w, h, false); cam.aspect = w / h; const alto = w < h; cam.fov = alto ? 72 : 52; cam.position.set(0, alto ? 7.6 : 4.3, alto ? 9.4 : 8.6); cam.lookAt(0, 0, alto ? .4 : .35); cam.updateProjectionMatrix(); }
$('nivel').onchange = e => { fixo = true; usa(NIVEIS.findIndex(n => n[0] === e.target.value)); }; if (semPlaca) $('aviso').hidden = false; $('placa').textContent = placa; usa(nivel); new ResizeObserver(ajusta).observe(tela);
const raio = new THREE.Raycaster, plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2;
function aponta(e) { const b = tela.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); raio.setFromCamera(ndc, cam); if (raio.ray.intersectPlane(plano, V)) mira.set(Math.max(-7.4, Math.min(7.4, V.x)), Math.max(-7.4, Math.min(7.4, V.z))); }
tela.addEventListener('pointerdown', e => { auto = false; aperta = true; tela.setPointerCapture(e.pointerId); ligaSom(); aponta(e); $('dica').hidden = true; });
tela.addEventListener('pointermove', e => { if (!auto) aponta(e); }); for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => aperta = false);
$('sujar').onclick = () => suja(); $('grossa').oninput = e => U.uEsp.value = +e.target.value / 7.5; $('largura').oninput = e => medida(+e.target.value / 100); $('agua').onchange = e => { agua.visible = e.target.checked && NIVEIS[nivel][0] !== 'Leve'; uAgua.value = e.target.checked ? .035 : .008; };
const quadro = () => R.render(cena, cam); let t0 = 0; $('carrega')?.remove();
if (teste) window.demo = { cena, usa, nivel: () => nivel, cena, passo, quadro, cam, pos, R, estado: () => ({ cheio, sujo, ir }), auto: v => auto = v, foca: (a, b, c, x, y, z, f) => { cam.position.set(a, b, c); cam.lookAt(x, y, z); cam.fov = f; cam.updateProjectionMatrix(); } };
else {
  let soma = 0, n = 0, espera = 12; document.addEventListener('visibilitychange', () => { espera = 12; soma = n = 0; });
  R.setAnimationLoop(t => { const real = (t - t0) / 1000 || .016; t0 = t; passo(Math.min(.1, real)); quadro();
    if (espera > 0) { espera--; return; } soma += real; n++;
    if (n >= 24 || soma > 1) { const media = soma / n; soma = n = 0; $('fps').textContent = Math.round(1 / media) + ' quadros/s'; if (!fixo && media > 1 / 40 && nivel < NIVEIS.length - 1) { usa(Math.min(NIVEIS.length - 1, nivel + (media > 1 / 18 ? 2 : 1))); espera = 8; } } });
}
