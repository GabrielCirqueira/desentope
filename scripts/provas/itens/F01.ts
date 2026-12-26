import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  // 1. uma barraca montada, de frente
  await p.montar({ regiao: 'market', limpo: 60, consertos: [0], minutos: 90 });
  await p.segundos(2);
  console.log('barraca', await p.rodar("JSON.stringify(__palco.olharPara('conserto:0', 5))"));
  await p.foto('1-barraca');

  // 2. uma criança num brinquedo
  await p.montar({
    regiao: 'park',
    limpo: 80,
    consertos: [1, 4, 12, 18, 19, 20],
    minutos: 150,
  });
  await p.segundos(2);
  console.log('balanço', await p.rodar("JSON.stringify(__palco.olharPara('swing-1', 4.5))"));
  await p.foto('2-crianca');

  // 3. moedas no ar: arrancar uma máquina da feira, na marcha do jogo
  await p.montar({
    regiao: 'market',
    limpo: 0,
    niveis: { size: 20, strength: 20, speed: 20, backpack: 20 },
    ferramentas: { hook: 20 },
    mao: 'hook',
  });
  const grande = await p.estado(
    "s.alvos.findIndex((t) => ['arcade', 'pool-table', 'piano', 'vending-machine'].includes(t.model))",
  );
  await p.olharPara(grande, 2.5);
  await p.segurar('Mouse0');
  for (let i = 0; i < 1200 && (await p.estado(`s.alvos[${grande}].pecasRestantes > 0`)); i++)
    await p.passo(1);
  await p.soltar('Mouse0');
  await p.passo(26);
  await p.foto('3-moedas');

  // 4. o pé de cabra na mão
  await p.montar({ limpo: 50, dinheiro: 5000, minutos: 3 });
  console.log('loja', await p.rodar("JSON.stringify(__palco.olharPara('loja:0', 4.2))"));
  await p.segurar('KeyE');
  await p.passo(20);
  await p.foto('4-pe-de-cabra');
  await p.soltar('KeyE');

  // 5 e 6. o cartão do pedido e a tecla J
  await p.montar({ limpo: 40, dinheiro: 500, minutos: 7 });
  await p.segundos(1);
  console.log('pedido', await p.estado('JSON.stringify(s.reabertura.pedido)'));
  const mandante = await p.estado('s.reabertura.pedido.mandante');
  await p.olharPara(mandante, 2);
  await p.tecla('KeyE');
  await p.foto('5-cartao');
  await p.tecla('KeyJ');
  await p.foto('6-cartao-escondido');
}
