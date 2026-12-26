import type { Palco } from '../../comum/palco.ts';

const PARQUE = {
  regiao: 'park' as const,
  limpo: 100,
  areas: 5,
  dinheiro: 0,
  semente: 1,
  consertos: [18, 19, 20],
};

export default async function prova(p: Palco): Promise<void> {
  const andar = (quadros: number) =>
    p.rodar(`(() => { for (let i = 0; i < ${quadros}; i++) window.__palco.passo(1); })()`);
  /** Ao lado do brinquedo, ao alcance, sem moradores na frente. */
  const chegar = (x: number, z: number, giro: number, inclinacao = -0.1) =>
    p.rodar(
      `(() => { const s = window.__palco.estado; s.finale = { etapa: 'done', segundos: 0 }; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`,
    );
  const usar = async () => {
    await p.segurar('KeyE');
    await andar(2);
    await p.soltar('KeyE');
  };

  // Antes de subir: as crianças nos três brinquedos.
  await p.montar(PARQUE);
  await chegar(12.5, -2.5, Math.PI - 0.2, -0.15);
  await andar(40);
  await p.foto('0-criancas-no-balanco-e-no-escorregador');
  // O escorregador de lado, em dois momentos da descida da criança.
  await chegar(5.8, 3.4, -Math.PI / 2, -0.05);
  await andar(70);
  await p.foto('0-crianca-no-escorregador-1');
  await andar(40);
  await p.foto('0-crianca-no-escorregador-2');
  await chegar(-8, 0.5, 0, -0.22);
  await andar(40);
  await p.foto('0-crianca-na-gangorra');

  for (const [nome, x, z, quadros] of [
    ['1-balanco', 16.2, 7, [34, 72]],
    ['2-gangorra', -8, -2.2, [180, 72]],
    ['3-escorregador', 8.2, 4, [26, 66]],
  ] as const) {
    await p.montar(PARQUE);
    await chegar(x, z, 0);
    await andar(30);
    await usar();
    let antes = 2;
    for (const [i, quadro] of quadros.entries()) {
      const ate = i === 0 ? quadro : antes + quadro;
      await andar(ate - antes);
      antes = ate;
      await p.foto(`${nome}-${i + 1}`);
    }
  }
  await p.montar(PARQUE);
  await chegar(0, 3.8, 0, 0.12);
  await andar(30);
  await usar();
  await andar(40);
  await p.foto('4-coreto-1');
  await chegar(3.2, 1.8, 1.05, 0.2);
  await andar(40);
  await p.foto('4-coreto-2');
  // Os quatro na mesma partida: a conquista conta e sai.
  await p.montar(PARQUE);
  for (const [x, z] of [
    [16.2, 7],
    [8.2, 4],
    [-8, -2.2],
    [0, 3.8],
  ]) {
    await chegar(x ?? 0, z ?? 0, 0);
    await andar(5);
    await usar();
    // Andar sai do brinquedo.
    await p.segurar('KeyS');
    await andar(20);
    await p.soltar('KeyS');
    await andar(5);
  }
  console.log(
    'depois de andar, no brinquedo:',
    await p.rodar('String(window.__palco.estado.brinquedos.passeio?.id)'),
  );
  await p.foto('5-conquista-dos-quatro');
  console.log(
    'conquista: brinquedos usados',
    await p.rodar('JSON.stringify(window.__palco.estado.brinquedos.usado)'),
  );
  console.log('erros', p.erros.length);
}
