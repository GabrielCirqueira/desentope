import type { Palco } from '../../comum/palco.ts';

const RECEITA = { limpo: 100, areas: 8, niveis: { size: 3 } };
// Com o tampão já arrancado a praça está seca.
const SECA = "(s) => { s.finale = { etapa: 'done', segundos: 0 }; }";
const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

export default async function prova(p: Palco): Promise<void> {
  for (const [nome, lojas] of [
    ['1-rua-sem-loja', []],
    ['2-rua-com-4', [0, 1, 6, 7]],
    ['3-rua-com-8', [0, 1, 2, 3, 4, 5, 6, 7]],
  ] as const) {
    await p.montar({ ...RECEITA, lojas: [...lojas] }, SECA);
    await p.rodar(ir(-9, -2, 2.05, 0.08));
    await p.segundos(1.5);
    await p.foto(nome);
  }
  await p.montar({ ...RECEITA, lojas: [0] }, SECA);
  await p.rodar(ir(0.4, 26.4, Math.PI, 0.02));
  await p.segundos(1.5);
  await p.foto('4-vitrine');

  const cheio =
    "(s) => { s.finale = { etapa: 'done', segundos: 0 }; s.reabertura.aluguelEmSegundos[3] = 600; }";
  await p.montar({ ...RECEITA, lojas: [3] }, cheio);
  await p.rodar(ir(-6, -17.3, 1.64, 0.09));
  await p.segundos(1);
  console.log(
    'a 20 m da porta, aluguel guardado',
    await p.estado('Math.round(s.reabertura.aluguelEmSegundos[3])'),
    's',
  );
  await p.foto('5-saquinho');

  await p.montar({ ...RECEITA, lojas: [3] }, cheio);
  console.log('dinheiro antes', await p.estado('s.dinheiro'));
  await p.rodar(ir(-21.6, -15, Math.PI / 2 + 0.2, 0.05));
  await p.passo(22);
  console.log('dinheiro depois', await p.estado('s.dinheiro'));
  await p.foto('6-moedas-saindo');
  await p.passo(16);
  await p.foto('7-moedas-chegando');
}
