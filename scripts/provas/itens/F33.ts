import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({ regiao: 'park', limpo: 100, areas: 5, dinheiro: 1_000_000, semente: 1 });
  // Diante da primeira cova de árvore, a 2 m, com adubo de sobra.
  const cova = await p.rodar(`(async () => {
    const { dadosDaRegiao } = await import('#regras/regioes/dados-da-regiao');
    const s = window.__palco.estado;
    s.reabertura.compost = 100000;
    s.finale = { etapa: 'done', segundos: 0 };
    const i = dadosDaRegiao('park').consertos.findIndex((r) => r.idDoLugar === 'tree-1');
    const r = dadosDaRegiao('park').consertos[i];
    const dir = r.z < 0 ? 1 : -1;
    Object.assign(s.jogador, { x: r.x, z: r.z + 2.3 * dir, giro: dir > 0 ? 0 : Math.PI, inclinacao: -0.1 });
    Object.assign(s.jogadorAnterior, s.jogador);
    return i;
  })()`);
  await p.segundos(1);
  await p.foto('1-cova');
  await p.segurar('KeyE');
  const andar = (quadros: number) =>
    p.rodar(`(() => { for (let i = 0; i < ${quadros}; i++) window.__palco.passo(1); })()`);
  await andar(41);
  await p.foto('2-pa-cravando');
  await andar(21);
  await p.soltar('KeyE');
  await andar(15);
  await p.foto('3-tronco');
  await andar(30);
  await p.foto('4-subindo');
  await andar(40);
  await p.foto('5-copa-passando');
  // Olha um pouco para cima para ver a árvore toda, e para trás.
  await p.rodar(
    `(() => { const s = window.__palco.estado; const d = Math.cos(s.jogador.giro) > 0 ? 1 : -1; s.jogador.z += 2.5 * d; s.jogador.inclinacao = 0.02; Object.assign(s.jogadorAnterior, s.jogador); })()`,
  );
  await andar(60);
  await p.foto('6-pronta-com-gramado');
  // Rega: o mesmo que o jato faz.
  await p.rodar(`(() => { window.__palco.estado.rega.regado[${cova as number}] = true; })()`);
  await andar(60);
  await p.foto('7-regada-maior');
  // Salva e abre pelo caminho de verdade.
  const salvo = await p.rodar(`(async () => {
    const snap = await import('#regras/partida/partida-salva');
    const { empacotarSalvamento, interpretarSalvamento } = await import('#plataforma/partida-salva/conferir');
    const s = window.__palco.estado;
    const copia = snap.restaurarEstado(JSON.parse(JSON.stringify(snap.tirarRetrato(s))));
    window.__palco.jogo.carregar(copia);
    window.__palco.passo(1);
    return JSON.stringify(window.__palco.estado.rega.regado) + ' região ' + window.__palco.estado.regiao;
  })()`);
  console.log('depois de abrir:', salvo);
  await andar(60);
  await p.foto('8-depois-de-abrir');
  console.log('erros', p.erros.length);
}
