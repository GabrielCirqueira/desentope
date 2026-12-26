import type { Palco } from '../../comum/palco.ts';

/** A feira limpa e com as 8 barracas montadas. */
const CHEIA = {
  regiao: 'market' as const,
  limpo: 100,
  areas: 6,
  consertos: [0, 1, 2, 3, 4, 5, 6, 7],
};

const ver = (x: number, z: number, giro: number, inclinacao = -0.12) =>
  `(() => { const s = window.__palco.estado; s.finale = { etapa: 'done', segundos: 0 }; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

export default async function prova(p: Palco): Promise<void> {
  await p.montar(CHEIA);
  await p.rodar(ver(-3, 8.5, -0.15, -0.1));
  await p.segundos(20);
  await p.foto('1-feira-cheia');
  // Seu Jorge atrás da barraca de peixe.
  await p.rodar(ver(-4.5, -2.8, 0.5, -0.14));
  await p.segundos(1);
  await p.foto('2-jorge-no-peixe');
  // Os que andam: pergunta à regra onde estão e fica ao lado, olhando para eles.
  const pertoDe = async (pose: string, nome: string) => {
    const onde = await p.rodar(`(async () => {
      const m = await import('#regras/moradores/moradores');
      const s = window.__palco.estado;
      const at = m.${pose};
      const x = at.x - 3.2, z = at.z + 1.2;
      Object.assign(s.jogador, { x, z, giro: Math.atan2(x - at.x, z - at.z), inclinacao: -0.18 });
      Object.assign(s.jogadorAnterior, s.jogador);
      window.__palco.passo(1);
      return { x: +at.x.toFixed(1), z: +at.z.toFixed(1), parado: !at.andando };
    })()`);
    console.log(nome, JSON.stringify(onde));
    await p.foto(nome);
  };
  await pertoDe("residentPose(s, 'cida')", '3-cida-carrinho');
  await pertoDe("residentPose(s, 'leo')", '4-leo-correndo');
  await pertoDe('customerPose(s, 0)', '5-fregues');
  // O Caramelo: anda um pouco para ele vir atrás e vira para vê-lo.
  await p.rodar(ver(-12, -4, -Math.PI / 2));
  await p.segundos(1);
  await p.segurar('KeyW');
  await p.segundos(2);
  await p.soltar('KeyW');
  await p.segundos(3);
  console.log(
    'caramelo',
    await p.rodar(`(() => {
      const s = window.__palco.estado;
      const { dog } = s.bichos;
      const yaw = Math.atan2(s.jogador.x - dog.x, s.jogador.z - dog.z);
      Object.assign(s.jogador, { yaw, inclinacao: -0.4 });
      Object.assign(s.jogadorAnterior, s.jogador);
      return [dog.mostrado, +dog.x.toFixed(1), +dog.z.toFixed(1)].join(' ');
    })()`),
  );
  await p.foto('6-caramelo');
  console.log('erros', p.erros.length);
}
