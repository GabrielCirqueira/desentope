import type { Palco } from '../../comum/palco.ts';

const NIVEIS = { size: 9, strength: 9, speed: 5, backpack: 8 };
type Nivel = 15 | 20;
const monte = (area: number, inicio = '') =>
  `s.targets.find((t) => t.kind === 'pile' && t.area === ${area} && t.piecesLeft > 0 && (t.model ?? '').startsWith('${inicio}'))`;
const numero = async (p: Palco, code: string) => Number(await p.estado(code));

/** O lugar com mais soltos deste material em volta. */
const JUNTOS = (material: string, raio: number) =>
  `(() => { const v = s.targets.filter((t) => t.kind === 'loose' && t.piecesLeft && t.material === '${material}');
    const perto = (a) => v.filter((b) => Math.hypot(a.x - b.x, a.z - b.z) < ${raio}).length;
    const plano = (a) => v.every((b) => Math.hypot(a.x - b.x, a.z - b.z) > ${raio} || Math.abs(a.y - b.y) < 0.02);
    return v.filter(plano).reduce((m, t) => (perto(t) > perto(m) ? t : m)).index; })()`;

async function escovao(p: Palco, nivel: Nivel): Promise<void> {
  await p.montar({ limpo: 0, areas: 5, mao: 'scrubber', niveis: { ...NIVEIS, size: nivel - 1 } });
  await p.olharPara({ x: 3, z: -13, height: 0 }, 4);
  await p.rodar('window.__palco.estado.player.pitch = -0.2');
  await p.segundos(1);
  await p.segurar('Mouse0');
  await p.segurar('KeyW');
  await p.segundos(0.6);
  await p.soltar('KeyW');
  console.log('escovão', nivel, 'cresceu', await p.estado('s.floorTool.spread'));
  await p.foto('1-escovao');
  await p.soltar('Mouse0');
}

async function rastelo(p: Palco): Promise<void> {
  await p.montar({ limpo: 0, ferramentas: { rake: 15 }, mao: 'rake', niveis: NIVEIS });
  await p.olharPara(await numero(p, JUNTOS('leaves', 2.5)), 1.6);
  const longe = () =>
    p.estado(`JSON.stringify(s.targets.filter((t) => t.kind === 'loose' && t.piecesLeft && t.material === 'leaves')
      .map((t) => +Math.hypot(t.x - (s.player.x - Math.sin(s.player.yaw) * 1.5), t.z - (s.player.z - Math.cos(s.player.yaw) * 1.5)).toFixed(1)).filter((m) => m < 4).sort((a, b) => a - b))`);
  console.log('rastelo: folhas soltas antes, metros dos dentes', await longe());
  await p.segurar('Mouse0');
  await p.segundos(0.3);
  await p.foto('2-rastelo');
  await p.segundos(0.7);
  console.log(
    'depois',
    await longe(),
    'juntas',
    JSON.stringify(await p.estado('s.rakeLoad.pieces')),
  );
  await p.soltar('Mouse0');
}

async function pegador(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 2,
    ferramentas: { grabber: 15 },
    mao: 'grabber',
    niveis: NIVEIS,
  });
  const garrafa = await numero(p, JUNTOS('bottles', 1.6));
  await p.olharPara(garrafa, 1.2);
  // Vira de costas para ela.
  await p.rodar('window.__palco.estado.player.yaw += Math.PI');
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.ate('s.backpack[2] > 0');
  await p.passo(4);
  console.log('pegador de costas:', await p.estado('s.backpack[2]'), 'na mochila');
  await p.foto('3-pegador');
  await p.soltar('Mouse0');
}

