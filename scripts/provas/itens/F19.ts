import type { Palco } from '../../comum/palco.ts';

// Seu Jorge parado na ponta (20,5; 10): ciclo de 72,22 s, adiantado 17 s.
const BASE = { limpo: 100, areas: 8, niveis: { size: 3 }, consertos: [3] };
const hora = 72.2222 * 5 - 17 + 4;
/** Um pedido pronto, sem esperar o sorteio. */
const pedido = (stage: string, regra: number, extra = '') =>
  `(s) => { s.finale = { stage: 'done', seconds: 0 }; s.playSeconds = ${hora}; Object.assign(s.revival.request, { stage: '${stage}', rule: ${regra}, giver: 'jorge', prizeDollars: 420, progress: 0, targetIndex: -1, spotX: 0, spotZ: 0, acceptedAtSeconds: ${hora} - 30, nextOfferSeconds: 1e9 }); ${extra} }`;
const ir = (x: number, z: number, yaw: number, pitch = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.player, { x: ${x}, z: ${z}, yaw: ${yaw}, pitch: ${pitch} }); Object.assign(s.previousPlayer, s.player); })()`;
const escala = (valor: number) =>
  `(() => { document.documentElement.style.setProperty('--escala', '${valor}'); document.documentElement.toggleAttribute('data-big', ${valor > 1.2}); })()`;
const req = 'JSON.stringify([s.revival.request.stage, s.money])';

export default async function prova(p: Palco): Promise<void> {
  // De longe, o "!" sobre quem quer pedir.
  await p.montar(BASE, pedido('offered', 3));
  await p.rodar(ir(20.4, -9, Math.PI, -0.06));
  await p.segundos(0.5);
  await p.foto('1-sinal-de-longe');

  await p.rodar(ir(20.4, 7.9, Math.PI, -0.02));
  await p.segundos(0.6);
  await p.foto('2-cartao-de-fala');

  await p.tecla('KeyE');
  await p.segundos(0.5);
  console.log('depois do E', await p.estado(req));
  await p.foto('3-aceito');

  await aceitos(p);
}

async function aceitos(p: Palco): Promise<void> {
  // O trecho do Seu Manoel, ainda sujo, com prazo: contorno no chão, anel no retrato e a seta.
  const trecho = pedido(
    'accepted',
    4,
    "s.revival.request.giver = 'manoel'; s.revival.request.spotX = 4; s.revival.request.spotZ = 6;",
  );
  await p.montar({ consertos: [3] }, trecho);
  await p.rodar(ir(4, 15, 0, -0.3));
  await p.segundos(0.5);
  console.log('no trecho', await p.estado(req));
  await p.foto('4-contorno-e-prazo');

  await p.rodar(ir(4, 15, Math.PI, -0.05));
  await p.segundos(0.5);
  await p.foto('5-seta-na-borda');

  // Limpo o trecho, o prêmio cai na hora.
  await p.montar(
    BASE,
    pedido('accepted', 4, 's.revival.request.spotX = 14; s.revival.request.spotZ = 6;'),
  );
  await p.segundos(0.2);
  console.log('cumprido', await p.estado(req));
  await p.foto('6-cumprido');

  await p.montar({ consertos: [3] }, trecho);
  await p.segundos(0.3);
  await p.tecla('KeyJ');
  await p.segundos(0.3);
  await p.foto('7-escondido-com-J');
  await p.tecla('KeyJ');

  for (const [nome, valor] of [
    ['8-escala-80', 0.8],
    ['9-escala-140', 1.4],
  ] as const) {
    await p.rodar(escala(valor));
    await p.segundos(0.3);
    await p.foto(nome);
  }
  await p.rodar(escala(1));

  // Num pedido de objeto grande, o contorno vai em volta dele.
  const geladeira =
    "const i = s.targets.findIndex((t) => t.kind === 'big' && t.piecesLeft > 0); const t = s.targets[i]; s.revival.request.targetIndex = i; Object.assign(s.player, { x: t.x, z: t.z + 5, yaw: 0, pitch: -0.3 }); Object.assign(s.previousPlayer, s.player);";
  await p.montar({ consertos: [3] }, pedido('accepted', 2, geladeira));
  await p.segundos(0.4);
  await p.foto('10-contorno-no-alvo');

  // Ir embora é recusar.
  await p.montar(BASE, pedido('offered', 3));
  await p.rodar(ir(20.4, 8.4, Math.PI, 0));
  await p.segundos(0.4);
  await p.rodar(ir(20.4, 0, Math.PI, 0));
  await p.segundos(0.4);
  console.log('foi embora', await p.estado(req));
}
