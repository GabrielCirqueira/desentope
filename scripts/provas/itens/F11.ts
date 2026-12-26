import type { Palco } from '../../comum/palco.ts';

const NIVEIS = { size: 3, strength: 8, speed: 3, backpack: 6 };
const SOLTO = (materiais: string) =>
  `(() => { const v = s.alvos.filter((t) => t.tipo === 'loose' && t.pecasRestantes && ${materiais}.includes(t.material));
    const perto = (a) => v.filter((b) => Math.hypot(a.x - b.x, a.z - b.z) < 1.6).length;
    return v.reduce((m, t) => (perto(t) > perto(m) ? t : m)).indice; })()`;

async function rastelo(p: Palco): Promise<void> {
  const base = { limpo: 0, areas: 2, mao: 'rake' as const, niveis: NIVEIS };
  await p.montar({ ...base, areas: 0, ferramentas: { rake: 5 } });
  const garrafa = Number(await p.estado(SOLTO("['bottles']")));
  await p.olharPara(garrafa, 1.5);
  await p.segurar('Mouse0');
  await p.segurar('KeyW');
  await p.ate('s.cargaDoRastelo.pecas.reduce((a, b) => a + b, 0) >= 3');
  await p.soltar('KeyW');
  await p.passo(12);
  console.log('rastelo 5, por área:', JSON.stringify(await p.estado('s.cargaDoRastelo.pecas')));
  await p.foto('01-rastelo-5');
  await p.soltar('Mouse0');
  await p.montar({ ...base, areas: 0, ferramentas: { rake: 10 } });
  await p.olharPara(
    Number(await p.estado("s.alvos.find((t) => t.tipo === 'pile' && t.area === 0).indice")),
    2.3,
  );
  await p.segurar('Mouse0');
  await p.ate('(s.cargaDoRastelo.pecas[0] ?? 0) >= 22');
  await p.passo(20);
  console.log('rastelo 10:', JSON.stringify(await p.estado('s.cargaDoRastelo.pecas')));
  await p.foto('02-rastelo-10');
  await p.soltar('Mouse0');
}

async function pegador(p: Palco): Promise<void> {
  for (const [nivel, nome] of [
    [5, '03-pegador-5'],
    [10, '04-pegador-10'],
  ] as const) {
    await p.montar({
      limpo: 0,
      areas: 2,
      mao: 'grabber',
      ferramentas: { grabber: nivel },
      niveis: { ...NIVEIS, strength: 1 },
    });
    const monte = Number(
      await p.estado("s.alvos.find((t) => t.tipo === 'pile' && t.area === 2).indice"),
    );
    await p.olharPara(monte, 2.4);
    await p.segundos(1);
    await p.segurar('Mouse0');
    await p.ate('s.backpack[2] > 0');
    const primeira = Number(await p.estado('s.backpack[2]'));
    console.log(nome, 'de uma vez:', primeira);
    await p.ate(`s.backpack[2] > ${primeira}`);
    await p.passo(2);
    await p.foto(nome);
    await p.soltar('Mouse0');
  }
}

async function pa(p: Palco): Promise<void> {
  const base = { limpo: 0, areas: 3, mao: 'shovel' as const, niveis: { ...NIVEIS, strength: 6 } };
  const LAMA =
    "s.alvos.find((t) => t.tipo === 'pile' && t.area === 3 && t.model.startsWith('mud'))";
  await p.montar({ ...base, ferramentas: { shovel: 5 } });
  await p.olharPara(Number(await p.estado(`${LAMA}.index`)), 2.2);
  await p.segundos(1);
  await p.segurar('Mouse0');
  await p.ate('s.gesto.cargaDaPa >= 0.65');
  await p.foto('05-pa-5');
  await p.soltar('Mouse0');
  await p.montar({ ...base, niveis: { ...NIVEIS, strength: 1 }, ferramentas: { shovel: 10 } });
  await p.olharPara(Number(await p.estado(`${LAMA}.index`)), 2.2);
  await p.segundos(1);
  const antes = await p.estado(`${LAMA}.piecesLeft`);
  await p.segurar('Mouse0');
  await p.ate('s.gesto.cargaDaPa >= 0.78');
  await p.soltar('Mouse0');
  await p.passo(8);
  console.log('pá 10: monte de', antes, 'para', await p.estado(`${LAMA}.piecesLeft`));
  await p.foto('06-pa-10');
}

