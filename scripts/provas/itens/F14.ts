import type { Palco } from '../../comum/palco.ts';

const RECEITA = { limpo: 0, areas: 1, dinheiro: 500, niveis: { size: 3 } };
const FRENTE = `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: 0, y: 0.6, z: 25.6, giro: Math.PI, inclinacao: -0.02 }); Object.assign(s.jogadorAnterior, s.jogador); })()`;
const conta = (p: Palco) =>
  p.estado(
    '[s.dinheiro, s.reabertura.tabuasDaLoja[0], s.reabertura.lojaPaga[0], s.reabertura.shopOpen[0]].join(" ")',
  );

async function diante(p: Palco, ajuste?: string): Promise<void> {
  await p.montar(RECEITA, ajuste);
  await p.rodar(FRENTE);
  await p.segundos(0.5);
}

export default async function prova(p: Palco): Promise<void> {
  await diante(p);
  console.log('antes: dinheiro, tábuas, paga, aberta', await conta(p));
  await p.foto('01-fechada');
  await p.segurar('KeyE');
  await p.segundos(0.33);
  await p.foto('02-pe-de-cabra');
  await p.ate('s.reabertura.tabuasDaLoja[0] === 1');
  await p.passo(12);
  await p.foto('03-primeira-tabua');
  await p.ate('s.reabertura.tabuasDaLoja[0] === 2');
  await p.passo(20);
  await p.foto('04-segunda-tabua');
  await p.soltar('KeyE');
  await p.segundos(1);
  console.log('soltou no meio', await conta(p));
  await p.foto('05-soltou-no-meio');
  await p.segurar('KeyE');
  await p.ate('s.reabertura.seguradaEmSegundos > 0.55');
  console.log(
    'quadro da troca, ms',
    await p.rodar(
      '(() => { const t = Date.now(); let n = 0; while (window.__palco.estado.reabertura.tabuasDaLoja[0] < 3 && n < 30) { window.__palco.passo(1); n++; } return Date.now() - t; })()',
    ),
  );
  await p.passo(14);
  await p.foto('06-cartaz-e-lama');
  await p.ate('s.reabertura.seguradaEmSegundos > 0.3');
  await p.foto('07-porta-subindo');
  await p.ate('s.reabertura.seguradaEmSegundos > 0.62');
  await p.foto('08-porta-quase');
  await p.ate('s.reabertura.shopOpen[0]');
  await p.soltar('KeyE');
  await p.segundos(1.2);
  console.log('aberta', await conta(p));
  await p.foto('09-aberta');
  // Salva e abre de novo com duas tábuas fora e a loja paga.
  await diante(p, '(s) => { s.reabertura.tabuasDaLoja[0] = 2; s.reabertura.lojaPaga[0] = true; }');
  console.log('reaberta', await conta(p));
  await p.foto('10-depois-de-abrir-o-jogo');
  await p.segurar('KeyE');
  await p.ate('s.reabertura.tabuasDaLoja[0] === 3');
  console.log('continuou sem pagar de novo', await conta(p));
  await p.soltar('KeyE');
}
