// Confere o arquivo salvo antes de usar.
import { partidaDoArquivo } from '#plataforma/partida-salva/arquivo-para-estado';
import { converter, VERSAO_DO_SALVAMENTO } from '#plataforma/partida-salva/conversoes';
import { partidaParaArquivo } from '#plataforma/partida-salva/estado-para-arquivo';
import type { PartidaNoArquivo } from '#plataforma/partida-salva/formato';
import type { Retrato } from '#regras/partida/partida-salva';

/** Limites que vêm dos números do jogo; quem chama é que os conhece. */
export interface LimitesDoSalvamento {
  /** Peças de cada alvo no começo, na ordem do sorteio. */
  pecasDoAlvo: readonly number[];
  niveisMaximos: Readonly<Record<string, number>>;
  areasDaMochila: number;
  quantidadeDeAreas: number;
  idsDoRaro: readonly string[];
  idsDaAtividade: readonly string[];
  versaoDoMapa: number;
  /** As regiões do jogo, com a praça primeiro. */
  idsDaRegiao: readonly string[];
}

type Campos = Record<string, unknown>;

const ehObjeto = (valor: unknown): valor is Campos =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor);
const ehNumero = (valor: unknown): valor is number =>
  typeof valor === 'number' && Number.isFinite(valor);
const ehQuantidade = (valor: unknown, maximo = Number.MAX_SAFE_INTEGER): valor is number =>
  ehNumero(valor) && Number.isInteger(valor) && valor >= 0 && valor <= maximo;

