/** Cada entrada converte os dados da versão `n` para a `n + 1`. */
export type Conversoes = Readonly<
  Record<number, (dados: Record<string, unknown>) => Record<string, unknown>>
>;

export const VERSAO_DO_SALVAMENTO = 11;
/** Da 5 em diante há conversão; antes disso o jogo era outro. */
export const MAIS_ANTIGO_CONVERSIVEL = 5;

/** Os preços das duas melhorias que saíram, para devolver o que se pagou. */
const TIRADO = {
  price: { custo: 38, crescimento: 2.25 },
  boots: { custo: 46, crescimento: 3 },
} as const;
/** O nível máximo novo de cada uma que ficou. */
const MANTIDO = { strength: 18, speed: 8, backpack: 10 } as const;
const TAMANHO_MAXIMO = 9;

const nivel = (valor: unknown): number =>
  typeof valor === 'number' && valor > 0 ? Math.floor(valor) : 0;

function paraMelhoriasDoQuatro(dados: Record<string, unknown>): Record<string, unknown> {
  const antigo = (
    typeof dados.levels === 'object' && dados.levels !== null ? dados.levels : {}
  ) as Record<string, unknown>;
  let devolucao = 0;
  for (const [id, { custo, crescimento }] of Object.entries(TIRADO)) {
    for (let i = 0; i < nivel(antigo[id]); i++) devolucao += Math.round(custo * crescimento ** i);
  }
  const niveis = {
    size: Math.min(TAMANHO_MAXIMO, nivel(antigo.reach)),
    strength: Math.min(MANTIDO.strength, nivel(antigo.strength)),
    speed: Math.min(MANTIDO.speed, nivel(antigo.speed)),
    backpack: Math.min(MANTIDO.backpack, nivel(antigo.backpack)),
  };
  return { ...dados, levels: niveis, money: nivel(dados.money) + devolucao };
}

// Ao mudar o formato: suba SAVE_VERSION, escreva a conversão aqui.
// As versões 1 a 4 eram do jogo de um ponto só (camadas); não há equivalente na praça aberta, então
// ninguém as converte: quem abre uma delas recebe `status: 'old'` (platform/save-game).
export const CONVERSOES: Conversoes = {
  // 6: chegou o lodo. A partida antiga abre com a praça toda suja.
  5: (dados) => ({ ...dados, sludge: '' }),
  // 7: quatro melhorias. Alcance vira Tamanho; Preço e Botas voltam em dinheiro.
  6: paraMelhoriasDoQuatro,
  // 8: o lote 6 mudou a praça (área só fica pronta limpa, preços novos). Os dados são os mesmos; a
  // versão nova faz o aviso aparecer uma vez.
  7: (dados) => dados,
  // 9: chegaram as ferramentas de gari. Quem já tem partida ganha as cinco no nível 1, para
  // nenhum monte ficar preso, com o Escovão na mão (tópico 159).
  8: (dados) => ({
    ...dados,
    tools: {
      levels: { scrubber: 1, rake: 1, grabber: 1, shovel: 1, hook: 1, hose: 1 },
      held: 'scrubber',
    },
  }),
  // 10: chegaram consertos, lojas e chamados (lote 9). Quem já limpou uma área encontra a loja
  // liberada e os consertos prontos, e nada é dado de graça: o estado novo nasce do padrão.
  9: (dados) => dados,
  // 11: chegaram as regiões (lote 10). Sem os campos novos a partida abre na praça, sem perder nada.
  10: (dados) => dados,
};

/** Leva os dados até a versão atual, ou null se não houver caminho. */
export function converter(
  dados: Record<string, unknown>,
  alvo: number = VERSAO_DO_SALVAMENTO,
  conversoes: Conversoes = CONVERSOES,
): Record<string, unknown> | null {
  let versao = dados.version;
  let atual = dados;
  if (typeof versao !== 'number' || !Number.isInteger(versao) || versao > alvo) return null;
  while (typeof versao === 'number' && versao < alvo) {
    const passo = conversoes[versao];
    if (!passo) return null;
    atual = passo(atual);
    versao += 1;
  }
  return { ...atual, version: alvo };
}
