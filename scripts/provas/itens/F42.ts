import type { Palco } from '../../comum/palco.ts';

const ver = (x: number, z: number, giro: number, inclinacao = -0.05): string =>
  `for (const k of ['jogador', 'jogadorAnterior']) Object.assign(window.__palco.estado[k], { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); window.__palco.passo(30)`;

export default async function prova(p: Palco): Promise<void> {
  await p.montar({ limpo: 1, dinheiro: 1000 });
  await p.rodar(ver(0, 22, Math.PI));
  await p.foto('1-loja-fechada');
  await p.rodar('window.__palco.estado.reabertura.tabuasDaLoja[0] = 3; window.__palco.passo(90)');
  await p.foto('2-loja-abrindo');
  await p.rodar('window.__palco.estado.reabertura.shopOpen[0] = true; window.__palco.passo(200)');
  await p.foto('3-loja-aberta');
  await p.rodar(ver(18, 0, -Math.PI / 2));
  await p.foto('4-portao-da-feira');
  await p.rodar(ver(10, 12.5, Math.PI, -0.2));
  await p.foto('5-prateleira-vazia');
  await p.rodar(
    "window.__palco.estado.rarosAchados.push('rubber-duck', 'soccer-ball', 'trophy'); window.__palco.passo(5)",
  );
  await p.foto('6-prateleira-com-achados');
}
