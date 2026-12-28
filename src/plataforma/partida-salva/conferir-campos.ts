// Confere cada parte do arquivo salvo: se é número, lista e se cabe nos limites.

/** Limites que vêm dos números do jogo; quem chama é que os conhece. */
export interface LimitesDoSalvamento {
  /** Peças de cada alvo no começo, na ordem do sorteio. */
  /** Os alvos da praça em cada versão do mapa aceita. */
  pecasDoAlvoPorMapa: Readonly<Record<number, readonly number[]>>;
  niveisMaximos: Readonly<Record<string, number>>;
  areasDaMochila: number;
  quantidadeDeAreas: number;
  idsDoRaro: readonly string[];
  idsDaAtividade: readonly string[];
  /** As regiões do jogo, com a praça primeiro. */
  idsDaRegiao: readonly string[];
}

export type Campos = Record<string, unknown>;

export const ehObjeto = (valor: unknown): valor is Campos =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor);

export const ehNumero = (valor: unknown): valor is number =>
  typeof valor === 'number' && Number.isFinite(valor);

export const ehQuantidade = (valor: unknown, maximo = Number.MAX_SAFE_INTEGER): valor is number =>
  ehNumero(valor) && Number.isInteger(valor) && valor >= 0 && valor <= maximo;

/** Só quantidades. `every(ehQuantidade)` passaria a posição como máximo e recusaria listas certas. */
export const saoQuantidades = (valores: unknown): boolean =>
  Array.isArray(valores) && valores.every((valor) => ehQuantidade(valor));

export function temAlvosValidos(
  { targets: alvos, moved: moveu, mapVersion: mapa }: Campos,
  limites: LimitesDoSalvamento,
): boolean {
  if (!Array.isArray(alvos) || !Array.isArray(moveu)) return false;
  const pecas = limites.pecasDoAlvoPorMapa[mapa as number] ?? [];
  if (alvos.length !== pecas.length) return false;
  const alvosCertos = alvos.every(
    (entrada, indice) =>
      Array.isArray(entrada) &&
      (entrada.length === 2 || (entrada.length === 3 && ehNumero(entrada[2]))) &&
      ehQuantidade(entrada[0], pecas[indice]) &&
      ehNumero(entrada[1]) &&
      entrada[1] >= 0,
  );
  const mexidosCertos = moveu.every(
    (entrada) =>
      Array.isArray(entrada) &&
      entrada.length === 4 &&
      ehQuantidade(entrada[0], pecas.length - 1) &&
      entrada.slice(1).every(ehNumero),
  );
  return alvosCertos && mexidosCertos;
}

/** As folhas no rastelo: ausente (partida antiga) vale. */
function temCargaDoRasteloValido({ rakeLoad: cargaDoRastelo }: Campos): boolean {
  if (cargaDoRastelo === undefined) return true;
  if (!ehObjeto(cargaDoRastelo) || !Array.isArray(cargaDoRastelo.pieces)) return false;
  return cargaDoRastelo.pieces.every((quantidade) => ehQuantidade(quantidade));
}

/** O carrinho da feira: ausente (partida antiga) vale. */
function temCarrinhoValido({ cart: carrinho }: Campos, limites: LimitesDoSalvamento): boolean {
  if (carrinho === undefined) return true;
  if (!ehObjeto(carrinho) || !Array.isArray(carrinho.load)) return false;
  return (
    [carrinho.x, carrinho.z, carrinho.yaw].every(ehNumero) &&
    carrinho.load.length === limites.areasDaMochila &&
    carrinho.load.every((quantidade) => ehQuantidade(quantidade))
  );
}

export function temInventarioValido(dados: Campos, limites: LimitesDoSalvamento): boolean {
  const { levels: niveis, backpack: mochila } = dados;
  if (!ehObjeto(niveis) || !Array.isArray(mochila)) return false;
  return (
    Object.entries(limites.niveisMaximos).every(([id, maximo]) =>
      ehQuantidade(niveis[id], maximo),
    ) &&
    mochila.length === limites.areasDaMochila &&
    mochila.every((quantidade) => ehQuantidade(quantidade)) &&
    temCargaDoRasteloValido(dados) &&
    temCarrinhoValido(dados, limites)
  );
}

/** As ferramentas: nível de cada uma e qual está na mão (ou nenhuma). */
export function temFerramentasValidas({ tools: ferramentas }: Campos): boolean {
  if (!ehObjeto(ferramentas) || !ehObjeto(ferramentas.levels)) return false;
  const { levels: niveis, held: segurado } = ferramentas;
  return (
    Object.values(niveis).every((valor) => ehQuantidade(valor, NIVEL_DA_FERRAMENTA_MAXIMA)) &&
    (segurado === null || typeof segurado === 'string')
  );
}

/** Consertos, lojas e chamado: ausente (partida antiga) vale; presente, tem de ter o formato. */
export function temReaberturaValida({ revival: reabertura }: Campos): boolean {
  if (reabertura === undefined) return true;
  if (!ehObjeto(reabertura)) return false;
  const marcas = ['repaired', 'shopOpen', 'shopPaid'];
  return (
    marcas.every(
      (chave) =>
        Array.isArray(reabertura[chave]) && reabertura[chave].every((v) => typeof v === 'boolean'),
    ) &&
    ehObjeto(reabertura.request) &&
    ehNumero(reabertura.incomeRate)
  );
}

/** O maior nível de uma ferramenta de gari, com o parque aberto. */
const NIVEL_DA_FERRAMENTA_MAXIMA = 20;
