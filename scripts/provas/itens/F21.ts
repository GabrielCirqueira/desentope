import type { Palco } from '../../comum/palco.ts';

const PEDIDO = `(s) => { s.segundosJogados = 900; s.reabertura.pedidosProntos = 3; Object.assign(s.reabertura.pedido, { etapa: 'accepted', regra: 3, mandante: 'jorge', premioEmDinheiro: 120, proximaOfertaEmSegundos: 1e9 }); }`;
const loja = (nome: string) =>
  `[...document.querySelectorAll('.mapa-loja')].find((b) => b.textContent === '${nome}').dispatchEvent(new Event('mouseenter'))`;

export default async function prova(p: Palco): Promise<void> {
  // A praça no meio: 4 áreas limpas, lojas abertas, liberadas e fechadas, e alguém pedindo.
  const meio = { areas: 4, lojas: [0, 1], consertos: [0, 3], dinheiro: 2000 };
  await p.montar(meio, PEDIDO);
  await p.tecla('KeyM');
  await p.segundos(0.3);
  await p.foto('1-praca-no-meio');

  await p.rodar(loja('Sorveteria'));
  await p.foto('2-mouse-na-loja');

  await p.montar({ areas: 5, lojas: [0, 1, 2, 3, 4], consertos: [0, 1, 3] }, PEDIDO);
  await p.tecla('KeyM');
  await p.segundos(0.3);
  await p.rodar(loja('Livraria'));
  await p.foto('3-livraria-aberta');

  // A cidade: feira e parque abertos, visto da feira.
  await p.montar({ regiao: 'market', areas: 2, consertos: [0, 1] });
  await p.rodar(
    "window.__palco.estado.regioesAbertas.includes('park') || window.__palco.estado.regioesAbertas.push('park')",
  );
  await p.tecla('KeyM');
  await p.segundos(0.3);
  await p.foto('4-cidade');
}
