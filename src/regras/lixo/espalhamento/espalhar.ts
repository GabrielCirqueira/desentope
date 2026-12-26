// Sorteia onde cada lixo fica, pela semente da partida.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  MODELOS_DO_MONTE_DA_FEIRA,
  MODELOS_DO_SOLTO_DA_FEIRA,
} from '#configuracao/feira/areas-da-feira';
import { COMECO_DO_JOGADOR } from '#configuracao/jogador/corpo';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import {
  CAMINHO_DO_COMECO,
  COLOCACAO,
  COMECO_LIMPO,
  MARGEM_DA_BORDA_EM_METROS,
  MODELO_DO_RALO,
  MODELOS_BOIANDO,
  MODELOS_DA_SUJEIRA,
  MODELOS_DO_GRANDE,
  MODELOS_DO_GRANDE_DA_FEIRA,
  MODELOS_DO_GRANDE_DO_PARQUE,
  MODELOS_DO_MONTE,
  MODELOS_DO_SOLTO,
  RAIO_DO_ALVO_EM_METROS,
} from '#configuracao/lixo/espalhamento';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import {
  acharPontos,
  ehAlcancavel,
  type Lugar,
  type Ponto,
  pontoDaEntrada,
  pontosDoAcesso,
} from '#regras/lixo/espalhamento/lugares';
import { acrescentarLatinhasAdormecidas } from '#regras/objetos-grandes/latinhas-da-maquina';
import { sorteioEm } from '#regras/partida/sorteio';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

function criarSorteio(semente: number): () => number {
  let indice = 0;
  return () => sorteioEm(semente, indice++);
}

/** O modelo de uma tabela por material: o principal, ou o segundo em parte dos casos. */
/**
 * O objeto grande da vez. Nas regiões de fora nenhum aparece mais de `bigMaxPerRegion` vezes:
 * passou do limite, sorteia entre os que ainda cabem. A praça sorteia como sempre.
 */
function escolherGrande(contexto: Contexto, alvo: Alvo): NomeDoModelo {
  const tabela = tabelaDoGrande(contexto.dados.id);
  const sorteado = escolherModelo(tabela, contexto, alvo);
  if (!contexto.dados.gate) return sorteado;
  const usado = contexto.grandeUsado;
  const aberto = [...new Set(tabela.flat())].filter(
    (modelo) => (usado.get(modelo) ?? 0) < COLOCACAO.grandeMaximoPorRegiao,
  );
  const escolhido =
    (usado.get(sorteado) ?? 0) < COLOCACAO.grandeMaximoPorRegiao
      ? sorteado
      : escolha(aberto, contexto.sorteio);
  usado.set(escolhido, (usado.get(escolhido) ?? 0) + 1);
  return escolhido;
}

/** A tabela de objetos grandes da região: a praça tem a dela. */
function tabelaDoGrande(regiao: IdDaRegiao): readonly (readonly NomeDoModelo[])[] {
  if (regiao === 'market') return MODELOS_DO_GRANDE_DA_FEIRA;
  if (regiao === 'park') return MODELOS_DO_GRANDE_DO_PARQUE;
  return MODELOS_DO_GRANDE;
}

/** Sorteia o modelo e anota no alvo o material dele: o da área ou o segundo dela. */
function escolherModelo<T>(tabela: readonly (readonly T[])[], contexto: Contexto, alvo: Alvo): T {
  const segundo =
    contexto.second !== null && contexto.sorteio() < COLOCACAO.parteDoMaterialDoSegundo;
  const material = segundo ? (contexto.second ?? 0) : contexto.material;
  alvo.material = AREAS[material]?.id ?? alvo.material;
  return escolha(tabela[material] ?? [], contexto.sorteio);
}

const escolha = <T>(lista: readonly T[], sorteio: () => number): T =>
  lista[Math.min(lista.length - 1, Math.floor(sorteio() * lista.length))] as T;

function distanciaParaTrecho(p: Ponto, a: Ponto, b: Ponto): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (a.x + t * dx), p.z - (a.z + t * dz));
}

