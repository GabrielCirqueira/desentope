import type { Palco } from '../../comum/palco.ts';

/** Um controle de mentira: o navegador o vê como ligado, e o roteiro aperta os botões. */
export const inicio = `(() => {
  const pad = { connected: true, id: 'prova', index: 0, mapping: 'standard', axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  navigator.getGamepads = () => [pad];
  window.__pad = { pad,
    hold(i, on) { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; },
    stick(i, v) { pad.axes[i] = v; } };
})()`;

const espera = (ms: number): Promise<void> => new Promise((pronto) => setTimeout(pronto, ms));

/** O que os trechos usam: apertar um botão, ler a tela e anotar o resultado. */
function ferramentas(p: Palco) {
  const conferir = (nome: string, valeu: unknown): void => {
    console.log(`${valeu ? 'ok ' : 'NÃO'} ${nome}`);
  };
  const aperta = async (botao: number, passos = 2): Promise<void> => {
    await p.rodar(`window.__pad.hold(${botao}, true)`);
    await p.passo(passos);
    // As telas leem o controle no quadro do navegador.
    await espera(120);
    await p.rodar(`window.__pad.hold(${botao}, false)`);
    await p.passo(2);
    await espera(60);
  };
  const tela = () => p.rodar('window.__palco.telas.current()');
  const vai = (x: number, z: number, giro: number, inclinacao = -0.1): Promise<unknown> =>
    p.rodar(
      `for (const k of ['jogador', 'jogadorAnterior']) Object.assign(window.__palco.estado[k], { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); window.__palco.passo(10)`,
    );

  return { conferir, aperta, tela, vai };
}

type Ferramentas = ReturnType<typeof ferramentas>;

async function noJogo(p: Palco, { conferir, aperta, tela }: Ferramentas): Promise<void> {
  const tudo = { scrubber: 3, rake: 3, grabber: 3, shovel: 3, hook: 3, hose: 3 };
  await p.montar({ limpo: 60, dinheiro: 20_000, ferramentas: tudo });

  const antes = (await p.estado('({ x: s.jogador.x, z: s.jogador.z, giro: s.jogador.giro })')) as {
    x: number;
    z: number;
    giro: number;
  };
  await p.rodar('window.__pad.stick(1, -1); window.__pad.stick(2, 0.8)');
  await p.passo(40);
  await p.rodar('window.__pad.stick(1, 0); window.__pad.stick(2, 0)');
  const depois = (await p.estado(
    '({ x: s.jogador.x, z: s.jogador.z, giro: s.jogador.giro })',
  )) as typeof antes;
  conferir('alavanca esquerda anda', Math.hypot(depois.x - antes.x, depois.z - antes.z) > 0.5);
  conferir('alavanca direita olha', Math.abs(depois.giro - antes.giro) > 0.2);

  const mao = () => p.estado('s.ferramentas.segurado');
  const primeira = await mao();
  await aperta(5);
  const segunda = await mao();
  await aperta(4);
  conferir(`RB troca (${primeira} para ${segunda})`, primeira !== segunda);
  conferir('LB volta', (await mao()) === primeira);
  await aperta(3);
  conferir('Y põe as mãos', (await mao()) === 'hands');
  await aperta(3);

  await p.rodar(`(() => {
    const s = window.__palco.estado;
    const t = s.alvos.find((t) => t.tipo === 'pile' && t.pecasRestantes > 0);
    window.__alvo = t.indice;
    window.__palco.olharPara(t.indice, 2);
  })()`);
  const sujo = await p.estado(
    's.lodo.cells.reduce((n, c) => n + (c > 0 ? 1 : 0), 0) + s.alvos.reduce((n, t) => n + t.pecasRestantes, 0)',
  );
  await p.rodar('window.__pad.hold(7, true); window.__pad.stick(1, -0.6)');
  await p.passo(180);
  await espera(150);
  await p.foto('1-tela-com-os-botoes');
  await p.rodar('window.__pad.hold(7, false); window.__pad.stick(1, 0)');
  const limpo = await p.estado(
    's.lodo.cells.reduce((n, c) => n + (c > 0 ? 1 : 0), 0) + s.alvos.reduce((n, t) => n + t.pecasRestantes, 0)',
  );
  conferir('RT usa a ferramenta', Number(limpo) < Number(sujo));

  await aperta(8);
  conferir('Exibir abre o mapa', (await tela()) === 'map');
  await aperta(1);
  conferir('B fecha o mapa', (await tela()) === 'playing');
  await aperta(9);
  conferir('Menu pausa', (await tela()) === 'paused');
  await aperta(1);
  conferir('B volta ao jogo', (await tela()) === 'playing');
}

