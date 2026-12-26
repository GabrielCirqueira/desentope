import type { Palco } from '../../comum/palco.ts';

const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

export default async function prova(p: Palco): Promise<void> {
  // 1. Praça suja, de um ângulo diagonal sobre a área alagada.
  await p.montar({ regiao: 'plaza', limpo: 0 });
  await p.rodar(ir(-18.5, 14.5, -0.72, -0.24));
  await p.segundos(0.6);
  await p.foto('1-praca-angulo');

  // 2. Feira suja, do exato mesmo ponto e ângulo: lodo arroxeado, paletes, engradados e sacos compridos.
  await p.montar({ regiao: 'market', limpo: 0 });
  await p.rodar(ir(-18.5, 14.5, -0.72, -0.24));
  await p.segundos(0.6);
  console.log(
    'resumo dos alvos da feira:',
    await p.estado(`(() => {
      const soltos = [...new Set(s.alvos.filter(t => t.tipo === 'loose').map(t => t.model))].sort();
      const montes = [...new Set(s.alvos.filter(t => t.tipo === 'pile').map(t => t.model))].sort();
      const porArea = s.areas.map((_, a) => {
        const ts = s.alvos.filter(t => t.area === a && t.tipo !== 'drain');
        const counts = {};
        for (const t of ts) counts[t.material] = (counts[t.material] || 0) + 1;
        return counts;
      });
      return JSON.stringify({ soltos, montes, porArea });
    })()`),
  );
  await p.foto('2-feira-mesmo-angulo');

  // 3. Os 8 soltos próprios da feira vistos de perto, pequenos na fila da frente e maiores atrás.
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    const nomes = ['cardboard-box', 'crate-broken', 'egg-carton', 'milk-carton', 'fruit-net', 'banana-peel', 'apple-core', 'fish-bone'];
    const soltos = s.alvos.filter(t => t.tipo === 'loose');
    nomes.forEach((nome, idx) => {
      const alvo = soltos[idx];
      if (!alvo) return;
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      alvo.model = nome;
      alvo.x = -1.2 + col * 0.8;
      alvo.z = 14.35 + row * 0.85;
      alvo.y = 0.62;
      alvo.boias = false;
      alvo.pecasRestantes = 1;
    });
    s.lodo.cells.fill(0);
    s.lodo.version += 1;
  })()`);
  await p.rodar(ir(0, 16.85, 0, -0.54));
  await p.segundos(0.4);
  await p.foto('3-soltos-de-perto');

  // 4 e 5. A água da feira em dois níveis junto aos degraus e mureta (0 ralos = 0,45 m; 4 ralos = 0,15 m).
  await p.montar({ regiao: 'market', limpo: 0 });
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.lodo.cells.fill(0);
    s.lodo.version += 1;
  })()`);
  await p.rodar(ir(-21.2, 14.5, -0.58, -0.34));
  await p.segundos(0.6);
  await p.foto('4-agua-cheia');

  await p.rodar(`(() => {
    const s = window.__palco.estado;
    let abertos = 0;
    for (const t of s.alvos) {
      if (t.tipo === 'drain' && abertos < 4) {
        t.pecasRestantes = 0;
        abertos++;
      }
    }
  })()`);
  await p.segundos(3.0);
  await p.foto('5-agua-baixa');

  // 6. Moeda antiga (`rares/old-coin`) revelada na área 0 da feira e pagamento de 90 s de ganho.
  await p.montar({ regiao: 'market', limpo: 0 });
  const posMoeda = (await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.reabertura.taxaDaRenda = 12;
    const montes = s.alvos.filter(t => t.area === 0 && t.tipo === 'pile');
    let t = (s.semente + Math.imul(500 + 1, 0x6d2b79f5)) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    const alvo = montes[Math.floor(r * montes.length)] || montes[0];
    alvo.pecasRestantes = Math.floor(alvo.pecas * 0.4);
    s.lodo.cells.fill(0);
    s.lodo.version += 1;
    Object.assign(s.jogador, { x: alvo.x, z: alvo.z + 2.05, y: 0, giro: 0, inclinacao: -0.02 });
    Object.assign(s.jogadorAnterior, s.jogador);
    return { x: +alvo.x.toFixed(2), z: +alvo.z.toFixed(2), montes: montes.length };
  })()`)) as { x: number; z: number; montes: number };
  await p.segundos(0.7);
  await p.foto('6-moeda-antiga');

  const antes = (await p.estado('s.dinheiro')) as number;
  await p.segurar('Mouse0');
  await p.passo(4);
  await p.soltar('Mouse0');
  const depois = (await p.estado('s.dinheiro')) as number;
  console.log(
    'moeda antiga na feira:',
    { posMoeda, ganho: depois - antes },
    'moedas achadas:',
    await p.estado('s.reabertura.moedasAchadas'),
  );

  // Confere também as 6 moedas antigas do parque (1 por área).
  await p.montar({ regiao: 'park', limpo: 0 });
  const moedasParque = await p.rodar(`(() => {
    const s = window.__palco.estado;
    for (const t of s.alvos) if (t.tipo === 'pile') t.pecasRestantes = Math.floor(t.pecas * 0.4);
    window.__palco.passo(2);
    return s.areas.length;
  })()`);
  console.log('áreas com moeda antiga no parque:', moedasParque);

  // 7. Área limpa na feira (e região com área pronta e seca).
  await p.montar({ regiao: 'market', limpo: 100, areas: 6 });
  await p.rodar(ir(-18.5, 14.5, -0.72, -0.24));
  await p.segundos(4.5);
  await p.foto('7-area-limpa');
}
