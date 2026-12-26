import type { Palco } from '../../comum/palco.ts';

const BASE = {
  limpo: 100,
  areas: 8,
  lojas: [0, 1, 2, 3, 4, 5, 6],
  consertos: [0, 1, 2, 3, 4, 5, 6, 7],
  dinheiro: 1_000_000,
};
/** Diante da porta da última loja. */
const NA_PORTA = `(s) => { const x = 23.4, z = 4; s.finale = { etapa: 'done', segundos: 0 }; Object.assign(s.jogador, { x, z, giro: -Math.PI / 2, inclinacao: 0 }); Object.assign(s.jogadorAnterior, s.jogador); }`;
const VER_FONTE = `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: 15.5, z: 3.5, giro: Math.PI, inclinacao: 0.08 }); Object.assign(s.jogadorAnterior, s.jogador); })()`;
/** Um quadro de cada vez, com o relógio de verdade, esperando a placa. Devolve o pior em ms. */
const medir = (passos: number) =>
  `(() => { let worst = 0; const all = []; for (let i = 0; i < ${passos}; i++) { const t = window.__palco.medirAgora(); window.__palco.passo(1); window.__sync?.(); const ms = window.__palco.medirAgora() - t; all.push(ms); worst = Math.max(worst, ms); } all.sort((a, b) => a - b); return [all[all.length >> 1].toFixed(1), worst.toFixed(1)].join(' / '); })()`;

export default async function prova(p: Palco): Promise<void> {
  await p.montar(BASE, NA_PORTA);
  // Olha a fonte antes, como quem já andou por ali: a primeira olhada carrega a vista.
  await p.rodar(VER_FONTE);
  await p.segundos(1);
  await p.rodar(
    `(() => { const s = window.__palco.estado; Object.assign(s.jogador, { x: 23.4, z: 4, giro: -Math.PI / 2, inclinacao: 0 }); Object.assign(s.jogadorAnterior, s.jogador); })()`,
  );
  // O E segurado na porta da última loja, até ela abrir.
  await p.segurar('KeyE');
  const abriu = await p.ate('(s.reabertura.festaEmSegundos ?? 0) > 0', 1200);
  await p.soltar('KeyE');
  console.log(
    'abriu pela porta',
    abriu,
    await p.estado('s.reabertura.shopOpen.filter(Boolean).length'),
  );
  await p.rodar(VER_FONTE);
  let antes = 0;
  for (const segundo of [1, 4, 8, 15]) {
    console.log(
      `até o segundo ${segundo}: mediana / pior ms`,
      await p.rodar(medir((segundo - antes) * 60)),
    );
    antes = segundo;
    await p.foto(`${segundo}-segundo`);
  }
}
