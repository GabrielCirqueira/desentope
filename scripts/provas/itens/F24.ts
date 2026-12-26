import type { Palco } from '../../comum/palco.ts';

const SECA = "(s) => { s.finale = { etapa: 'done', segundos: 0 }; }";
const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

export default async function prova(p: Palco): Promise<void> {
  // 1. Falta limpar áreas (4 de 6 prontas na praça).
  await p.montar({ limpo: 100, areas: 4, dinheiro: 20_000, niveis: { size: 3 } }, SECA);
  await p.rodar(ir(20.7, -0.15, -Math.PI / 2, 0.03));
  await p.segundos(0.4);
  await p.foto('1-feira-falta-limpar');

  // 2. Áreas limpas, mas falta dinheiro ($13.800 de $15.000: falta $1.200).
  await p.montar({ limpo: 100, areas: 6, dinheiro: 13_800, niveis: { size: 3 } }, SECA);
  await p.rodar(ir(20.7, -0.15, -Math.PI / 2, 0.03));
  await p.segundos(0.4);
  await p.foto('2-feira-falta-dinheiro');

  // 3. Pode abrir: segurando E com o anel enchendo.
  await p.montar({ limpo: 100, areas: 6, dinheiro: 20_000, niveis: { size: 3 } }, SECA);
  await p.rodar(ir(20.7, -0.15, -Math.PI / 2, 0.03));
  await p.segundos(0.35);
  await p.segurar('KeyE');
  await p.segundos(0.7);
  await p.foto('3-feira-pode-abrir');

  // 4. Termina de abrir: cones saltando, grade girando, papel colorido, faixa e "Entrar".
  await p.segundos(0.8);
  await p.soltar('KeyE');
  await p.foto('4-feira-abrindo');

  // 5. Grade totalmente aberta com o cenário de 6 m atrás, e confere que a parede continua sólida.
  await p.segundos(1.0);
  await p.rodar(ir(22.1, -0.1, -Math.PI / 2, -0.02));
  await p.segundos(0.3);
  await p.foto('5-feira-aberta-cenario');

  await p.segurar('KeyW');
  await p.segundos(1.2);
  await p.soltar('KeyW');
  console.log('parede no portão da feira segura em x =', await p.estado('s.jogador.x.toFixed(2)'));

  // 6. Portão do parque a oeste, com o cenário de 6 m (grama, árvore, escorregador, canteiro e fachada).
  await p.montar(
    { limpo: 100, areas: 8, dinheiro: 80_000, niveis: { size: 3 } },
    "(s) => { s.finale = { etapa: 'done', segundos: 0 }; s.regioesAbertas = ['market', 'park']; }",
  );
  await p.rodar(ir(-21.9, 0.1, Math.PI / 2, -0.02));
  await p.segundos(0.5);
  await p.foto('6-portao-parque');
}
