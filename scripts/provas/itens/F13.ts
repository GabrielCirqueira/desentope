import type { Palco } from '../../comum/palco.ts';

const NIVEIS = { size: 9, strength: 9, speed: 5, backpack: 14 };
const monte = (area: number, inicio = '') =>
  `s.alvos.find((t) => t.tipo === 'pile' && t.area === ${area} && t.pecasRestantes > 0 && (t.model ?? '').startsWith('${inicio}'))`;
const numero = async (p: Palco, codigo: string) => Number(await p.estado(codigo));
const soma = 's.backpack.reduce((a, b) => a + b, 0)';

async function escovao(p: Palco): Promise<void> {
  await p.montar({ limpo: 0, areas: 0, mao: 'scrubber', niveis: { ...NIVEIS, size: 19 } });
  await p.olharPara({ x: -6, z: -4, altura: 0 }, 6);
  await p.rodar('window.__palco.estado.jogador.inclinacao = -0.35');
  await p.segundos(1);
  await p.segurar('Mouse0');
  await p.segurar('ShiftLeft');
  await p.segurar('KeyW');
  await p.segundos(0.7);
  console.log(
    'escovão correndo:',
    await p.estado('s.correndo'),
    'lodo tirado no passo',
    await p.estado('s.ferramentaDoChao.tirado'),
  );
  await p.foto('1-escovao');
  await p.soltar('KeyW');
  await p.soltar('ShiftLeft');
  await p.soltar('Mouse0');
}

async function rastelo(p: Palco): Promise<void> {
  await p.montar({ limpo: 0, areas: 0, ferramentas: { rake: 20 }, mao: 'rake', niveis: NIVEIS });
  const folhas = await numero(p, `${monte(0)}.index`);
  await p.olharPara(folhas, 2.2);
  await p.segundos(0.6);
  const antes = await p.estado(`s.alvos[${folhas}].pecasRestantes`);
  await p.segurar('Mouse0');
  await p.segundos(0.25);
  await p.soltar('Mouse0');
  await p.passo(8);
  console.log(
    'rastelo: monte',
    antes,
    '->',
    await p.estado(`s.alvos[${folhas}].pecasRestantes`),
    'mochila',
    await p.estado(soma),
  );
  await p.foto('2-rastelo');
}

async function pegador(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 2,
    ferramentas: { grabber: 20 },
    mao: 'grabber',
    niveis: NIVEIS,
  });
  const garrafas = await numero(p, `${monte(2)}.index`);
  await p.olharPara(garrafas, 2.6);
  await p.segundos(0.4);
  const antes = await numero(p, `s.alvos[${garrafas}].pecasRestantes`);
  await p.segundos(3);
  console.log(
    'pegador sem clicar: em 3 s saíram',
    antes - (await numero(p, `s.alvos[${garrafas}].pecasRestantes`)),
  );
  await p.foto('3-pegador');
}

async function pa(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 3,
    ferramentas: { shovel: 20 },
    mao: 'shovel',
    niveis: { ...NIVEIS, backpack: 17 },
  });
  const lama = await numero(p, `${monte(3)}.index`);
  await p.olharPara(lama, 2.3);
  await p.segundos(0.6);
  const antes = await p.estado(`s.alvos[${lama}].pecasRestantes`);
  await p.segurar('Mouse0');
  await p.ate('s.gesto.cargaDaPa >= 0.78');
  await p.soltar('Mouse0');
  await p.passo(12);
  console.log('pá: monte', antes, '->', await p.estado(`s.alvos[${lama}].pecasRestantes`));
  await p.foto('4-pa');
}

async function gancho(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 4,
    ferramentas: { hook: 20 },
    mao: 'hook',
    niveis: { ...NIVEIS, strength: 3 },
  });
  await p.rodar('window.__palco.estado.travaErguida = true');
  // Os dois sofás, lado a lado.
  await p.olharPara(152, 5.5, -20);
  await p.rodar(
    '(() => { const s = window.__palco.estado; const t = s.alvos[152]; s.jogador.giro = Math.atan2(s.jogador.x - t.x, s.jogador.z - t.z); })()',
  );
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.ate("s.hook.etapa === 'stuck'");
  await p.segundos(0.4);
  console.log(
    'gancho: preso em',
    await p.estado('s.hook.alvo'),
    'e',
    await p.estado('s.hook.parceiro'),
  );
  await p.foto('5-gancho');
  await p.segundos(8);
  console.log(
    'gancho: peças nos dois',
    await p.estado('[s.alvos[152].pecasRestantes, s.alvos[153].pecasRestantes]'),
  );
  await p.soltar('Mouse0');
}

