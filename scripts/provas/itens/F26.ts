import type { Palco } from '../../comum/palco.ts';

const ir = (x: number, z: number, yaw: number, pitch = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.player, { x: ${x}, z: ${z}, yaw: ${yaw}, pitch: ${pitch} }); Object.assign(s.previousPlayer, s.player); })()`;

export default async function prova(p: Palco): Promise<void> {
  // 1 a 4. As 4 alturas da carga no carrinho (25%, 50%, 75% e 100%).
  await p.montar({ regiao: 'market', limpo: 100, areas: 6 });
  await p.segundos(4.5);
  for (const [nivel, frac] of [
    [1, 0.25],
    [2, 0.5],
    [3, 0.75],
    [4, 1],
  ] as const) {
    await p.rodar(`(() => {
      const s = window.__palco.estado;
      const cap = 4 * 28;
      s.cart.held = false;
      s.cart.x = -19.5;
      s.cart.z = 2.0;
      s.cart.yaw = 0.65;
      s.cart.load.fill(0);
      s.cart.load[0] = Math.round(cap * ${frac});
    })()`);
    await p.rodar(ir(-19.5, 4.35, 0, -0.34));
    await p.segundos(0.35);
    await p.foto(`${nivel}-altura-${nivel}`);
  }

  // 5. Virando a caçamba do carrinho na caçamba de venda em até 3 s, com Carga cheia +25%.
  await p.montar({ regiao: 'market', limpo: 100, areas: 6 });
  await p.segundos(4.5);
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.money = 0;
    s.backpack.fill(0);
    s.cart.load.fill(0);
    s.cart.load[0] = 4 * 28;
    s.cart.held = false;
    s.cart.x = -22.25;
    s.cart.z = 2.65;
    s.cart.yaw = 1.25;
    Object.assign(s.player, { x: -21.1, z: 5.55, y: 0.6, yaw: 0.34, pitch: -0.22 });
    Object.assign(s.previousPlayer, s.player);
  })()`);
  await p.segundos(0.3);
  await p.segurar('KeyE');
  await p.segundos(0.75);
  await p.foto('5-virando-na-cacamba');
  await p.segundos(2.05);
  await p.soltar('KeyE');
  const venda = await p.estado('({ dinheiro: s.money, sobrouNoCarrinho: s.cart.load[0] })');
  console.log('venda com carrinho cheio (112 peças × $3 × 1,25 = $420):', venda);

  // 6. Segurar E por 1 s, sem alvo e a mais de 20 m do carrinho, com o anel enchendo.
  await p.montar({ regiao: 'market', limpo: 100, areas: 6 });
  await p.segundos(4.5);
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.cart.held = false;
    s.cart.x = -18;
    s.cart.z = -16;
    Object.assign(s.player, { x: 14, z: 8, y: 0, yaw: 0.7, pitch: -0.05 });
    Object.assign(s.previousPlayer, s.player);
  })()`);
  await p.segundos(0.25);
  await p.segurar('KeyE');
  await p.segundos(0.6);
  await p.foto('6-anel-de-chamar');
  await p.segundos(0.55);
  await p.soltar('KeyE');
  const distDepois = await p.estado('Math.hypot(s.cart.x - s.player.x, s.cart.z - s.player.z)');
  console.log('distância do carrinho após chamar de >20 m:', Number(distDepois).toFixed(2), 'm');

  // Conferências de regra: atraso de 0,15 s, rampa +15%, escada barrada.
  const fisica = await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.cart.held = true;
    s.player.yaw = 0;
    s.cart.yaw = 0;
    s.player.yaw = 1;
    window.__palco.passo(9);
    const yawApos015 = +s.cart.yaw.toFixed(3);

    Object.assign(s.player, { x: 0, z: 12.6, y: 0, yaw: Math.PI, pitch: 0 });
    s.motion.vx = 0; s.motion.vz = 0;
    window.__palco.segurar('KeyW');
    window.__palco.passo(90);
    window.__palco.soltar('KeyW');
    const alturaNaEscada = +s.player.y.toFixed(2);

    Object.assign(s.player, { x: -10, z: 0, y: 0, yaw: -Math.PI / 2, pitch: 0 });
    s.motion.vx = 0; s.motion.vz = 0;
    window.__palco.segurar('KeyW');
    window.__palco.passo(45);
    const velPlano = Math.hypot(s.motion.vx, s.motion.vz);
    Object.assign(s.player, { x: -21.8, z: -4, y: 0.56, yaw: -Math.PI / 2, pitch: 0 });
    s.motion.vx = velPlano; s.motion.vz = 0;
    window.__palco.passo(18);
    const velRampa = Math.hypot(s.motion.vx, s.motion.vz);
    window.__palco.soltar('KeyW');
    const ganhoRampa = +((velRampa / velPlano - 1) * 100).toFixed(1);
    return { yawApos015, alturaNaEscada, ganhoRampa };
  })()`);

  console.log('conferência física F26:', JSON.stringify(fisica));
  await rodar200Voltas(p);
}

