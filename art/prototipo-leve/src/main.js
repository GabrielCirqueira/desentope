import * as THREE from 'three';
import { LOOK, time, createSky, createSurface, createWater, addLights, createPost } from './look.js';
import { decode, buildPlaza, buildSkyline, matrixOf, solid } from './world.js';
import { createPlayer, MOVE } from './player.js';
import { createFast, FAST } from './fast.js';

const $ = (i) => document.getElementById(i), CENTER = new THREE.Vector3(0, .45, -4), HALF = 18, params = new URLSearchParams(location.search);
const low = (x, z) => Math.abs(x) < HALF && Math.abs(z + 4) < HALF, groundAt = (x, z) => low(x, z) ? 0 : .6, inside = (x, z) => x > -25.4 && x < 25.4 && z > -29.4 && z < 21.4;
const EXTRA = [['props/palm', -21, .6, 16.5, 0, 1], ['props/palm', 21, .6, 16.5, 1, 1.1], ['props/palm', -21, .6, -25, 2, 1.05], ['props/palm', 21, .6, -25, 3, .95], ['props/flower-bed', -21, .6, 9, 1.57, 1], ['props/flower-bed', 21, .6, 9, 1.57, 1], ['props/flower-bed', 21, .6, -12, 1.57, 1], ['props/flower-bed', -21, .6, -12, 1.57, 1], ['props/bike-rack', 13, .6, -24.5, 0, 1], ['props/lamp-globe', -19.6, .6, 4, 0, 1], ['props/lamp-globe', 19.6, .6, 4, 0, 1], ['props/lamp-globe', -8, .6, -23.6, 0, 1], ['props/lamp-globe', 8, .6, -23.6, 0, 1]];
const PILES = { south: ['piles/leaves-medium', 'piles/leaves-small', 'piles/leaves-large'], 'south-west': ['piles/bags'], 'south-east': ['piles/bottles', 'piles/bags'], west: ['piles/mud'], east: ['piles/wood'], 'north-east': ['piles/tires'], 'north-west': ['piles/metal'], north: ['piles/rubble'] };