async function mangueira(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 1,
    ferramentas: { hose: 20 },
    mao: 'hose',
    niveis: { ...NIVEIS, strength: 14 },
  });
  await p.olharPara({ x: -5, z: -13, altura: 0 }, 5);
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.segundos(0.3);
  for (let i = 0; i < 40; i++) {
    await p.rodar('window.__palco.mouse(9, 0)');
    await p.passo(2);
  }
  await p.foto('6-mangueira');
  await p.soltar('Mouse0');
}

async function machado(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 4,
    ferramentas: { axe: 20 },
    mao: 'axe',
    niveis: { ...NIVEIS, strength: 2, backpack: 17 },
  });
  const madeira = await numero(p, `${monte(4)}.index`);
  await p.olharPara(madeira, 2.1);
  await p.segundos(0.6);
  const antes = await p.estado(`s.alvos[${madeira}].pecasRestantes`);
  await p.segurar('Mouse0');
  await p.ate(`s.alvos[${madeira}].pecasRestantes < ${antes}`);
  await p.soltar('Mouse0');
  await p.passo(4);
  console.log(
    'machado: monte',
    antes,
    '->',
    await p.estado(`s.alvos[${madeira}].pecasRestantes`),
    'num golpe',
  );
  await p.foto('7-machado');
}

async function marreta(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 7,
    ferramentas: { sledgehammer: 20 },
    mao: 'sledgehammer',
    niveis: { ...NIVEIS, strength: 14, backpack: 17 },
  });
  // Um monte de entulho com mais coisa atrás, em linha.
  const [alvo, ...linha] = JSON.parse(
    String(
      await p.estado(`(() => { const o = s.alvos.filter((t) => t.pecasRestantes && (t.tipo === 'pile' || t.tipo === 'big'));
      let m = [];
      for (const a of o.filter((t) => t.tipo === 'pile' && t.area === 7)) for (const b of o) { if (a === b) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > 4) continue;
        const v = o.filter((c) => { if (c === a) return false; const along = ((c.x - a.x) * dx + (c.z - a.z) * dz) / d; const aside = Math.abs((c.x - a.x) * dz - (c.z - a.z) * dx) / d; return along > 0 && along < 4.5 && aside < 1; });
        if (v.length + 1 > m.length) m = [a.indice, ...v.map((c) => c.indice)]; }
      return JSON.stringify(m); })()`),
    ),
  ) as number[];
  const conta = () => p.estado(`[${[alvo, ...linha]}].map((i) => s.alvos[i].pecasRestantes)`);
  await p.olharPara(alvo as number, 2.3);
  await p.rodar(`(() => { const s = window.__palco.estado; const a = s.alvos[${alvo}], b = s.alvos[${linha[0]}];
    const d = Math.hypot(b.x - a.x, b.z - a.z); const x = a.x - (b.x - a.x) / d * 2.3, z = a.z - (b.z - a.z) / d * 2.3;
    Object.assign(s.jogador, { x, z, giro: Math.atan2(x - b.x, z - b.z) }); Object.assign(s.jogadorAnterior, s.jogador); })()`);
  await p.segundos(0.6);
  console.log(
    'marreta: em linha',
    alvo,
    linha,
    'mira',
    await p.estado('s.alvoDaMira'),
    await conta(),
  );
  await p.segurar('Mouse0');
  await p.segundos(0.7);
  await p.soltar('Mouse0');
  await p.ate('s.gesto.swing.elevacao === 0');
  await p.passo(18);
  await p.rodar('window.__palco.estado.jogador.inclinacao = -0.75');
  await p.passo(20);
  console.log('depois', await conta());
  await p.foto('8-marreta');
}

export default async function prova(p: Palco): Promise<void> {
  await escovao(p);
  await rastelo(p);
  await pegador(p);
  await pa(p);
  await gancho(p);
  await mangueira(p);
  await machado(p);
  await marreta(p);
}
