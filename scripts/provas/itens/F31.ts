import type { Palco } from '../../comum/palco.ts';

/** O pedido dos tomates aceito, na feira limpa: olha-se para eles no corredor. */
export default async function prova(p: Palco): Promise<void> {
  await p.montar({ regiao: 'market', limpo: 100, areas: 6, consertos: [0, 1, 2] });
  const regra = await p.rodar(
    `(async () => (await import('#configuracao/pedidos/pedidos')).REQUESTS.findIndex((r) => r.id === 'jorge-tomatoes'))()`,
  );
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    s.finale = { etapa: 'done', segundos: 0 };
    Object.assign(s.reabertura.pedido, { etapa: 'accepted', regra: ${regra}, mandante: 'jorge', progresso: 0, escolhido: 0, indiceDoAlvo: -1, xDoPonto: 0, zDoPonto: 0 });
    Object.assign(s.jogador, { x: -13.5, z: -3.4, giro: -Math.PI / 2, inclinacao: -0.3 });
    Object.assign(s.jogadorAnterior, s.jogador);
  })()`);
  await p.segundos(1);
  await p.foto('tomates');
  console.log('erros', p.erros.length);
}
