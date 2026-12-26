// O robô cumpre os 5 pedidos da feira, e mede quanto custa sortear um pedido.
// Uso: npx vite-node scripts/robo/pedidos-da-feira.ts

import { oferecerPedido } from '#regras/pedidos/pedidos';
import { adiantar, conferirPedidos } from './pedidos-de-uma-regiao.ts';

conferirPedidos('market');

/** Quanto custa um sorteio, que o jogo faz no meio da partida (o pior de 50). */
let pior = 0;
for (let i = 0; i < 50; i++) {
  const estado = adiantar('market', 1, i % 6);
  Object.assign(estado.reabertura.pedido, {
    etapa: 'none',
    ultimaRegra: -1,
    proximaOfertaEmSegundos: 0,
  });
  estado.segundosJogados = 1300 + i;
  const comeco = performance.now();
  oferecerPedido(estado, []);
  pior = Math.max(pior, performance.now() - comeco);
}
console.log(`pior sorteio: ${pior.toFixed(1)} ms`);
