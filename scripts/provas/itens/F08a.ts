import type { Palco } from '../../comum/palco.ts';
export default async function prova(p: Palco): Promise<void> {
  await p.montar({
    limpo: 30,
    niveis: { backpack: 4 },
    ferramentas: { grabber: 1 },
    mao: 'grabber',
  });
  await p.olharPara({ x: 0, z: 16.6, altura: 0.9, frente: Math.PI }, 3.2, 0);
  await p.segundos(0.5);
  console.log(await p.estado('[s.jogador.x, s.jogador.z, s.jogador.giro]'));
  await p.foto('coleta');
}
