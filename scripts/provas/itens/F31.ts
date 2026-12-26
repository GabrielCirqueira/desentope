import type { Palco } from '../../comum/palco.ts';

/** O pedido dos tomates aceito, na feira limpa: olha-se para eles no corredor. */
export default async function prova(p: Palco): Promise<void> {
  await p.montar({ regiao: 'market', limpo: 100, areas: 6, consertos: [0, 1, 2] });
  const rule = await p.rodar(
    `(async () => (await import('#configuracao/pedidos/pedidos')).REQUESTS.findIndex((r) => r.id === 'jorge-tomatoes'))()`,
  );
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.finale = { stage: 'done', seconds: 0 };
    Object.assign(s.revival.request, { stage: 'accepted', rule: ${rule}, giver: 'jorge', progress: 0, picked: 0, targetIndex: -1, spotX: 0, spotZ: 0 });
    Object.assign(s.player, { x: -13.5, z: -3.4, yaw: -Math.PI / 2, pitch: -0.3 });
    Object.assign(s.previousPlayer, s.player);
  })()`);
  await p.segundos(1);
  await p.foto('tomates');
  console.log('erros', p.erros.length);
}
