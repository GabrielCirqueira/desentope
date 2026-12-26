import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  const andar = (quadros: number) =>
    p.rodar(`(() => { for (let i = 0; i < ${quadros}; i++) window.__palco.passo(1); })()`);
  const bueiro = () =>
    p.rodar(
      `(() => { const s = window.__palco.estado; s.finale = { etapa: 'draining', segundos: 14.9 }; })()`,
    );
  /** Feira e parque limpos; com `perfeita`, tudo consertado e aberto nas três. */
  const outras = (perfeita: boolean) =>
    p.rodar(`(async () => {
      const { entrarRegiao } = await import('#regras/regioes/regioes');
      const s = window.__palco.estado;
      s.regioesAbertas = ['market', 'park'];
      const pronta = () => {
        for (const area of s.areas) { area.done = true; area.alvosRestantes = 0; }
        if (${perfeita}) {
          s.reabertura.consertado = Array.from({ length: 24 }, () => true);
          s.reabertura.shopOpen = Array.from({ length: 8 }, () => true);
        }
      };
      pronta();
      for (const id of ['market', 'park']) { entrarRegiao(s, id, true); pronta(); s.brinquedos.anunciado.push(id); }
      entrarRegiao(s, 'plaza', true);
    })()`);

  // A faixa de cada região, com o antes e o depois dela.
  await p.montar({ limpo: 100, areas: 8, semente: 1 });
  await bueiro();
  await andar(30);
  await p.foto('1-faixa-praca');
  for (const [nome, regiao, areas] of [
    ['2-faixa-feira', 'market', 6],
    ['3-faixa-parque', 'park', 5],
  ] as const) {
    await p.montar({ regiao, limpo: 100, areas, semente: 1 });
    // Sem o bueiro puxado a cidade ainda não fecha: sobra só a faixa da região.
    await p.rodar(
      `(() => { const s = window.__palco.estado; s.finale = { etapa: 'none', segundos: 0 }; s.terminado = false; s.brinquedos.anunciado = []; for (const area of s.areas) area.done = true; })()`,
    );
    await andar(30);
    await p.foto(nome);
  }

  // As três limpas: o bueiro é o que falta.
  await p.montar({ limpo: 100, areas: 8, semente: 1 });
  await outras(true);
  await p.rodar(`document.querySelector('.faixa-foto').hidden = true`);
  await bueiro();
  await andar(120);
  await p.foto('4-festa-na-fonte');
  await p.rodar(
    `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { z: s.jogador.z + 5, inclinacao: 0.35 }); Object.assign(s.jogadorAnterior, s.jogador); })()`,
  );
  await andar(40);
  await p.foto('5-fogos');
  console.log(
    'festa',
    await p.rodar(
      'JSON.stringify([window.__palco.estado.terminado, window.__palco.estado.cidadePerfeita])',
    ),
  );
  await andar(500);
  await p.segundos(5);
  await p.foto('6-tela-final');
  await p.rodar(`document.querySelectorAll('.resultado-par')[1]?.click()`);
  await p.foto('7-tela-final-par-da-feira');
  await p.rodar(`document.querySelector('.resultado-passear').click()`);
  await p.rodar(
    `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: 8, z: 8, giro: 1.2, inclinacao: -0.05 }); Object.assign(s.jogadorAnterior, s.jogador); })()`,
  );
  await andar(60);
  await p.foto('8-andando-depois');
  await p.rodar(`(async () => {
    const { dadosDaRegiao } = await import('#regras/regioes/dados-da-regiao');
    const s = window.__palco.estado;
    const shelf = window.__palco.desenho.scene.getObjectByName('shelf');
    const x = shelf.position.x, z = shelf.position.z, turn = shelf.rotation.y;
    Object.assign(s.jogador, { x: x + Math.sin(turn) * 5, z: z + Math.cos(turn) * 5, giro: turn, inclinacao: 0.12 });
    Object.assign(s.jogadorAnterior, s.jogador);
  })()`);
  await andar(30);
  await p.foto('9-trofeu-na-prateleira');
  console.log('erros', p.erros.length, p.erros.slice(0, 3));
}
