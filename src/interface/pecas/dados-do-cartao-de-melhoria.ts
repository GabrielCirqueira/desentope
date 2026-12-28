// O que o cartão de uma melhoria mostra.
import type { IdDaMelhoria } from '#configuracao/comercio/melhorias';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { formatarDinheiro } from '#interface/pecas/formatar';
import { limiteDaMelhoria, pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { type Numeros, pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

export interface ModeloDoCartao {
  situacao: 'available' | 'expensive' | 'maxed';
  nivel: number;
  nivelMaximo: number;
  /** O nome da ferramenta, só no Tamanho. */
  ferramenta: string;
  /** O antes e o depois do cartão rápido; no máximo, só o que vale agora. */
  mudanca: readonly [string] | readonly [string, string];
  /** A frase do cartão da banca. */
  descricao: string;
  acao: string;
}

const metros = (nivel: number): string =>
  t('card.meters', {
    valor: (FERRAMENTAS_DO_CHAO[nivel]?.larguraEmMetros ?? 0).toFixed(2).replace('.', ','),
  });

const VALORES: Record<IdDaMelhoria, (numeros: Numeros, nivel: number) => string> = {
  size: (_numeros, nivel) => metros(nivel),
  strength: () => '',
  speed: (numeros) =>
    t('card.speed', { valor: numeros.caminhadaEmMetrosPorSegundo.toFixed(1).replace('.', ',') }),
  backpack: (numeros) => String(numeros.capacidade),
};

/** O que vale agora e, se ainda sobe, o que passa a valer. */
function valores(
  estado: EstadoDoJogo,
  id: IdDaMelhoria,
  noMaximo: boolean,
): ModeloDoCartao['mudanca'] {
  const formatar = VALORES[id];
  const agora = formatar(pegarNumeros(estado.niveis), estado.niveis[id]);
  if (noMaximo) return [agora];
  const niveis = { ...estado.niveis, [id]: estado.niveis[id] + 1 };
  return [agora, formatar(pegarNumeros(niveis), niveis[id])];
}

function textos(id: IdDaMelhoria, [agora, proximo]: ModeloDoCartao['mudanca']) {
  if (id === 'strength') {
    const texto = t('card.strength');
    return { mudanca: [texto] as const, descricao: texto };
  }
  if (id === 'speed') {
    const mudanca = proximo === undefined ? ([agora] as const) : ([agora, proximo] as const);
    return { mudanca, descricao: t('card.speedText') };
  }
  if (proximo === undefined) {
    const texto = t(`card.${id}.now`, { agora });
    return { mudanca: [id === 'size' ? agora : texto] as const, descricao: texto };
  }
  const mudanca =
    id === 'size'
      ? ([agora, proximo] as const)
      : ([agora, t('card.pieces', { valor: proximo })] as const);
  return { mudanca, descricao: t(`card.${id}.change`, { agora, proximo }) };
}

/** O que o cartão mostra. A conta é toda das regras. */
export function pegarModeloDoCartao(estado: EstadoDoJogo, id: IdDaMelhoria): ModeloDoCartao {
  const nivel = estado.niveis[id];
  const nivelMaximo = limiteDaMelhoria(estado, id);
  const noMaximo = nivel >= nivelMaximo;
  const tipo = FERRAMENTAS_DO_CHAO[Math.min(nivel, FERRAMENTAS_DO_CHAO.length - 1)]?.tipo;
  const ferramenta = id === 'size' && tipo ? t(`floorTool.${tipo}`) : '';
  const base = { nivel, nivelMaximo, ferramenta, ...textos(id, valores(estado, id, noMaximo)) };
  if (noMaximo) return { ...base, situacao: 'maxed', acao: t('shop.max') };
  const custo = pegarCustoDaMelhoria(id, nivel, estado.versaoDoMapa);
  if (estado.dinheiro < custo) {
    const acao = t('shop.missing', { valor: formatarDinheiro(custo - estado.dinheiro) });
    return { ...base, situacao: 'expensive', acao };
  }
  return {
    ...base,
    situacao: 'available',
    acao: t('shop.buy', { valor: formatarDinheiro(custo) }),
  };
}
