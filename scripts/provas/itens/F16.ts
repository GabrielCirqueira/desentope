import type { Palco } from '../../comum/palco.ts';

const RECEITA = { limpo: 100, areas: 8, niveis: { size: 3 } };
const SECA = "(s) => { s.finale = { etapa: 'done', segundos: 0 }; }";
const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

export default async function prova(p: Palco): Promise<void> {
  const cena = async (
    nome: string,
    onde: string,
    consertos: number[],
    usar = false,
    espera = 2,
  ) => {
    await p.montar({ ...RECEITA, consertos }, SECA);
    await p.rodar(onde);
    await p.segundos(0.5);
    if (usar) {
      await p.segurar('KeyE');
      await p.passo(3);
      await p.soltar('KeyE');
    }
    await p.segundos(espera);
    await p.foto(nome);
  };
  await cena('1-banco', ir(4.2, 12.6, 1.75, -0.3), [0], true);
  await cena('2-mesa-de-cafe', ir(-15.5, 13.3, 0, -0.25), [1], true);
  await cena('3-pipoca', ir(-13.4, 1.6, 0.8, -0.05), [2]);
  await cena('5-balanco', ir(3.5, -18, 1.45, 0.22), [4], true, 2.75);
  await cena('7-poste', ir(12, 3.5, -0.75, 0.2), [6]);
  await cena('8-fonte', ir(15.5, 5, 3.14, 0.1), [7]);

  // O ponto de ônibus: conserta e fotografa com o carro passando na frente.
  await p.montar({ ...RECEITA, consertos: [] }, SECA);
  await p.rodar(ir(10, -28, -2.45, -0.03));
  await p.segundos(0.5);
  await p.rodar('window.__palco.estado.reabertura.consertado[5] = true');
  await p.segundos(2.1);
  await p.foto('6-ponto-de-onibus');

  // O canteiro: planta com a pessoa olhando e fotografa a árvore já crescida.
  await p.montar({ ...RECEITA, consertos: [] }, SECA);
  await p.rodar(ir(-13.2, -16.8, 0.7, 0.02));
  await p.segundos(0.5);
  await p.rodar('window.__palco.estado.reabertura.consertado[3] = true');
  await p.segundos(2);
  await p.foto('4-canteiro');
}
