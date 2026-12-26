import type { Palco } from '../../comum/palco.ts';

/** Diante da terceira barraca (pastel), do outro lado do corredor. */
const VER = `(() => { const s = window.__palco.estado; s.finale = { etapa: 'done', segundos: 0 }; Object.assign(s.jogador, { x: 6.6, z: -2, giro: 0.25, inclinacao: -0.08 }); Object.assign(s.jogadorAnterior, s.jogador); })()`;
const FEIRA = { regiao: 'market' as const, limpo: 100, areas: 6, dinheiro: 1_000_000 };

export default async function prova(p: Palco): Promise<void> {
  await p.montar({ ...FEIRA, consertos: [0, 1, 3] });
  // O Seu Manoel espera na ponta do corredor, fora da frente.
  await p.rodar(
    `(() => { const r = window.__palco.estado.reabertura.pedido; r.etapa = 'offered'; r.mandante = 'manoel'; r.regra = 0; })()`,
  );
  await p.rodar(VER);
  await p.segundos(1);
  await p.foto('1-antes');
  // Monta a terceira e para em cada momento das etapas.
  await p.rodar(`(() => { window.__palco.estado.reabertura.consertado[2] = true; })()`);
  let antes = 0;
  for (const [nome, ate] of [
    ['2-pes', 0.3],
    ['3-tampo', 0.75],
    ['4-lona', 1.15],
    ['5-frutas', 1.45],
    ['6-pronta', 2.2],
  ] as const) {
    // Um passo de cada vez: o palco só desenha o último, e a montagem anda ao desenhar.
    await p.rodar(
      `(() => { for (let i = ${antes}; i < ${Math.round(ate * 60)}; i++) window.__palco.passo(1); })()`,
    );
    antes = Math.round(ate * 60);
    await p.foto(nome);
  }
  const alto = `(() => { const s = window.__palco.estado; s.finale = { etapa: 'done', segundos: 0 }; Object.assign(s.jogador, { x: 0, z: 13, giro: 0, inclinacao: -0.14 }); Object.assign(s.jogadorAnterior, s.jogador); })()`;
  await p.montar({ ...FEIRA, consertos: [0, 1, 2, 3] });
  await p.rodar(alto);
  await p.segundos(3);
  await p.foto('7-feira-com-4');
  await p.montar({ ...FEIRA, consertos: [0, 1, 2, 3, 4, 5, 6, 7] });
  await p.rodar(alto);
  await p.segundos(3);
  await p.foto('8-feira-com-8');
  console.log('erros', p.erros.length);
}
