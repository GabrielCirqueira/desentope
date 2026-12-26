// Comprar melhorias: preço, limite e efeito.
import {
  type IdDaMelhoria,
  MELHORIAS,
  MELHORIAS_COM_NIVEIS_DA_REGIAO,
  NIVEIS_DA_MELHORIA_POR_REGIAO,
  TAMANHO_ATRASADO,
} from '#configuracao/comercio/melhorias';
import { pegarFerramenta } from '#regras/comercio/numeros-das-melhorias';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Preço para sair de `level` e chegar ao seguinte. */
export function pegarCustoDaMelhoria(id: IdDaMelhoria, nivel: number): number {
  const { custoDaBase, crescimentoDoCusto } = MELHORIAS[id];
  const atrasado = id === 'size' ? Math.max(0, nivel - TAMANHO_ATRASADO.depoisNivel) : 0;
  return Math.round(
    custoDaBase *
      crescimentoDoCusto ** (nivel - atrasado) *
      TAMANHO_ATRASADO.crescimentoDoCusto ** atrasado,
  );
}

/** O nível mais alto que dá para comprar agora: a feira e o parque liberam 5 níveis cada. */
export function limiteDaMelhoria(estado: EstadoDoJogo, id: IdDaMelhoria): number {
  if (!MELHORIAS_COM_NIVEIS_DA_REGIAO.includes(id)) return MELHORIAS[id].nivelMaximo;
  const aberto = ['market', 'park'].filter((regiao) =>
    estado.regioesAbertas.includes(regiao as never),
  );
  const preso = 2 - aberto.length;
  return MELHORIAS[id].nivelMaximo - preso * NIVEIS_DA_MELHORIA_POR_REGIAO;
}

/** O último nível da praça: é ele que vale para a conquista de levar uma melhoria ao máximo. */
export const limiteDaPraca = (id: IdDaMelhoria): number =>
  MELHORIAS[id].nivelMaximo -
  (MELHORIAS_COM_NIVEIS_DA_REGIAO.includes(id) ? 2 * NIVEIS_DA_MELHORIA_POR_REGIAO : 0);

export function podeComprar(estado: EstadoDoJogo, id: IdDaMelhoria): boolean {
  const nivel = estado.niveis[id];
  return nivel < limiteDaMelhoria(estado, id) && estado.dinheiro >= pegarCustoDaMelhoria(id, nivel);
}

export function comprarMelhoria(
  estado: EstadoDoJogo,
  id: IdDaMelhoria,
  eventos: EventoDoJogo[],
): void {
  if (!podeComprar(estado, id)) return;
  const ferramentaAntes = pegarFerramenta(estado.niveis.strength);
  estado.dinheiro -= pegarCustoDaMelhoria(id, estado.niveis[id]);
  estado.niveis[id] += 1;
  eventos.push({ type: 'melhoriaComprada', melhoria: id, nivel: estado.niveis[id] });
  const ferramenta = pegarFerramenta(estado.niveis.strength);
  if (ferramenta !== ferramentaAntes) eventos.push({ type: 'ferramentaTrocada', ferramenta });
}