function temAlvosValidos(
  { targets: alvos, moved: moveu }: Campos,
  limites: LimitesDoSalvamento,
): boolean {
  if (!Array.isArray(alvos) || !Array.isArray(moveu)) return false;
  if (alvos.length !== limites.pecasDoAlvo.length) return false;
  const alvosCertos = alvos.every(
    (entrada, indice) =>
      Array.isArray(entrada) &&
      (entrada.length === 2 || (entrada.length === 3 && ehNumero(entrada[2]))) &&
      ehQuantidade(entrada[0], limites.pecasDoAlvo[indice]) &&
      ehNumero(entrada[1]) &&
      entrada[1] >= 0,
  );
  const mexidosCertos = moveu.every(
    (entrada) =>
      Array.isArray(entrada) &&
      entrada.length === 4 &&
      ehQuantidade(entrada[0], limites.pecasDoAlvo.length - 1) &&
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

function temInventarioValido(dados: Campos, limites: LimitesDoSalvamento): boolean {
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
function temFerramentasValidas({ tools: ferramentas }: Campos): boolean {
  if (!ehObjeto(ferramentas) || !ehObjeto(ferramentas.levels)) return false;
  const { levels: niveis, held: segurado } = ferramentas;
  return (
    Object.values(niveis).every((valor) => ehQuantidade(valor, NIVEL_DA_FERRAMENTA_MAXIMA)) &&
    (segurado === null || typeof segurado === 'string')
  );
}

/** Consertos, lojas e chamado: ausente (partida antiga) vale; presente, tem de ter o formato. */
function temReaberturaValida({ revival: reabertura }: Campos): boolean {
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

/** A região atual e as guardadas: ausentes (partida antiga) valem; presentes, têm o formato. */
function temRegioesValidas(dados: Campos, limites: LimitesDoSalvamento): boolean {
  const {
    region: regiao,
    regionProgress: progressoDaRegiao,
    regionsOpen: regioesAbertas,
    regions: regioes,
  } = dados;
  if (
    regioesAbertas !== undefined &&
    !(
      Array.isArray(regioesAbertas) &&
      regioesAbertas.every((id) => limites.idsDaRegiao.includes(id as string))
    )
  )
    return false;
  if (regiao !== undefined && !limites.idsDaRegiao.includes(regiao as string)) return false;
  if (progressoDaRegiao !== undefined) {
    if (!ehObjeto(progressoDaRegiao)) return false;
    if (!Object.values(progressoDaRegiao).every((valor) => ehQuantidade(valor))) return false;
  }
  if (regioes === undefined) return true;
  if (!ehObjeto(regioes)) return false;
  return Object.entries(regioes).every(
    ([id, lugar]) =>
      limites.idsDaRegiao.includes(id) &&
      ehObjeto(lugar) &&
      Array.isArray(lugar.areas) &&
      Array.isArray(lugar.targets) &&
      typeof lugar.sludge === 'string' &&
      temReaberturaValida({ revival: lugar.revival }),
  );
}

function temRarosValidos(
  { raresFound: rarosAchados }: Campos,
  limites: LimitesDoSalvamento,
): boolean {
  if (!Array.isArray(rarosAchados)) return false;
  return rarosAchados.every((id) => limites.idsDoRaro.includes(id as string));
}

function temNumerosValidos({ stats: numeros }: Campos, limites: LimitesDoSalvamento): boolean {
  if (!ehObjeto(numeros) || !Array.isArray(numeros.layerEndSeconds)) return false;
  const { areaSeconds: areaEmSegundos, activitySeconds: atividadeEmSegundos } = numeros;
  if (!Array.isArray(areaEmSegundos) || !ehObjeto(atividadeEmSegundos)) return false;
  return (
    ehQuantidade(numeros.sales) &&
    ehNumero(numeros.walkedMeters) &&
    numeros.walkedMeters >= 0 &&
    numeros.layerEndSeconds.every(ehNumero) &&
    areaEmSegundos.length === limites.quantidadeDeAreas &&
    areaEmSegundos.every(ehNumero) &&
    limites.idsDaAtividade.every((id) => ehNumero(atividadeEmSegundos[id]))
  );
}

/** Os códigos guardados; o que não for texto é ignorado. */
export function interpretarConquistas(texto: string | null): string[] {
  try {
    const bruto: unknown = JSON.parse(texto ?? '[]');
    return Array.isArray(bruto) ? bruto.filter((codigo) => typeof codigo === 'string') : [];
  } catch (erro) {
    console.warn('Conquistas ilegíveis', erro);
    return [];
  }
}

/** O melhor tempo fica separado da partida: novo jogo não apaga. */
export function interpretarMelhorEmSegundos(texto: string | null): number | null {
  const valor = Number(texto ?? Number.NaN);
  return Number.isFinite(valor) && valor > 0 ? valor : null;
}

function temJogadorValido({ player: jogador, done: pronto }: Campos): boolean {
  if (!ehObjeto(jogador) || !ehObjeto(pronto)) return false;
  return (
    ['x', 'y', 'z', 'yaw', 'pitch'].every((chave) => ehNumero(jogador[chave])) &&
    Object.values(pronto).every((valor) => typeof valor === 'boolean')
  );
}

function ehRetrato(
  dados: Campos,
  limites: LimitesDoSalvamento,
): dados is Campos & PartidaNoArquivo {
  const { seed: semente, money: dinheiro, playSeconds: segundosJogados } = dados;
  return (
    ehQuantidade(semente) &&
    dados.mapVersion === limites.versaoDoMapa &&
    typeof dados.sludge === 'string' &&
    ehQuantidade(dinheiro) &&
    ehNumero(segundosJogados) &&
    segundosJogados >= 0 &&
    (dados.watered === undefined ||
      (Array.isArray(dados.watered) && dados.watered.every(ehQuantidade))) &&
    temAlvosValidos(dados, limites) &&
    temInventarioValido(dados, limites) &&
    temFerramentasValidas(dados) &&
    temReaberturaValida(dados) &&
    temRegioesValidas(dados, limites) &&
    temRarosValidos(dados, limites) &&
    ['none', 'plug', 'draining', 'done'].includes(dados.finaleStage as string) &&
    temNumerosValidos(dados, limites) &&
    temJogadorValido(dados)
  );
}

/** O maior nível de uma ferramenta de gari (o `TOOL_LEVEL_CAPS.park` de `config/tools.ts`). */
const NIVEL_DA_FERRAMENTA_MAXIMA = 20;

export function empacotarSalvamento(retrato: Retrato): string {
  return JSON.stringify({ version: VERSAO_DO_SALVAMENTO, ...partidaParaArquivo(retrato) });
}

/** O conteúdo é `unknown` até passar campo a campo. Devolve null se não servir. */
export function interpretarSalvamento(texto: string, limites: LimitesDoSalvamento): Retrato | null {
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch (erro) {
    console.warn('Arquivo de partida ilegível', erro);
    return null;
  }
  const dados = ehObjeto(bruto) ? converter(bruto) : null;
  if (!dados || !ehRetrato(dados, limites)) return null;
  return partidaDoArquivo(dados);
}