/** Na frente de quem começa não nasce monte nem objeto grande: a primeira faixa sai limpa. */
function comecoDosBlocos(dados: DadosDaRegiao, p: Ponto, raio: number): boolean {
  // Só a praça tem a faixa livre de quem começa; nas outras a pessoa chega pelo portão.
  if (dados.gate) return false;
  const { comprimentoEmMetros, meiaLarguraEmMetros } = COMECO_LIMPO;
  const paraFrenteX = -Math.sin(COMECO_DO_JOGADOR.giro);
  const paraFrenteZ = -Math.cos(COMECO_DO_JOGADOR.giro);
  const fim = {
    x: COMECO_DO_JOGADOR.x + paraFrenteX * comprimentoEmMetros,
    z: COMECO_DO_JOGADOR.z + paraFrenteZ * comprimentoEmMetros,
  };
  return distanciaParaTrecho(p, COMECO_DO_JOGADOR, fim) < meiaLarguraEmMetros + raio;
}

interface Contexto {
  dados: DadosDaRegiao;
  /** Qual lista de modelos a área usa: a do material dela (índice da praça). */
  material: number;
  /** O segundo material da área (30% dos modelos), ou nulo. */
  second: number | null;
  sorteio: () => number;
  /** Quantas vezes cada objeto grande já apareceu na região. */
  grandeUsado: Map<NomeDoModelo, number>;
  center: Ponto;
  drain: Ponto;
  /** Montes e objetos grandes já postos, que pedem distância uns dos outros. */
  pesado: Ponto[];
  colocado: Ponto[];
  caminho: readonly [Ponto, Ponto];
  espacamento: number;
  espacamentoDoRalo: number;
}

function pontoDoSorteio(contexto: Contexto, tipo: TipoDoAlvo): Ponto {
  const alcance = contexto.dados.meiaAreaEmMetros - MARGEM_DA_BORDA_EM_METROS[tipo];
  return {
    x: contexto.center.x + (contexto.sorteio() * 2 - 1) * alcance,
    z: contexto.center.z + (contexto.sorteio() * 2 - 1) * alcance,
  };
}

/** Cabe aqui, sem bater no cenário nem nos outros, e a pessoa alcança? */
function cabe(contexto: Contexto, p: Ponto, tipo: TipoDoAlvo): boolean {
  const { obstaculos, terreno } = contexto.dados;
  if (obstaculos.batidas(p.x, p.z) || terreno.alturaEm(p.x, p.z) !== 0) return false;
  const raio = RAIO_DO_ALVO_EM_METROS[tipo];
  // Os lados do monte ou do objeto também não podem entrar no cenário.
  if (tipo !== 'loose') {
    for (const [dx, dz] of [
      [raio, 0],
      [-raio, 0],
      [0, raio],
      [0, -raio],
    ] as const) {
      if (obstaculos.batidas(p.x + dx, p.z + dz)) return false;
    }
  }
  if (tipo !== 'loose' && tipo !== 'dirt' && comecoDosBlocos(contexto.dados, p, raio)) return false;
  if (
    distanciaParaTrecho(p, contexto.caminho[0], contexto.caminho[1]) <
    COLOCACAO.caminhoLimpoEmMetros
  )
    return false;
  if (Math.hypot(p.x - contexto.drain.x, p.z - contexto.drain.z) < raio + 0.6) return false;
  return ehAlcancavel(contexto.dados, p);
}

const separado = (lista: readonly Ponto[], p: Ponto, metros: number): boolean =>
  lista.every((outro) => Math.hypot(p.x - outro.x, p.z - outro.z) >= metros);

/** Monte ou objeto grande: espaçado dos outros, e as distâncias encolhem se não couber. */
function colocarPesado(contexto: Contexto, tipo: 'pile' | 'big'): Ponto {
  for (let arredondar = 0; arredondar < 12; arredondar++) {
    for (let i = 0; i < COLOCACAO.tentativas; i++) {
      const p = pontoDoSorteio(contexto, tipo);
      const longeDeRalo =
        Math.hypot(p.x - contexto.drain.x, p.z - contexto.drain.z) >= contexto.espacamentoDoRalo;
      if (
        longeDeRalo &&
        separado(contexto.pesado, p, contexto.espacamento) &&
        cabe(contexto, p, tipo)
      )
        return p;
    }
    contexto.espacamento *= COLOCACAO.fatorDoEncolhimento;
    contexto.espacamentoDoRalo *= COLOCACAO.fatorDoEncolhimento;
  }
  // Sem lugar com a folga pedida: aceita o primeiro que não bate em nada.
  for (let i = 0; i < COLOCACAO.tentativas * 5; i++) {
    const p = pontoDoSorteio(contexto, tipo);
    if (cabe(contexto, p, tipo)) return p;
  }
  return { ...contexto.center };
}

