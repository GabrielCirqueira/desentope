// Movimento em primeira pessoa. Só números e conta: não conhece a cena.
export const MOVE = {
  walk: 4.2, run: 6.8, crouch: 2.2, waterFactor: .92,
  groundAccel: 14, stopAccel: 18, airAccel: 3.5,
  gravity: 17, jump: 5.7, coyote: .12, buffer: .13, step: .75,
  eye: 1.62, eyeCrouch: 1.0, radius: .3,
  slideBoost: 8.6, slideSeconds: .65,
  fov: 74, fovRun: 82, bobWalk: .028, bobRun: .05, roll: .011, land: .1,
};
const M = MOVE, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);

export function createPlayer(x, z, yaw, groundAt, solids, inside) {
  const p = { x, y: groundAt(x, z), z, vx: 0, vy: 0, vz: 0, yaw, pitch: -.04, onGround: true, air: 0, want: 9, crouch: false, slide: 0, running: false, eye: M.eye, lift: 0, bob: 0, amp: 0, dip: 0, dipV: 0, roll: 0, fov: M.fov, speed: 0, events: [] };
  const blocked = (nx, nz) => {
    if (!inside(nx, nz) || groundAt(nx, nz) - p.y > M.step) return true;
    for (const s of solids) {
      if (p.y > s.top - .12 || p.y + 1 < s.y) continue; const dx = nx - s.x, dz = nz - s.z;
      if (s.radius) { if (dx * dx + dz * dz < (s.radius + M.radius) ** 2) return true; continue; }
      const c = Math.cos(s.r), n = Math.sin(s.r), lx = dx * c - dz * n, lz = dx * n + dz * c; if (lx > s.x0 - M.radius && lx < s.x1 + M.radius && lz > s.z0 - M.radius && lz < s.z1 + M.radius) return true;
    } return false;
  };
  const floor = (nx, nz) => { let g = groundAt(nx, nz); for (const s of solids) { if (s.radius || s.top > p.y + .3) continue; const dx = nx - s.x, dz = nz - s.z, c = Math.cos(s.r), n = Math.sin(s.r), lx = dx * c - dz * n, lz = dx * n + dz * c; if (lx > s.x0 && lx < s.x1 && lz > s.z0 && lz < s.z1) g = Math.max(g, s.top); } return g; };
  p.step = (dt, k, wading) => {
    const L = Math.hypot(k.x, k.z) || 1, ix = k.x / L, iz = k.z / L, moving = k.x || k.z, s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    p.running = !!(k.run && moving && k.z < 0 && !p.crouch); if (k.crouch && !p.crouch && p.onGround && p.speed > 5.5) { p.slide = M.slideSeconds; const f = M.slideBoost / p.speed; p.vx *= f; p.vz *= f; p.events.push('slide'); }
    p.crouch = !!k.crouch; p.slide = p.crouch ? Math.max(0, p.slide - dt) : 0;
    const top = (p.running ? M.run : p.crouch ? M.crouch : M.walk) * (wading ? M.waterFactor : 1), tx = moving ? (ix * c + iz * s) * top : 0, tz = moving ? (-ix * s + iz * c) * top : 0;
    const a = !p.onGround ? M.airAccel : p.slide > 0 ? 1.2 : moving ? M.groundAccel : M.stopAccel; p.vx = damp(p.vx, tx, a, dt); p.vz = damp(p.vz, tz, a, dt);
    p.want = k.jump ? 0 : p.want + dt; p.air = p.onGround ? 0 : p.air + dt;
    if (p.want < M.buffer && p.air < M.coyote && p.vy <= .01) { p.vy = M.jump; p.onGround = false; p.air = 1; p.want = 9; p.events.push('jump'); }
    const nx = p.x + p.vx * dt; if (!blocked(nx, p.z)) p.x = nx; else p.vx = 0; const nz = p.z + p.vz * dt; if (!blocked(p.x, nz)) p.z = nz; else p.vz = 0;
    const g = floor(p.x, p.z);
    if (p.onGround) { const d = g - p.y; if (d > 0 || d > -.24) { p.lift -= d; p.y = g; if (d > .3) p.events.push('climb'); } else p.onGround = false; }
    if (!p.onGround) { p.vy -= M.gravity * dt * (p.vy < 0 ? 1.25 : 1); p.y += p.vy * dt; if (p.y <= g && p.vy <= 0) { p.dipV -= Math.min(2.4, -p.vy * .28); p.y = g; p.vy = 0; p.onGround = true; p.events.push('land'); } }
    p.speed = Math.hypot(p.vx, p.vz); p.lift = damp(p.lift, 0, 11, dt); p.eye = damp(p.eye, p.crouch ? M.eyeCrouch : M.eye, 12, dt);
    const m = p.onGround && p.slide <= 0 ? Math.min(1, p.speed / M.run) : 0, old = Math.floor(p.bob / Math.PI); p.bob += p.speed * dt * (p.running ? 1.35 : 1.75) * (m > 0 ? 1 : 0); if (Math.floor(p.bob / Math.PI) !== old) p.events.push('foot'); p.amp = damp(p.amp, m, 9, dt);
    p.dipV += (-p.dip * 190 - p.dipV * 17) * dt; p.dip += p.dipV * dt; p.roll = damp(p.roll, -(k.x || 0) * M.roll * (p.running ? 1.4 : 1), 8, dt); p.fov = damp(p.fov, p.running && p.speed > 4.6 ? M.fovRun : M.fov, 7, dt);
  };
  p.camera = (cam, shake = 1) => { const A = (p.running ? M.bobRun : M.bobWalk) * p.amp * shake; cam.position.set(p.x + Math.cos(p.yaw) * Math.cos(p.bob) * A * .6, p.y + p.eye + p.lift + p.dip * .5 * shake - Math.abs(Math.cos(p.bob)) * A, p.z - Math.sin(p.yaw) * Math.cos(p.bob) * A * .6); cam.rotation.set(p.pitch + p.dip * .06 * shake, p.yaw, p.roll * shake + Math.cos(p.bob) * A * .05, 'YXZ'); const f = M.fov + (p.fov - M.fov) * shake; if (Math.abs(cam.fov - f) > .02) { cam.fov = f; cam.updateProjectionMatrix(); } };
  return p;
}
