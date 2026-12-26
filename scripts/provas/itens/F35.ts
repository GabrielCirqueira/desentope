import type { Palco } from '../../comum/palco.ts';

/** O parque limpo, com árvores, canteiros e brinquedos. */
const CHEIO = {
  regiao: 'park' as const,
  limpo: 100,
  // Um canto fica por limpar: com o parque inteiro limpo abre a tela do fim.
  areas: 5,
  consertos: Array.from({ length: 21 }, (_, i) => i),
};

/** Fica em (x, z) olhando para (ax, az). */
const olhar = (x: number, z: number, ax: number, az: number, pitch = -0.2) =>
  `(() => { const s = window.__palco.estado; s.finale = { stage: 'done', seconds: 0 }; Object.assign(s.player, { x: ${x}, z: ${z}, yaw: Math.atan2(${x} - ${ax}, ${z} - ${az}), pitch: ${pitch} }); Object.assign(s.previousPlayer, s.player); })()`;

export default async function prova(p: Palco): Promise<void> {
  await p.montar(CHEIO);
  await p.segundos(8);
  await p.rodar(olhar(-8.4, 7.6, -8.4, 4.4, -0.25));
  await p.segundos(1);
  await p.foto('1-xadrez');
  await p.rodar(olhar(-9, -0.6, -12, -3, -0.25));
  await p.segundos(1);
  await p.foto('2-piquenique');
  await p.rodar(olhar(1.6, 7, 0, 2.6, -0.1));
  await p.segundos(1);
  await p.foto('3-coreto');
  await p.rodar(olhar(-3, 15, -5, 0, -0.08));
  await p.segundos(1);
  await p.foto('4-parque-cheio');
  console.log(
    'parque cheio: mediana / pior ms',
    await p.rodar(
      `(() => { const all = []; for (let i = 0; i < 300; i++) { const t = window.__palco.medirAgora(); window.__palco.passo(1); window.__sync?.(); all.push(window.__palco.medirAgora() - t); } all.sort((a, b) => a - b); return [all[all.length >> 1].toFixed(1), all[all.length - 1].toFixed(1)].join(' / '); })()`,
    ),
  );
  // O Caramelo com o osso: olha de frente para ele.
  await p.rodar(olhar(-4, 12, -4, 0));
  await p.rodar(`(() => { window.__palco.estado.revival.boneFound = true; })()`);
  await p.segundos(3);
  const onde = await p.rodar(`(() => {
    const s = window.__palco.estado;
    const { dog } = s.pets;
    const x = dog.x + Math.sin(dog.facing) * 1.8, z = dog.z + Math.cos(dog.facing) * 1.8;
    Object.assign(s.player, { x, z, yaw: Math.atan2(x - dog.x, z - dog.z), pitch: -0.55 });
    Object.assign(s.previousPlayer, s.player);
    return [dog.shown, +dog.x.toFixed(1), +dog.z.toFixed(1)].join(' ');
  })()`);
  console.log('caramelo', onde);
  await p.passo(1);
  await p.foto('5-caramelo-osso');
  console.log('erros', p.erros.length);
}