/** Sujeira e solto: só pedem para não pisar em monte, objeto grande e nos outros. */
function colocarLuz(contexto: Contexto, tipo: 'dirt' | 'loose'): Ponto {
  const vao = tipo === 'dirt' ? 0.9 : 0.4;
  for (let i = 0; i < COLOCACAO.tentativas * 5; i++) {
    const p = pontoDoSorteio(contexto, tipo);
    const limpo = contexto.pesado.every(
      (h) =>
        Math.hypot(p.x - h.x, p.z - h.z) >=
        RAIO_DO_ALVO_EM_METROS.pile + RAIO_DO_ALVO_EM_METROS[tipo],
    );
    if (limpo && separado(contexto.colocado, p, vao) && cabe(contexto, p, tipo)) return p;
  }
  return { ...contexto.center };
}

function definirAlvo(
  dados: DadosDaRegiao,
  alvo: Alvo,
  p: Ponto,
  modelo: NomeDoModelo,
  sorteio: () => number,
  extra: { y?: number; rotationY?: number; emPe?: boolean } = {},
): void {
  alvo.model = modelo;
  alvo.x = p.x;
  alvo.z = p.z;
  alvo.y = extra.y ?? dados.terreno.alturaEm(p.x, p.z) ?? 0;
  alvo.rotationY = extra.rotationY ?? sorteio() * 2 * Math.PI;
  alvo.emPe = extra.emPe ?? false;
  alvo.boias = alvo.tipo === 'loose' && MODELOS_BOIANDO.includes(modelo);
}

/** Pontos de um tipo de lugar de propósito, que a pessoa alcança. */
function pontosUtilizaveis(
  dados: DadosDaRegiao,
  pontos: readonly Lugar[],
  tipo: Lugar['tipo'],
): Lugar[] {
  return pontos.filter((ponto) => ponto.tipo === tipo && ehAlcancavel(dados, ponto));
}

function criarContexto(
  dados: DadosDaRegiao,
  area: number,
  sorteio: () => number,
  grandeUsado: Map<NomeDoModelo, number>,
): Contexto {
  const [cx, cz] = dados.centrosDaArea[area] ?? [0, 0];
  const centro = { x: cx, z: cz };
  const from = pontosDoAcesso(dados).reduce(
    (melhor, a) =>
      Math.hypot(a.x - cx, a.z - cz) < Math.hypot(melhor.x - cx, melhor.z - cz) ? a : melhor,
    pontoDaEntrada(dados),
  );
  const regras = dados.areas[area];
  const materialDe = (id: string | undefined): number => AREAS.findIndex((a) => a.id === id);
  return {
    dados,
    material: Math.max(0, materialDe(regras?.id)),
    second: regras?.second ? materialDe(regras.second) : null,
    sorteio,
    grandeUsado,
    center: centro,
    drain: centro,
    pesado: [],
    colocado: [],
    caminho: [from, centro],
    espacamento: COLOCACAO.espacamentoDoMonteEmMetros,
    espacamentoDoRalo: COLOCACAO.raloDoMonteEmMetros,
  };
}

/** Objetos grandes e depois montes: os maiores primeiro, para não faltar espaço. */
function colocarPesados(contexto: Contexto, grupo: AlvosDaArea, area: number): void {
  for (const grande of grupo.big) {
    const p = colocarPesado(contexto, 'big');
    contexto.pesado.push(p);
    definirAlvo(contexto.dados, grande, p, escolherGrande(contexto, grande), contexto.sorteio);
  }
  for (const [i, monte] of grupo.pile.entries()) {
    const p = colocarPesado(contexto, 'pile');
    contexto.pesado.push(p);
    // O monte misto entra uma vez por área, a partir da terceira.
    const misturado = i === 0 && !contexto.dados.gate && area >= COLOCACAO.misturadoDeArea;
    const montes = contexto.dados.id === 'market' ? MODELOS_DO_MONTE_DA_FEIRA : MODELOS_DO_MONTE;
    const modelo = misturado ? 'mixed' : escolherModelo(montes, contexto, monte);
    definirAlvo(contexto.dados, monte, p, modelo, contexto.sorteio);
  }
}

/** Sujeira: as primeiras em pé nos enfeites, as outras no chão. */
function colocarSujeira(contexto: Contexto, grupo: AlvosDaArea, pontos: readonly Lugar[]): void {
  const emPe = pontosUtilizaveis(contexto.dados, pontos, 'dirt');
  for (const [i, sujeira] of grupo.dirt.entries()) {
    const ponto = emPe[i];
    const p = ponto ?? colocarLuz(contexto, 'dirt');
    contexto.colocado.push(p);
    const modelo = escolherModelo(MODELOS_DA_SUJEIRA, contexto, sujeira);
    const extra = ponto ? { y: ponto.y, rotationY: ponto.rotationY ?? 0, emPe: true } : {};
    definirAlvo(contexto.dados, sujeira, p, modelo, contexto.sorteio, extra);
  }
}

