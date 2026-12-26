import type { Palco } from '../../comum/palco.ts';

const SECA = "s.finale = { etapa: 'done', segundos: 0 };";
const BASE = { limpo: 100, areas: 8, niveis: { size: 3 } };
// Dona Cida anda entre (-8,17) e (-14,17): um ciclo tem 63,33 s.
const tempo = (dentro: number) => `(s) => { ${SECA} s.segundosJogados = 63.3333 * 5 + ${dentro}; }`;
const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;

export default async function prova(p: Palco): Promise<void> {
  // Seu Jorge anda entre (20,5; 10) e (20,5; 0): ciclo de 72,22 s, adiantado 17 s.
  const jorge = (dentro: number) =>
    `(s) => { ${SECA} s.segundosJogados = 72.2222 * 5 - 17 + ${dentro}; s.reabertura.pedido = { ...s.reabertura.pedido, nextAt: 1e9 }; }`;
  await p.montar({ ...BASE, consertos: [3] }, jorge(29));
  await p.rodar(ir(17.2, 5.5, -Math.PI / 2 - 0.1, -0.1));
  await p.segundos(1);
  await p.foto('1-andando');

  await p.montar({ ...BASE, consertos: [3] }, jorge(4));
  await p.rodar(ir(20.4, 6.4, Math.PI, -0.04));
  await p.segundos(0.6);
  await p.foto('3-acenando');
  await p.segundos(5);
  await p.foto('2-respirando-parado');
  await p.rodar(ir(18.6, 12, -0.75, -0.12));
  await p.segundos(0.4);
  await p.foto('6-olhando-para-a-pessoa');

  await p.rodar(ir(20.4, 6.4, Math.PI, 0.02));
  await p.rodar(
    "window.__palco.desenho.reagir({ type: 'areaCleared', area: 0 }, window.__palco.estado)",
  );
  await p.segundos(0.62);
  await p.foto('4-comemorando');

  // Chegando: o primeiro conserto traz o Seu Jorge, que vem andando do canto da rua.
  await p.montar({ ...BASE }, jorge(4));
  await p.rodar(ir(20.4, 8, Math.PI, -0.05));
  await p.segundos(0.3);
  await p.rodar('window.__palco.estado.reabertura.consertado[3] = true');
  await p.segundos(4.6);
  await p.foto('8-chegando-do-canto');

  await p.montar({ ...BASE, consertos: [1] }, `(s) => { ${SECA} }`);
  await p.rodar(ir(-13, 13.8, 0.85, -0.18));
  await p.segundos(1);
  await p.foto('5-sentados');

  // Todos os 8 de uma vez, chegando: mede o custo com e sem eles.
  await p.montar(
    { ...BASE, minutos: 6, consertos: [0, 1, 5], lojas: [0, 1, 2, 3, 4, 5, 6, 7] },
    tempo(4),
  );
  await p.rodar(ir(0, 4, Math.PI, 0.02));
  await p.segundos(1);
  await p.foto('7-a-praca-com-gente');
  const medir = `(async () => {
    const { view } = window.__palco;
    const crowd = view.scene.getObjectByName('crowd');
    const gl = document.querySelector('canvas').getContext('webgl2');
    const pixel = new Uint8Array(4);
    const volta = (ligado) => {
      crowd.visible = ligado;
      const vezes = [];
      for (let i = 0; i < 60; i++) {
        const t = window.__palco.medirAgora();
        view.render();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        vezes.push(window.__palco.medirAgora() - t);
      }
      vezes.sort((a, b) => a - b);
      return vezes[30];
    };
    const r = [];
    for (let k = 0; k < 9; k++) r.push([volta(true), volta(false)]);
    crowd.visible = true;
    let pecas = 0;
    crowd.children.forEach((m) => { if (m.visible) pecas++; });
    const pessoas = Math.round([...crowd.children].reduce((n, m) => n + m.count, 0) / (crowd.children.length / 4));
    const custo = r.map(([a, b]) => a - b).sort((a, b) => a - b)[4];
    return JSON.stringify({ pessoas, chamadas: pecas, custoMs: custo.toFixed(2) });
  })()`;
  console.log(await p.rodar(medir));
}