async function boot() {
  const [pack, light] = await Promise.all(['praca.json', 'leve.json'].map(async (f) => (await fetch(f)).json())), geo = decode(pack); $('load').textContent = 'Montando a praça…'; await new Promise((r) => setTimeout(r, 30));
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: params.has('shot') }); $('v').append(renderer.domElement); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = LOOK.exposure; renderer.info.autoReset = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(MOVE.fov, 1, .06, 260), lights = addLights(scene, renderer, new THREE.Vector3(0, 0, -4)), sky = createSky(), skyline = buildSkyline(); scene.add(sky, skyline, camera);
  const { root, solids } = buildPlaza(pack, geo, EXTRA); scene.add(root); const water = createWater(HALF * 2, CENTER, renderer); scene.add(water);
  // ----- lixo: o do mapa de exemplo e montes por área -----
  let seed = 11; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647, trash = [], centers = { south: [0, 8], 'south-west': [-12, 8], 'south-east': [12, 8], west: [-12, -4], east: [12, -4], 'north-east': [12, -16], 'north-west': [-12, -16], north: [0, -16] };
  for (const [m, x, y, z, r] of pack.trash) if (/^(trash|big|dirt)/.test(m)) trash.push({ m, x, y: /^dirt/.test(m) ? y : 0, z, r });
  for (const [a, [cx, cz]] of Object.entries(centers)) for (let i = 0; i < 6; i++) { const t = i / 6 * 6.28 + R() * .5, d = 2.9 + R() * 2.2; trash.push({ m: PILES[a][i % PILES[a].length], x: cx + Math.cos(t) * d, y: 0, z: cz + Math.sin(t) * d, r: R() * 6.28 }); }
  [['big/sofa', -5, -15, .4], ['big/fridge', 8.5, -9, 2.2], ['big/wardrobe', 6, 4.5, .3], ['big/washing-machine', -8, 2, 1], ['big/mattress', 14.5, 3, .8], ['big/old-tv', -3.5, 5.2, 2.6]].forEach(([m, x, z, r]) => trash.push({ m, x, y: 0, z, r }));
  const LIGHT = /leaf|cup|bottle|jug|carton|snack|newspaper|box|peel|apple|bag|can/, byModel = new Map(), surf = createSurface(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  for (const t of trash) { t.loose = t.m.startsWith('trash/') && !/tire/.test(t.m); t.floats = t.loose && LIGHT.test(t.m); t.ph = R() * 6.28; if (!byModel.has(t.m)) byModel.set(t.m, []); byModel.get(t.m).push(t); if (/^(big|piles)/.test(t.m)) { const s = solid(geo[t.m], t.x, t.z, t.r, 0, 0); if (/^piles/.test(t.m)) { s.x0 *= .6; s.x1 *= .6; s.z0 *= .6; s.z1 *= .6; s.top *= .7; } solids.push(s); } }
  const inst = []; for (const [m, l] of byModel) { const o = new THREE.InstancedMesh(geo[m], surf, l.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; l.forEach((t, i) => { t.o = o; t.i = i; put(t, 0); }); inst.push(o); scene.add(o); }
  function compose(t, now) { const f = t.floats ? .45 - .04 + Math.sin(now * 1.4 + t.ph) * .018 : t.y, w = t.floats ? .07 : 0; E.set(Math.sin(now * 1.1 + t.ph) * w, t.r + (t.floats ? Math.sin(now * .2 + t.ph) * .2 : 0), Math.cos(now * .9 + t.ph) * w); return T.compose(V.set(t.x, f, t.z), Q.setFromEuler(E), ONE); }
  function put(t, now) { const f = t.floats ? .45 - .04 + Math.sin(now * 1.4 + t.ph) * .018 : t.y, w = t.floats ? .07 : 0; E.set(Math.sin(now * 1.1 + t.ph) * w, t.r + (t.floats ? Math.sin(now * .2 + t.ph) * .2 : 0), Math.cos(now * .9 + t.ph) * w); T.compose(V.set(t.x, f, t.z), Q.setFromEuler(E), ONE); t.o.setMatrixAt(t.i, t.gone ? T.makeScale(0, 0, 0) : T); t.o.instanceMatrix.needsUpdate = true; }
  // ----- mão -----
  const hand = new THREE.Group(), hm = new THREE.Mesh(geo['tools/hand'], createSurface({ detail: false })); hand.add(hm); camera.add(hand);
  // ----- versão leve -----
  const fast = createFast(renderer, light), fHand = fast.single('tools/hand'); fast.addTrash(trash); hand.userData.f = fHand; let mode = params.get('m') || 'leve';
  function writeFast() { for (const t of trash) if (!t.gone) { compose(t, time.value).toArray(t.mat); } } writeFast(); fast.bakeShadow();
  function setMode(m) { mode = m; if (m === 'leve') { hm.removeFromParent(); hand.add(fHand); fast.scene.add(camera); } else { fHand.removeFromParent(); hand.add(hm); scene.add(camera); trash.forEach((t) => put(t, time.value)); renderer.shadowMap.needsUpdate = true; } $('modo').textContent = m === 'leve' ? 'Versão leve' : 'Alto de ontem (pesado)'; resize(); }
  const quality = { high: true }; let post, scale = 1, busy = false;
  function resize() { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(mode === 'leve' ? Math.min(devicePixelRatio, 1.25) * scale : Math.min(devicePixelRatio, 1.5)); renderer.setSize(w, h); post = null; if (mode !== 'leve') { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); post = createPost(renderer, scene, camera, s.x, s.y, { ao: quality.high, bloom: quality.high, samples: quality.high ? 4 : 2 }); } }
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; addEventListener('resize', resize);
  // ----- entrada -----
  const p = createPlayer(-3.2, 17.2, .12, groundAt, solids, inside), keys = {}, k = { x: 0, z: 0 }; let shake = 1, locked = false, drag = false, jump = false, collected = 0, swing = 0, sx = 0, sy = 0; const press = (c) => keys[c] ? 1 : 0;
  addEventListener('keydown', (e) => { if (e.repeat) return; keys[e.code] = true; if (e.code === 'Space') { jump = true; e.preventDefault(); } if (e.code === 'KeyB' && !busy) setMode(mode === 'leve' ? 'pesado' : 'leve'); if (e.code === 'KeyM' && !busy) measure(); if (e.code === 'KeyV') shake = shake ? 0 : 1; if (e.code === 'KeyH') document.body.classList.toggle('limpo'); }); addEventListener('keyup', (e) => keys[e.code] = false); addEventListener('blur', () => { for (const c in keys) keys[c] = false; });
  const look = (dx, dy) => { p.yaw -= dx * .0021; p.pitch = Math.max(-1.45, Math.min(1.45, p.pitch - dy * .0021)); sx += dx; sy += dy; }, el = renderer.domElement;
  $('go').onclick = () => { $('intro').hidden = true; sound.start(); el.requestPointerLock?.()?.catch?.(() => { }); }; el.addEventListener('mousedown', (e) => { if (e.button) return; if (!locked) { drag = true; el.requestPointerLock?.()?.catch?.(() => { }); } keys.use = true; }); addEventListener('mouseup', () => { drag = false; keys.use = false; }); document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === el; }); addEventListener('mousemove', (e) => { if (locked || drag) look(e.movementX, e.movementY); });
  // ----- som -----
  const sound = await makeSound(); let useWait = 0; const fly = [];
  const aim = () => { let best = null, s = 1e9; const d = camera.getWorldDirection(new THREE.Vector3()), v = new THREE.Vector3(); for (const t of trash) { if (!t.loose || t.gone) continue; v.set(t.x, t.floats ? .45 : .05, t.z).sub(camera.position); const l = v.length(); if (l > 3.4) continue; const a = v.angleTo(d); if (a < .24 && a * 2 + l * .1 < s) { s = a * 2 + l * .1; best = t; } } return best; };
  function use(dt) { useWait -= dt; const t = aim(); $('mira').className = t ? 'on' : ''; $('rot').textContent = t ? 'Catar' : ''; if (keys.use && useWait <= 0) { useWait = .2; swing = 1; if (t) { t.gone = true; put(t, 0); const m = mode === 'leve' ? fast.single(t.m) : new THREE.Mesh(geo[t.m], surf); m.position.set(t.x, .45, t.z); (mode === 'leve' ? fast.scene : scene).add(m); fly.push({ m, t: 0, a: m.position.clone() }); sound.play(/can|tin/.test(t.m) ? 'lata' : /bottle|jug|bag|snack/.test(t.m) ? 'plastico' : 'papel', .9); } } }
  function draw(dt) {
    renderer.info.reset(); camera.updateMatrixWorld();
    if (mode === 'leve') { for (const t of trash) if (t.floats && !t.gone) compose(t, time.value).toArray(t.mat); renderer.toneMapping = THREE.NoToneMapping; fast.render(camera); }
    else { for (const t of trash) if (t.floats && !t.gone) put(t, time.value); renderer.toneMapping = THREE.ACESFilmicToneMapping; hand.visible = false; water.reflect(scene, camera); hand.visible = true; post.render(dt); }
  }
  // Mede quanto a placa aguenta: espera cada quadro terminar de verdade, sem o limite de 60 do monitor
  async function measure() {
    busy = true; const old = mode, res = {}, px = new Uint8Array(4), g = renderer.getContext(), keep = [p.x, p.y, p.z, p.yaw, p.pitch]; document.body.classList.add('limpo'); $('res').hidden = false;
    for (const m of ['leve', 'pesado']) {
      $('rt').textContent = 'Medindo a versão ' + (m === 'leve' ? 'leve…' : 'de ontem…'); scale = 1; setMode(m); const ms = [];
      for (let i = 0; i < 44; i++) { const a = i / 40 * 6.283; camera.position.set(Math.sin(a) * 11, 1.62, -4 + Math.cos(a) * 11); camera.rotation.set(-.05, a + 2.4, 0, 'YXZ'); time.value += .016; const t = performance.now(); draw(.016); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i > 3) ms.push(performance.now() - t); if (i % 2) await new Promise((r) => setTimeout(r)); }
      ms.sort((x, y) => x - y); res[m] = { med: ms[20], bad: ms[37], tri: renderer.info.render.triangles, calls: renderer.info.render.calls };
    }
    [p.x, p.y, p.z, p.yaw, p.pitch] = keep; setMode(old); busy = false; document.body.classList.remove('limpo'); const f = (v) => v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v), l = (n, r) => `${n}: ${f(r.med)} ms por quadro, até ${Math.round(1000 / r.med)} quadros por segundo (piores: ${Math.round(1000 / r.bad)})`, sz = renderer.getDrawingBufferSize(new THREE.Vector2());
    $('rt').textContent = ['Placa: ' + $('fps').dataset.gpu, `Imagem: ${sz.x} x ${sz.y}`, l('Leve', res.leve), l('Ontem', res.pesado), `A leve é ${f(res.pesado.med / res.leve.med)} vezes mais rápida`].join('\n'); window.RES = res; return res;
  }
  $('med').onclick = () => { document.exitPointerLock?.(); if (!busy) measure(); }; $('rc').onclick = () => navigator.clipboard.writeText($('rt').textContent).then(() => { $('rc').textContent = 'Copiado'; }, () => { $('rc').textContent = 'Selecione e copie'; }); $('rf').onclick = () => { $('res').hidden = true; };
  const S = { d: 0, w: 0 }; let last = performance.now(), acc = 0, frames = 0, stamp = last, slow = 0;
  function frame(now) {
    if (busy) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; time.value += dt; k.x = press('KeyD') + press('ArrowRight') - press('KeyA') - press('ArrowLeft'); k.z = press('KeyS') + press('ArrowDown') - press('KeyW') - press('ArrowUp'); k.run = keys.ShiftLeft || keys.ShiftRight; k.crouch = keys.ControlLeft || keys.KeyC; acc += dt;
    while (acc > 1 / 120) { k.jump = jump; jump = false; p.step(1 / 120, k, low(p.x, p.z) && p.y < .45); acc -= 1 / 120; }
    const wet = low(p.x, p.z) && p.y < .5; for (const e of p.events) { if (e === 'foot' || e === 'land') sound.step(wet, e === 'land' ? 1.3 : p.running ? 1 : .7); if (e === 'climb') sound.step(false, 1.1); } p.events.length = 0; p.camera(camera, shake); use(dt);
    // mão: atrasa em relação ao olhar, balança com o passo e recolhe na corrida
    sx *= Math.exp(-9 * dt); sy *= Math.exp(-9 * dt); swing = Math.max(0, swing - dt * 4.5); S.d += (Math.min(1, p.amp) - S.d) * Math.min(1, 9 * dt); S.w += ((p.running ? 1 : 0) - S.w) * Math.min(1, 7 * dt); const b = p.bob, A = S.d * shake, kick = Math.sin(swing * Math.PI);
    hand.position.set(.3 - sx * .00016 + Math.cos(b) * .014 * A * (1 + S.w), -.3 + sy * .00014 - Math.abs(Math.sin(b)) * .018 * A * (1 + S.w) - S.w * .06 + p.dip * .12, -.52 - kick * .16); hand.rotation.set(.1 - S.w * .35 - kick * .3, .16 + sx * .0006 + S.w * .3, Math.cos(b) * .05 * A);
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt * 3.2; const q = Math.min(1, f.t); V.set(.12, -.42, -.35).applyMatrix4(camera.matrixWorld); f.m.position.lerpVectors(f.a, V, q * q * (3 - 2 * q)); f.m.position.y += Math.sin(q * Math.PI) * .45; f.m.rotation.y += dt * 9; f.m.scale.setScalar(1 - q * .75); if (q >= 1) { f.m.removeFromParent(); fly.splice(i, 1); collected++; $('n').textContent = (10000 - collected).toLocaleString('pt-BR'); $('n').animate?.([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 160); sound.play('mochila', .7); } }
    if (busy) return;
    draw(dt); sound.mix(p.speed);
    frames++; if (now - stamp > 500) { const f = frames * 1000 / (now - stamp); $('fps').textContent = `${Math.round(f)} fps · ${renderer.info.render.calls} desenhos · ${(renderer.info.render.triangles / 1000) | 0} mil triângulos · ${$('fps').dataset.gpu}`; frames = 0; stamp = now; if (mode === 'leve' && !document.hidden && !busy) { slow = f < 52 ? slow + 1 : f > 58 ? Math.min(0, slow) - .25 : 0; if (slow >= 3 && scale > .65) { scale = Math.max(.65, scale - .1); slow = 0; resize(); } else if (slow <= -5 && scale < 1) { scale = Math.min(1, scale + .1); slow = 0; resize(); } } }
  }
  const gl = renderer.getContext(), di = gl.getExtension('WEBGL_debug_renderer_info'); $('fps').dataset.gpu = (di ? gl.getParameter(di.UNMASKED_RENDERER_WEBGL) : '').replace(/ANGLE \(|\)$/g, '').slice(0, 44); hm.position.set(0, 0, 0); hm.rotation.set(0, 0, 0); hm.scale.setScalar(.62);
  fHand.scale.setScalar(.62); setMode(mode); $('load').hidden = true; $('go').hidden = false; window.P = { p, camera, renderer, setMode, measure, frame, fast, hand, scene, keys }; if (!params.has('shot')) renderer.setAnimationLoop(frame);
}
async function makeSound() {
  let ac, B = {}, J = {}, amb = [], out; try { J = await (await fetch('sons.json')).json(); } catch { } const last = {};
  const pick = (n) => { const l = Object.keys(J).filter((x) => x.startsWith(n + '_')); let c; do c = l[Math.random() * l.length | 0]; while (l.length > 1 && c === last[n]); last[n] = c; return c; };
  const play = (n, v = 1, r = .95 + Math.random() * .1) => { const c = B[pick(n)]; if (!ac || !c) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = c; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(out); s.start(); };
  return { play, step: (wet, v) => play(wet ? 'agua' : 'calcada', v), mix() { }, async start() { if (ac) return; ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = 2; out.connect(ac.destination); for (const [n, b] of Object.entries(J)) B[n] = await ac.decodeAudioData(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer); for (const [n, v] of [['vento', .8], ['cidade', .7], ['passaros', .6], ['parada', .7]]) { const c = B[n + '_loop']; if (!c) continue; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = c; s.loop = true; s.loopStart = .1; s.loopEnd = c.duration - .1; g.gain.value = v; s.connect(g).connect(out); s.start(); amb.push(s); } } };
}
boot().catch((e) => { $('load').textContent = 'Não abriu: ' + (e.message || e); console.error(e); });