async function gancho(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    areas: 5,
    mao: 'hook',
    ferramentas: { hook: 5 },
    niveis: { ...NIVEIS, strength: 9 },
  });
  const pneus = "s.alvos.find((t) => t.tipo === 'pile' && t.model.startsWith('tires'))";
  await p.olharPara(Number(await p.estado(`${pneus}.index`)), 3.4);
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.ate("s.hook.etapa === 'flying' && s.hook.segundos > 0.2");
  await p.foto('07-gancho-5');
  await p.ate('s.backpack[5] > 0');
  console.log('gancho 5 na mochila:', await p.estado('s.backpack[5]'));
  await p.soltar('Mouse0');
  await p.montar({
    limpo: 0,
    mao: 'hook',
    ferramentas: { hook: 10 },
    niveis: { ...NIVEIS, strength: 1 },
  });
  const geladeira = Number(await p.estado("s.alvos.find((t) => t.model === 'fridge').indice"));
  await p.olharPara(geladeira, 2.2, 165);
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.ate("s.hook.etapa === 'stuck'");
  console.log('gancho 10, preso, cedeu', await p.rodar(`__palco.fracao(${geladeira})`));
  await p.segurar('KeyS');
  let passos = 0;
  while (Number(await p.estado(`s.alvos[${geladeira}].pecasRestantes`)) > 0 && passos < 200) {
    await p.passo(1);
    passos += 1;
  }
  console.log('recuando, saiu em', passos, 'passos');
  await p.rodar('window.__palco.estado.jogador.inclinacao = 0.2');
  await p.passo(4);
  await p.foto('08-gancho-10');
  await p.soltar('KeyS');
  await p.soltar('Mouse0');
}

async function mangueira(p: Palco): Promise<void> {
  const base = { limpo: 0, mao: 'hose' as const, niveis: NIVEIS };
  await p.montar({ ...base, ferramentas: { hose: 5 } });
  await p.olharPara({ x: -6.5, z: 1, altura: 0 }, 3);
  await p.segurar('Mouse0');
  for (let i = 0; i < 30; i++) {
    await p.rodar('window.__palco.mouse(9, 0)');
    await p.passo(2);
  }
  await p.foto('09-mangueira-5');
  await p.soltar('Mouse0');
  await p.montar({ ...base, ferramentas: { hose: 10 } });
  const par = JSON.parse(
    String(
      await p.estado(
        `(() => { const v = s.alvos.filter((t) => t.tipo === 'pile' && ['tires', 'metal', 'wood'].includes(t.material));
        for (const a of v) for (const b of v) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 2.35) return JSON.stringify([a.indice, b.indice]);
        return '[0, 0]'; })()`,
      ),
    ),
  ) as [number, number];
  await p.olharPara(par[0], 2.6);
  await p.segundos(0.6);
  await p.segurar('Mouse0');
  await p.segundos(1.05);
  console.log(
    'mangueira 10: mirado',
    await p.estado(`s.alvos[${par[0]}].lavagem`),
    'vizinho',
    await p.estado(`s.alvos[${par[1]}].lavagem`),
    par,
  );
  await p.foto('10-mangueira-10');
  await p.soltar('Mouse0');
}

export default async function prova(p: Palco): Promise<void> {
  await rastelo(p);
  await pegador(p);
  await pa(p);
  await gancho(p);
  await mangueira(p);
}