async function pa(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 3,
    ferramentas: { shovel: 15 },
    mao: 'shovel',
    niveis: NIVEIS,
  });
  // O monte de entulho que tem o caminho livre até a caçamba.
  const lama = 463;
  // Entre o monte e a caçamba: enche olhando para um e solta olhando para a outra.
  await p.rodar(`(() => { const s = window.__palco.estado; s.lockLifted = true; const t = s.targets[${lama}];
    const d = [[0, 13.7], [-4, -23.7]].sort((a, b) => Math.hypot(a[0] - t.x, a[1] - t.z) - Math.hypot(b[0] - t.x, b[1] - t.z))[0];
    const m = Math.hypot(d[0] - t.x, d[1] - t.z); const k = 2.3 / m;
    const x = t.x + (d[0] - t.x) * k, z = t.z + (d[1] - t.z) * k;
    window.__alvo = { d, m: m - 2.3, yaw: Math.atan2(x - d[0], z - d[1]) };
    Object.assign(s.player, { x, z, yaw: Math.atan2(x - t.x, z - t.z), pitch: -0.45 }); Object.assign(s.previousPlayer, s.player); })()`);
  await p.segundos(0.6);
  console.log('pá: caçamba a', await p.rodar('window.__alvo.m'), 'm');
  await p.segurar('Mouse0');
  await p.ate('s.gesture.shovelCharge >= 0.78');
  await p.rodar(
    'Object.assign(window.__palco.estado.player, { yaw: window.__alvo.yaw, pitch: 0 })',
  );
  await p.passo(20);
  const antes = await p.estado(`[s.money, s.targets[${lama}].piecesLeft]`);
  await p.soltar('Mouse0');
  await p.passo(16);
  console.log(
    'pá: dinheiro e monte',
    antes,
    'para',
    await p.estado(
      `[s.money, s.targets[${lama}].piecesLeft, s.backpack.reduce((a, b) => a + b, 0)]`,
    ),
  );
  await p.foto('4-pa');
}

async function gancho(p: Palco): Promise<void> {
  await p.montar({ limpo: 0, areas: 5, ferramentas: { hook: 15 }, mao: 'hook', niveis: NIVEIS });
  await p.olharPara(await numero(p, `${monte(5, 'tires')}.index`), 4);
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.ate("s.hook.stage === 'flying' && s.hook.seconds > 0.2");
  await p.foto('5-gancho');
  await p.ate('s.backpack[5] > 0');
  console.log('gancho: primeira puxada', await p.estado('s.backpack[5]'));
  await p.soltar('Mouse0');
}

async function mangueira(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 1,
    ferramentas: { hose: 15 },
    mao: 'hose',
    niveis: { ...NIVEIS, strength: 14 },
  });
  await p.olharPara(await numero(p, `${monte(1)}.index`), 3.2);
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.segundos(1.1);
  await p.foto('6-mangueira');
  await p.soltar('Mouse0');
}

async function machado(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 4,
    ferramentas: { axe: 15 },
    mao: 'axe',
    niveis: { ...NIVEIS, strength: 2 },
  });
  const madeira = await numero(p, `${monte(4)}.index`);
  await p.olharPara(madeira, 2.1);
  await p.segundos(0.6);
  const sobra = () => p.estado(`s.targets[${madeira}].piecesLeft`);
  const linha = [await sobra()];
  await p.segurar('Mouse0');
  await p.ate(`s.targets[${madeira}].piecesLeft < ${linha[0]}`);
  linha.push(await sobra());
  await p.passo(4);
  await p.foto('7-machado');
  await p.passo(40);
  linha.push(await sobra());
  console.log('machado, peças a cada golpe', linha);
  await p.soltar('Mouse0');
}

async function marreta(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 7,
    ferramentas: { sledgehammer: 15 },
    mao: 'sledgehammer',
    niveis: { ...NIVEIS, strength: 14 },
  });
  const [alvo, vizinho] = JSON.parse(
    String(
      await p.estado(`(() => { const v = s.targets.filter((t) => t.kind === 'pile' && t.area === 7);
      const o = s.targets.filter((t) => t.piecesLeft && (t.kind === 'pile' || t.kind === 'big'));
      let m = [9, 0, 0]; for (const a of v) for (const b of o) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (a !== b && d < m[0]) m = [d, a.index, b.index]; }
      return JSON.stringify([m[1], m[2]]); })()`),
    ),
  ) as [number, number];
  const conta = () =>
    p.estado(
      `[${alvo}, ${vizinho}].map((i) => s.targets[i].piecesLeft + ' (dano ' + Math.round(s.targets[i].damage) + ')')`,
    );
  await p.olharPara(alvo, 2.3);
  await p.segundos(0.6);
  console.log('marreta: alvo e vizinho', await conta());
  await p.segurar('Mouse0');
  await p.segundos(0.7);
  await p.soltar('Mouse0');
  await p.ate('s.gesture.swing.lift === 0');
  await p.passo(3);
  console.log('depois', await conta());
  await p.foto('8-marreta');
}

export default async function prova(p: Palco): Promise<void> {
  await escovao(p, 15);
  await rastelo(p);
  await pegador(p);
  await pa(p);
  await gancho(p);
  await mangueira(p);
  await machado(p);
  await marreta(p);
}
