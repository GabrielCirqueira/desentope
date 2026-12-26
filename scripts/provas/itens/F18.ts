import type { Palco } from '../../comum/palco.ts';

const BASE = { limpo: 100, areas: 8, niveis: { size: 3 }, consertos: [0] };
const ACHADO =
  "(s) => { s.finale = { etapa: 'done', segundos: 0 }; s.reabertura.cachorroAchado = true; s.reabertura.pedido = { ...s.reabertura.pedido, nextAt: 1e9 }; }";
const ir = (x: number, z: number, giro: number, inclinacao = 0) =>
  `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: ${x}, z: ${z}, giro: ${giro}, inclinacao: ${inclinacao} }); Object.assign(s.jogadorAnterior, s.jogador); })()`;
/** Olha para o bicho; com `metros`, também chega a essa distância dele. */
const olhar = (bicho: 'dog' | 'cat', inclinacao: number, metros = 0) => `(() => {
  const s = window.__palco.estado;
  const alvo = s.bichos.${bicho};
  let dx = alvo.x - s.jogador.x;
  let dz = alvo.z - s.jogador.z;
  const longe = Math.hypot(dx, dz) || 1;
  if (${metros} > 0) Object.assign(s.jogador, { x: alvo.x - (dx / longe) * ${metros}, z: alvo.z - (dz / longe) * ${metros} });
  Object.assign(s.jogador, { giro: Math.atan2(-dx, -dz), inclinacao: ${inclinacao} });
  Object.assign(s.jogadorAnterior, s.jogador);
})()`;
const cao =
  'JSON.stringify(s.bichos.dog, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v))';
const gato =
  'JSON.stringify(s.bichos.cat, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v))';

export default async function prova(p: Palco): Promise<void> {
  await p.montar(BASE, ACHADO);
  await p.rodar(ir(-4, 16, 0, 0));
  await p.segurar('KeyW');
  await p.segundos(2.2);
  await p.soltar('KeyW');
  await p.rodar(olhar('dog', -0.3));
  await p.passo(8);
  console.log('seguindo', await p.estado(cao));
  await p.foto('1-seguindo');

  await p.segundos(2.5);
  // De lado, para se ver que está sentado.
  await p.rodar(
    `(() => { const s = window.__palco.estado; const d = s.bichos.dog; const x = d.x + Math.cos(d.virado) * 2; const z = d.z - Math.sin(d.virado) * 2; Object.assign(s.jogador, { x, z, giro: Math.atan2(x - d.x, z - d.z), inclinacao: -0.5 }); Object.assign(s.jogadorAnterior, s.jogador); })()`,
  );
  await p.segundos(0.3);
  console.log('sentado', await p.estado(cao));
  await p.foto('2-sentado');

  await p.rodar(olhar('dog', -0.62, 1.4));
  await p.segurar('KeyE');
  await p.passo(4);
  await p.soltar('KeyE');
  await p.segundos(0.6);
  console.log('carinho', await p.estado(cao));
  await p.foto('4-carinho');

  // Sujo: há raros escondidos por perto.
  await p.montar({ dinheiro: 0 }, '(s) => { s.reabertura.cachorroAchado = true; }');
  await p.segundos(0.7);
  await p.rodar(olhar('dog', -0.35, 2.6));
  await p.passo(2);
  console.log('apontando', await p.estado(cao));
  await p.foto('3-apontando');

  await p.montar(BASE, ACHADO);
  await p.rodar(ir(-10, 8.5, Math.PI / 2, -0.4));
  await p.segundos(1.5);
  await p.rodar(olhar('cat', -0.6, 2));
  await p.passo(2);
  console.log('dormindo', await p.estado(gato));
  await p.foto('5-gato-dormindo');

  await p.rodar(olhar('cat', -0.25, 6));
  await p.segurar('ShiftLeft');
  await p.segurar('KeyW');
  await p.ate('s.bichos.cat.fugindo', 180);
  await p.soltar('KeyW');
  await p.soltar('ShiftLeft');
  await p.segundos(0.35);
  await p.rodar(olhar('cat', -0.25));
  await p.passo(2);
  console.log('fugindo', await p.estado(gato));
  await p.foto('6-gato-fugindo');

  await regioesEOpcao(p);
}

async function regioesEOpcao(p: Palco): Promise<void> {
  await p.montar({ ...BASE, regiao: 'park', areas: 4, consertos: [] }, ACHADO);
  await p.rodar(ir(0, 18, 0, 0));
  await p.segurar('KeyW');
  await p.segundos(1.6);
  await p.soltar('KeyW');
  await p.rodar(olhar('dog', -0.35));
  await p.passo(8);
  console.log('parque', await p.estado(cao));
  await p.foto('7-no-parque');

  await p.montar({ ...BASE, regiao: 'market', areas: 4, consertos: [] }, ACHADO);
  await p.rodar(ir(0, 14, 0, 0));
  await p.segurar('KeyS');
  await p.segundos(1);
  await p.soltar('KeyS');
  await p.rodar(olhar('dog', -0.4, 2.4));
  await p.passo(8);
  console.log('feira', await p.estado(cao));
  await p.foto('8-na-feira');

  // A opção desligada: ele deixa de seguir e volta para o lado do Léo.
  await p.montar(BASE, ACHADO);
  await p.segundos(0.5);
  console.log('antes de desligar', await p.estado(cao));
  await p.rodar('window.__palco.jogo.definirCompanhiaDoCachorro(false)');
  await p.segundos(0.5);
  console.log('desligado', await p.estado(cao), await p.estado('s.bichos.companhia'));
  await p.tecla('Escape');
  await p.rodar(
    "[...document.querySelectorAll('button')].find((b) => /op[çc][õo]es/i.test(b.textContent))?.click()",
  );
  await p.passo(2);
  await p.rodar(
    "[...document.querySelectorAll('button')].find((b) => b.textContent.trim().toLowerCase() === 'jogo')?.click()",
  );
  await p.passo(2);
  await p.foto('9-opcao');
}
