import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({
    limpo: 0,
    ferramentas: { rake: 2 },
    mao: 'rake',
    niveis: { size: 0, strength: 0, speed: 2, backpack: 2 },
  });
  const monte = await p.estado(
    "s.alvos.filter((t) => t.tipo === 'pile' && t.area === 0).sort((a, b) => b.pecas - a.pecas)[0].indice",
  );
  await p.olharPara(monte, 2.3);
  await p.segundos(0.5);
  const conta = () =>
    p.estado(
      'JSON.stringify({ rastelo: s.cargaDoRastelo.pecas, mochila: s.backpack[0], monte: s.alvos[' +
        String(monte) +
        '].piecesLeft })',
    );
  await p.segurar('Mouse0');
  for (let i = 0; i < 300 && !(await p.estado('(s.cargaDoRastelo.pecas[0] ?? 0) > 0')); i++)
    await p.passo(1);
  await p.passo(6);
  console.log('cravar', await conta());
  await p.foto('1-cravar');
  // Andando para trás, junta mais depressa.
  await p.segurar('KeyS');
  await p.segundos(0.7);
  await p.soltar('KeyS');
  await p.passo(4);
  console.log('juntar', await conta());
  await p.foto('2-juntar');
  for (let i = 0; i < 900 && (await p.estado('(s.cargaDoRastelo.pecas[0] ?? 0) < 14')); i++)
    await p.passo(1);
  await p.passo(20);
  console.log('cheio', await conta());
  await p.foto('3-cheio');
  await p.soltar('Mouse0');
  await p.passo(4);
  await p.foto('4-soltar');
  await p.passo(11);
  await p.foto('5-voando');
  await p.segundos(0.6);
  console.log('mochila', await conta(), 'dinheiro', await p.estado('s.dinheiro'));
  await p.foto('6-mochila');
}