async function nosLugares(p: Palco, { conferir, aperta, tela, vai }: Ferramentas): Promise<void> {
  const loja = (await p.rodar(
    `(async () => (await import('#configuracao/jogador/pontos-de-uso')).INTERACTIONS.shop)()`,
  )) as { x: number; z: number };
  await vai(loja.x, loja.z + 2, 0);
  await aperta(2);
  conferir('X abre a barraca', (await tela()) === 'shop');
  await aperta(1);
  conferir('B fecha a barraca', (await tela()) === 'playing');

  await p.montar(
    { limpo: 100, dinheiro: 20_000 },
    "(s) => { s.finale = { etapa: 'done', segundos: 0 }; }",
  );
  const banco = (await p.rodar(
    `(async () => { const r = (await import('#configuracao/reabertura/consertos')).REPAIRS[0]; return { x: r.x, z: r.z }; })()`,
  )) as { x: number; z: number };
  await vai(banco.x, banco.z - 1, Math.PI);
  await p.rodar('window.__pad.hold(2, true)');
  await p.segundos(4);
  await p.rodar('window.__pad.hold(2, false)');
  conferir('segurar X conserta', await p.estado('s.reabertura.consertado[0] === true'));

  await p.montar({ regiao: 'market', limpo: 60, dinheiro: 20_000 });
  await p.rodar(`(() => { const s = window.__palco.estado;
    Object.assign(s.jogador, { x: 0, z: 6, giro: 0, inclinacao: -0.2 }); Object.assign(s.jogadorAnterior, s.jogador);
    Object.assign(s.carrinho, { x: 0, z: 4.8, segurado: false }); window.__palco.passo(5); })()`);
  await aperta(2);
  conferir('X pega o carrinho', await p.estado('s.carrinho.segurado'));
  await aperta(2);
  conferir('X solta o carrinho', !(await p.estado('s.carrinho.segurado')));

  await p.montar({ regiao: 'park', limpo: 99, dinheiro: 90_000, consertos: [...Array(21).keys()] });
  const brinquedo = (await p.rodar(`(async () => {
    const { dadosDaRegiao } = await import('#regras/regioes/dados-da-regiao');
    const r = dadosDaRegiao('park').consertos.find((r) => r.whole === 'swing');
    return { x: r.x, z: r.z };
  })()`)) as { x: number; z: number };
  for (const [dx, dz] of [
    [0, 1.2],
    [0, -1.2],
    [1.2, 0],
    [-1.2, 0],
  ] as const) {
    if (await p.estado('!!s.brinquedos.passeio')) break;
    await vai(brinquedo.x + dx, brinquedo.z + dz, Math.atan2(dx, dz));
    await aperta(2);
  }
  conferir(
    'X senta no balanço',
    await p.estado("s.brinquedos.passeio?.id.startsWith('swing') === true"),
  );
}

async function naAjuda(p: Palco, { conferir, aperta }: Ferramentas): Promise<void> {
  await p.rodar("window.__palco.telas.ir('paused'); window.__palco.telas.ir('help')");
  await espera(400);
  const abas = ['limpe', 'praca-viva', 'feira', 'parque'];
  for (const [i, nome] of abas.entries()) {
    if (i > 0) await aperta(5);
    await p.foto(`${i + 2}-ajuda-${nome}`);
  }
  await p.montar({ limpo: 20 });
  await p.rodar("window.__palco.telas.ir('paused'); window.__palco.telas.ir('help')");
  const vistas = await p.rodar(
    "document.querySelectorAll('.ajuda-paginas .aba:not([hidden])').length",
  );
  conferir('sem abrir a feira e o parque, só duas páginas', vistas === 2);
}

export default async function prova(p: Palco): Promise<void> {
  const com = ferramentas(p);
  await noJogo(p, com);
  await nosLugares(p, com);
  await naAjuda(p, com);
  console.log(`erros ${p.erros.length}`);
}