/** O ponto `i` da fila à frente de quem começa (olhando para -z com o giro de partida). */
function comecarPontoDoCaminho(i: number, sorteio: () => number): Ponto {
  const { quantidade, inicioEmMetros, fimEmMetros, variacaoEmMetros } = CAMINHO_DO_COMECO;
  const adiante =
    inicioEmMetros + ((fimEmMetros - inicioEmMetros) * i) / Math.max(1, quantidade - 1);
  const lado = (sorteio() - 0.5) * 2 * variacaoEmMetros;
  return { x: COMECO_DO_JOGADOR.x + lado, z: COMECO_DO_JOGADOR.z - adiante };
}

/** Soltos: um quinto nos lugares de propósito, o resto espalhado. */
function colocarSolto(
  contexto: Contexto,
  grupo: AlvosDaArea,
  area: number,
  pontos: readonly Lugar[],
): void {
  const aoPontos = pontosUtilizaveis(contexto.dados, pontos, 'loose');
  const comPonto =
    aoPontos.length > 0 ? Math.floor(grupo.loose.length * COLOCACAO.parteDoPonto) : 0;
  const quantidadeDeCaminhos =
    !contexto.dados.gate && area === CAMINHO_DO_COMECO.area ? CAMINHO_DO_COMECO.quantidade : 0;
  const solta = contexto.dados.id === 'market' ? MODELOS_DO_SOLTO_DA_FEIRA : MODELOS_DO_SOLTO;
  for (const [i, alvo] of grupo.loose.entries()) {
    if (i < quantidadeDeCaminhos) {
      const p = comecarPontoDoCaminho(i, contexto.sorteio);
      contexto.colocado.push(p);
      definirAlvo(contexto.dados, alvo, p, escolherModelo(solta, contexto, alvo), contexto.sorteio);
      continue;
    }
    const ponto = i < comPonto ? escolha(aoPontos, contexto.sorteio) : null;
    // Vários no mesmo lugar ficam espalhados em volta dele.
    const p = ponto
      ? {
          x: ponto.x + (contexto.sorteio() - 0.5) * 0.8,
          z: ponto.z + (contexto.sorteio() - 0.5) * 0.8,
        }
      : colocarLuz(contexto, 'loose');
    contexto.colocado.push(p);
    const modelo = escolherModelo(solta, contexto, alvo);
    definirAlvo(contexto.dados, alvo, p, modelo, contexto.sorteio, ponto ? { y: ponto.y } : {});
  }
}

type AlvosDaArea = Record<TipoDoAlvo, Alvo[]>;

function agruparPorTipo(alvos: readonly Alvo[], area: number): AlvosDaArea {
  const grupo: AlvosDaArea = { loose: [], pile: [], big: [], dirt: [], drain: [] };
  for (const alvo of alvos) if (alvo.area === area) grupo[alvo.tipo].push(alvo);
  return grupo;
}

function colocarArea(
  dados: DadosDaRegiao,
  alvos: readonly Alvo[],
  area: number,
  pontos: readonly Lugar[],
  sorteio: () => number,
  grandeUsado: Map<NomeDoModelo, number>,
): void {
  const contexto = criarContexto(dados, area, sorteio, grandeUsado);
  const grupo = agruparPorTipo(alvos, area);
  for (const ralo of grupo.drain) {
    definirAlvo(dados, ralo, contexto.center, MODELO_DO_RALO, sorteio, { rotationY: 0 });
  }
  colocarPesados(contexto, grupo, area);
  colocarSujeira(contexto, grupo, pontos);
  colocarSolto(contexto, grupo, area, pontos);
}

/** Espalha todos os alvos da região. A mesma semente dá sempre a mesma região. */
export function colocarAlvos(dados: DadosDaRegiao, alvos: Alvo[], semente: number): void {
  const sorteio = criarSorteio(semente);
  const pontos = acharPontos(dados);
  const grandeUsado = new Map<NomeDoModelo, number>();
  for (const area of dados.areas.keys()) {
    colocarArea(dados, alvos, area, pontos[area] ?? [], sorteio, grandeUsado);
  }
  acrescentarLatinhasAdormecidas(alvos);
}
