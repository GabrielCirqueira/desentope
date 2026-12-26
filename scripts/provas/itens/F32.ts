import type { Palco } from '../../comum/palco.ts';

export default async function prova(p: Palco): Promise<void> {
  await p.montar({ regiao: 'park', limpo: 0, areas: 0, dinheiro: 0, semente: 1 });
  // Um gramado aberto, sem lixo em cima, visto de perto.
  await p.rodar(`(() => {
    const s = window.__palco.estado;
    for (const t of s.alvos) if (Math.hypot(t.x - 12, t.z + 10) < 5) t.pecasRestantes = 0;
    Object.assign(s.jogador, { x: 12, z: -5.5, giro: 0, inclinacao: -0.55 });
    Object.assign(s.jogadorAnterior, s.jogador);
  })()`);
  await p.segundos(1);
  await p.foto('0-sujo');
  await p.rodar(`(async () => {
    const { limparCirculo } = await import('#regras/lodo/limpar-de-uma-vez');
    limparCirculo(window.__palco.estado.lodo, 12, -9.5, 1.9);
  })()`);
  let antes = 0;
  for (const [nome, segundo] of [
    ['1-segundo-0', 0.05],
    ['2-segundo-1', 1],
    ['3-segundo-2', 2],
    ['4-segundo-3', 3],
    ['5-segundo-4-e-meio', 4.5],
  ] as const) {
    const ate = Math.round(segundo * 60);
    await p.rodar(`(() => { for (let i = ${antes}; i < ${ate}; i++) window.__palco.passo(1); })()`);
    antes = ate;
    await p.foto(nome);
  }
  // O custo, com o relógio parado e um gramado grande recém-limpo na tela (o pior caso).
  const custo = await p.rodar(`(async () => {
    const { UNIFORMES_DO_LODO } = await import('#desenho/lodo/lodo');
    const { limparCirculo } = await import('#regras/lodo/limpar-de-uma-vez');
    limparCirculo(window.__palco.estado.lodo, 12, -11, 8);
    window.__palco.passo(1);
    const medir = () => { const t = window.__palco.medirAgora(); for (let i = 0; i < 100; i++) window.__palco.passo(0); return (window.__palco.medirAgora() - t) / 200; };
    medir();
    const dif = [], com = [];
    for (let v = 0; v < 15; v++) { const a = medir(); UNIFORMES_DO_LODO.uGrass.value = 0; const b = medir(); UNIFORMES_DO_LODO.uGrass.value = 1; com.push(a); dif.push(a - b); }
    const meio = (l) => l.sort((x, y) => x - y)[7];
    return 'quadro com a grama ' + meio(com).toFixed(3) + ' ms; custo da grama ' + meio(dif).toFixed(3) + ' ms (mediana de 15 pares)';
  })()`);
  console.log(custo as string);
  console.log('erros', p.erros.length);
}