const CIRCUITOS: Array<['market' | 'plaza' | 'park', number[][], number]> = [
  [
    'market',
    [
      [-22.6, -4, 0.6],
      [-17.5, -4, 0],
      [-10, -12, 0],
      [10, -12, 0],
      [10, 5, 0],
      [-17.5, 5, 0],
      [-17.5, -4, 0],
      [-22.6, -4, 0.6],
      [-22.8, 0.5, 0.6],
    ],
    70,
  ],
  [
    'plaza',
    [
      [12.6, 14.8, 0.6],
      [12.4, 9.5, 0],
      [9, 3, 0],
      [-9, 3, 0],
      [-9, -9, 0],
      [8.2, -9, 0],
      [8.2, -17.5, 0],
      [8.2, -22.8, 0.6],
    ],
    65,
  ],
  [
    'park',
    [
      [-22.5, 0.9, 0.6],
      [-17.5, 0.6, 0],
      [-10, -9, 0],
      [10, -9, 0],
      [10, 9, 0],
      [-17.5, 9, 0],
      [-17.5, 0.6, 0],
      [-22.5, 0.9, 0.6],
      [-22.6, -4.5, 0.6],
    ],
    65,
  ],
];

async function rodar200Voltas(p: Palco): Promise<void> {
  const voltas = [];
  for (const [regiao, pontos, quantas] of CIRCUITOS) {
    await p.montar(
      { regiao, limpo: 100, areas: regiao === 'plaza' ? 8 : regiao === 'park' ? 3 : 6 },
      "(st) => { st.finale = { stage: 'done', seconds: 0 }; st.regionsOpen = ['market', 'park']; st.regionProgress.market = 6; }",
    );
    const res = await p.rodar(`(() => {
      const st = window.__palco.estado;
      const pts = ${JSON.stringify(pontos)};
      st.cart.held = true;
      const [ix, iz, iy] = pts[0];
      Object.assign(st.player, { x: ix, z: iz, y: iy, yaw: 0, pitch: 0 });
      st.motion.vx = 0; st.motion.vz = 0; st.motion.vy = 0; st.motion.grounded = true;
      st.cart.x = ix; st.cart.z = iz;
      let feitas = 0;
      window.__palco.segurar('KeyW');
      for (let v = 0; v < ${quantas}; v++) {
        for (let pIdx = 1; pIdx <= pts.length; pIdx++) {
          const [wx, wz] = pts[pIdx % pts.length];
          let ok = false;
          for (let k = 0; k < 900; k++) {
            const dx = wx - st.player.x;
            const dz = wz - st.player.z;
            if (Math.hypot(dx, dz) < 0.85) { ok = true; break; }
            st.player.yaw = Math.atan2(-dx, -dz);
            window.__palco.game.step(1 / 60);
          }
          if (!ok) {
            window.__palco.soltar('KeyW');
            return { regiao: '${regiao}', feitas, presoEm: [+st.player.x.toFixed(2), +st.player.z.toFixed(2), +st.player.y.toFixed(2)], meta: [wx, wz] };
          }
        }
        feitas++;
      }
      window.__palco.soltar('KeyW');
      return { regiao: '${regiao}', feitas, carrinhoAtivo: st.cart.held };
    })()`);
    voltas.push(res);
  }
  console.log('200 voltas pelos 3 mapas:', JSON.stringify(voltas));
}
