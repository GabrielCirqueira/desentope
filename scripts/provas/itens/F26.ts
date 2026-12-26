import type { Palco } from '../../comum/palco.ts';

const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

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
      s.carrinho.segurado = false;
      s.carrinho.x = -19.5;
      s.carrinho.z = 2.0;
      s.carrinho.giro = 0.65;
      s.carrinho.carga.fill(0);
      s.carrinho.carga[0] = Math.round(cap * ${frac});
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
    s.dinheiro = 0;
    s.backpack.fill(0);
    s.carrinho.carga.fill(0);
    s.carrinho.carga[0] = 4 * 28;
    s.carrinho.segurado = false;
    s.carrinho.x = -22.25;
    s.carrinho.z = 2.65;
    s.carrinho.giro = 1.25;
    Object.assign(s.jogador, { x: -21.1, z: 5.55, y: 0.6, giro: 0.34, inclinacao: -0.22 });
    Object.assign(s.jogadorAnterior, s.jogador);
  })()`);
  await p.segundos(0.3);
  await p.segurar('KeyE');
  await p.segundos(0.75);
  await p.foto('5-virando-na-cacamba');
  await p.segundos(2.05);
  await p.soltar('KeyE');
  const venda = await p.estado('({ dinheiro: s.dinheiro, sobrouNoCarrinho: s.carrinho.carga[0] })');
  console.log('venda com carrinho cheio (112 peças × $3 × 1,25 = $420):', venda);

  // 6. Segurar E por 1 s, sem alvo e a mais de 20 m do carrinho, com o anel enchendo.
  await p.montar({ regiao: 'market', limpo: 100, areas: 6 });
  await p.segundos(4.5);
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.carrinho.segurado = false;
    s.carrinho.x = -18;
    s.carrinho.z = -16;
    Object.assign(s.jogador, { x: 14, z: 8, y: 0, giro: 0.7, inclinacao: -0.05 });
    Object.assign(s.jogadorAnterior, s.jogador);
  })()`);
  await p.segundos(0.25);
  await p.segurar('KeyE');
  await p.segundos(0.6);
  await p.foto('6-anel-de-chamar');
  await p.segundos(0.55);
  await p.soltar('KeyE');
  const distDepois = await p.estado(
    'Math.hypot(s.carrinho.x - s.jogador.x, s.carrinho.z - s.jogador.z)',
  );
  console.log('distância do carrinho após chamar de >20 m:', Number(distDepois).toFixed(2), 'm');

  // Conferências de regra: atraso de 0,15 s, rampa +15%, escada barrada.
  const fisica = await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.carrinho.segurado = true;
    s.jogador.giro = 0;
    s.carrinho.giro = 0;
    s.jogador.giro = 1;
    window.__palco.passo(9);
    const yawApos015 = +s.carrinho.giro.toFixed(3);

    Object.assign(s.jogador, { x: 0, z: 12.6, y: 0, giro: Math.PI, inclinacao: 0 });
    s.movimento.vx = 0; s.movimento.vz = 0;
    window.__palco.segurar('KeyW');
    window.__palco.passo(90);
    window.__palco.soltar('KeyW');
    const alturaNaEscada = +s.jogador.y.toFixed(2);

    Object.assign(s.jogador, { x: -10, z: 0, y: 0, giro: -Math.PI / 2, inclinacao: 0 });
    s.movimento.vx = 0; s.movimento.vz = 0;
    window.__palco.segurar('KeyW');
    window.__palco.passo(45);
    const velPlano = Math.hypot(s.movimento.vx, s.movimento.vz);
    Object.assign(s.jogador, { x: -21.8, z: -4, y: 0.56, giro: -Math.PI / 2, inclinacao: 0 });
    s.movimento.vx = velPlano; s.movimento.vz = 0;
    window.__palco.passo(18);
    const velRampa = Math.hypot(s.movimento.vx, s.movimento.vz);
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
      "(st) => { st.finale = { etapa: 'done', segundos: 0 }; st.regioesAbertas = ['market', 'park']; st.progressoDaRegiao.market = 6; }",
    );
    const res = await p.rodar(`(() => {
      const st = window.__palco.estado;
      const pts = ${JSON.stringify(pontos)};
      st.carrinho.segurado = true;
      const [ix, iz, iy] = pts[0];
      Object.assign(st.jogador, { x: ix, z: iz, y: iy, giro: 0, inclinacao: 0 });
      st.movimento.vx = 0; st.movimento.vz = 0; st.movimento.vy = 0; st.movimento.noChao = true;
      st.carrinho.x = ix; st.carrinho.z = iz;
      let feitas = 0;
      window.__palco.segurar('KeyW');
      for (let v = 0; v < ${quantas}; v++) {
        for (let pIdx = 1; pIdx <= pts.length; pIdx++) {
          const [wx, wz] = pts[pIdx % pts.length];
          let ok = false;
          for (let k = 0; k < 900; k++) {
            const dx = wx - st.jogador.x;
            const dz = wz - st.jogador.z;
            if (Math.hypot(dx, dz) < 0.85) { ok = true; break; }
            st.jogador.giro = Math.atan2(-dx, -dz);
            window.__palco.jogo.passo(1 / 60);
          }
          if (!ok) {
            window.__palco.soltar('KeyW');
            return { regiao: '${regiao}', feitas, presoEm: [+st.jogador.x.toFixed(2), +st.jogador.z.toFixed(2), +st.jogador.y.toFixed(2)], meta: [wx, wz] };
          }
        }
        feitas++;
      }
      window.__palco.soltar('KeyW');
      return { regiao: '${regiao}', feitas, carrinhoAtivo: st.carrinho.segurado };
    })()`);
    voltas.push(res);
  }
  console.log('200 voltas pelos 3 mapas:', JSON.stringify(voltas));
}
