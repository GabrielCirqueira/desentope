// O jogador automático: passa a ferramenta em faixas, puxa o que se puxa, vende quando enche e
// compra pelo E. Tudo pelo `step` de verdade; só o caminhar é um salto, com o tempo contado.

import {
  IDS_DAS_FERRAMENTAS_DE_GARI,
  type IdDaFerramentaDeGari,
} from '#configuracao/ferramentas/comum/ferramentas';
import { LODO } from '#configuracao/lodo/lodo';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import {
  carrinhoDisponivel,
  espacoDoCarrinho,
  estacionarCarrinhoNaPessoa,
  quantidadeDeCarrinhos,
} from '#regras/feira/carga-do-carrinho';
import {
  ferramentaNecessaria,
  pegarCustoDaFerramenta,
  possuiFerramenta,
  tiraDaFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import {
  espacoDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { assentarCidade } from '#regras/final/final';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarEspacoLivre, pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import { pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { temLodoEm } from '#regras/lodo/grade-do-lodo';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import { totalDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';
import { etapaDoConserto } from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { abrirRegiao, etapaDoPortao } from '#regras/regioes/portoes';
import { entrarRegiao } from '#regras/regioes/regioes';
import {
  colocarEm,
  ficarNaBarraca,
  ficarNaCacamba,
  ficarNoAlvo,
  ficarNoTampao,
} from '../apoio/parar-diante';
import { passo } from '../apoio/passo-vigiado';
import type { Strategy } from './estrategias';
import { reviverTudo, tentarTudoDeNovo } from './reabertura';
import { ordemDaArea, type Route } from './rotas';

export interface Corrida {
  totalEmSegundos: number;
  /** Momento em que cada área acabou. */
  fimDaAreaEmSegundos: number[];
  compraEmSegundos: number[];
  /** Quando apareceu algo novo: compra, área, região, conserto, loja ou pedido. */
  novidadesEmSegundos: number[];
  /** Quantas dessas coisas já tinham acontecido na última olhada. */
  quantidadeDeNovidades: number;
  /** Quando a pessoa pagou por algo: melhoria, ferramenta, conserto, loja ou portão. */
  pagoEmSegundos: number[];
  quantidadeDePagos: number;
  /** Segundos em cada atividade: `clean` (tirando lodo), `pass` (no limpo), `pile`, `big`, `drain`,
   * `sell`, `walk`, `finale`. */
  atividadeEmSegundos: Record<string, number>;
  /** O mesmo, área por área. */
  areaEmSegundos: Record<string, number>[];
  /** Quanto do dinheiro veio do lodo. */
  dinheiroDoLodo: number;
  /** Dinheiro gasto em consertos e lojas. */
  reaberturaGasta: number;
  /** Dinheiro gasto em melhorias. */
  compraGasta: number;
  /** O maior tempo seguido na mesma atividade (andar não interrompe). */
  maisLongoSequenciaEmSegundos: number;
  estado: EstadoDoJogo;
}

const USO: readonly Acao[] = [{ type: 'usar' }];
/** Passo do robô: a ferramenta apaga em linha, então não precisa de 60 por segundo. */
const PASSO_EM_SEGUNDOS = 0.1;
/** Mirar ou virar para o próximo ponto leva este tempo. */
const MIRA_EM_SEGUNDOS = 0.4;
/** Faixas entre um monte e outro: quem joga varia. */
const PISTAS_ENTRE_PUXADAS = 2;
/** Juntando para uma ferramenta, a melhoria tem de custar no máximo esta parte dela. */
const PARTE_BARATA = 0.25;
const SOBREPOSICAO_DA_PISTA = 0.9;
const PARTE_PRONTA = 0.01;
/** Olhando para o chão, a cabeça fica no ponto mais perto. */
/** Um alvo que não se resolve neste tempo fica para depois. */
const SEGUNDOS_ATE_DESISTIR = 90;
/** Segurar E na caçamba: desiste se a mochila não esvaziar. */
const SEGUNDOS_ATE_DESISTIR_DE_VENDER = 10;
/** Trocar de ferramenta leva um instante (aperta uma tecla e a mão sobe). */
const TROCA_DA_FERRAMENTA_EM_SEGUNDOS = 0.5;
const LIMITE_EM_SEGUNDOS = 6 * 3600;

interface Sessao {
  estado: EstadoDoJogo;
  run: Corrida;
  escolher: Strategy;
  sequencia: { nome: string; segundos: number };
  /** A área em que o robô está. */
  area: number;
  /** Se o robô conserta, reabre e atende (o jeito "faz tudo"). */
  revive: boolean;
  reaberturaGasta: { valor: number };
  /** Se o robô empurra o carrinho (só na feira). */
  carrinho: boolean;
  /** Compra as ferramentas nesta ordem; sem isto, já começa com todas. */
  ordemDaFerramenta?: readonly IdDaFerramentaDeGari[] | undefined;
}

const soma = (valores: (number | undefined)[]) =>
  valores.reduce<number>((total, valor) => total + (valor ?? 0), 0);

/** Quantas coisas a pessoa já pagou: só cresce. */
const contarPago = ({ niveis, ferramentas, regioesAbertas, reabertura }: EstadoDoJogo): number =>
  soma(Object.values(niveis)) +
  soma(Object.values(ferramentas.niveis)) +
  regioesAbertas.length +
  reabertura.consertado.filter(Boolean).length +
  reabertura.shopOpen.filter(Boolean).length;

/** Tudo que a pessoa já ganhou de novo, somado: só cresce. */
function contarNovidades(estado: EstadoDoJogo): number {
  const { reabertura, progressoDaRegiao } = estado;
  return (
    contarPago(estado) +
    soma(Object.values(progressoDaRegiao)) +
    estado.areas.filter((area) => area.done).length +
    reabertura.pedidosProntos
  );
}

function gastar(sessao: Sessao, atividade: string, segundos: number): void {
  const { run: rodar, sequencia } = sessao;
  rodar.atividadeEmSegundos[atividade] = (rodar.atividadeEmSegundos[atividade] ?? 0) + segundos;
  rodar.totalEmSegundos += segundos;
  const quantidade = contarNovidades(sessao.estado);
  if (quantidade > rodar.quantidadeDeNovidades)
    rodar.novidadesEmSegundos.push(rodar.totalEmSegundos);
  rodar.quantidadeDeNovidades = quantidade;
  const pago = contarPago(sessao.estado);
  if (pago > rodar.quantidadeDePagos) rodar.pagoEmSegundos.push(rodar.totalEmSegundos);
  rodar.quantidadeDePagos = pago;
  const aqui = rodar.areaEmSegundos[sessao.area] ?? {};
  aqui[atividade] = (aqui[atividade] ?? 0) + segundos;
  rodar.areaEmSegundos[sessao.area] = aqui;
  if (atividade === 'walk') return;
  if (sequencia.nome !== atividade) Object.assign(sequencia, { nome: atividade, segundos: 0 });
  sequencia.segundos += segundos;
  rodar.maisLongoSequenciaEmSegundos = Math.max(
    rodar.maisLongoSequenciaEmSegundos,
    sequencia.segundos,
  );
}

/** Vai à barraca, compra o que a estratégia escolhe e volta, contando a ida e a volta. */
function revive(sessao: Sessao): void {
  if (!sessao.revive) return;
  reviverTudo({
    estado: sessao.estado,
    gastar: (atividade, segundos) => gastar(sessao, atividade, segundos),
    reaberturaGasta: sessao.reaberturaGasta,
  });
}

function comprar(sessao: Sessao): void {
  revive(sessao);
  comprarProximaFerramenta(sessao);
  const { estado, run: rodar, escolher } = sessao;
  // Juntando para uma ferramenta, só compra o que custa bem menos que ela.
  const saving = precoDaFerramenta(sessao);
  const daVez = (): ReturnType<Strategy> => {
    const proximo = escolher(estado);
    // A primeira compra ninguém adia.
    if (!proximo || saving === null || rodar.compraEmSegundos.length === 0) return proximo;
    return pegarCustoDaMelhoria(proximo, estado.niveis[proximo]) <= saving * PARTE_BARATA
      ? proximo
      : null;
  };
  let melhoria = daVez();
  if (!melhoria) return;
  const { x, z } = estado.jogador;
  const { corridaEmMetrosPorSegundo } = pegarNumeros(estado.niveis);
  ficarNaBarraca(estado);
  const metros = 2 * Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const segundos = metros / corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], segundos);
  gastar(sessao, 'walk', segundos);
  for (; melhoria; melhoria = daVez()) {
    const antes = estado.dinheiro;
    passo(estado, [{ type: 'comprarMelhoria', melhoria }], 0);
    rodar.compraGasta += antes - estado.dinheiro;
    rodar.compraEmSegundos.push(rodar.totalEmSegundos);
  }
  Object.assign(estado.jogador, { x, z });
}

/** A próxima ferramenta da ordem que ainda falta. */
const proximaFerramenta = ({
  estado,
  ordemDaFerramenta,
}: Sessao): IdDaFerramentaDeGari | undefined =>
  ordemDaFerramenta?.find((ferramenta) => !possuiFerramenta(estado.ferramentas, ferramenta));

const precoDaFerramenta = (sessao: Sessao): number | null => {
  const ferramenta = proximaFerramenta(sessao);
  return ferramenta ? pegarCustoDaFerramenta(sessao.estado, ferramenta) : null;
};

/** Com todas na mão, um nível de ferramenta quando sai barato perto da próxima melhoria. */
function nivelDaFerramenta({
  estado,
  ordemDaFerramenta,
  escolher,
}: Sessao): IdDaFerramentaDeGari | undefined {
  if (!ordemDaFerramenta) return undefined;
  const custo = (ferramenta: IdDaFerramentaDeGari) =>
    pegarCustoDaFerramenta(estado, ferramenta) ?? Number.POSITIVE_INFINITY;
  const [cheapest] = [...ordemDaFerramenta].sort((a, b) => custo(a) - custo(b));
  const melhoria = escolher(estado);
  const limite = melhoria
    ? pegarCustoDaMelhoria(melhoria, estado.niveis[melhoria]) * PARTE_BARATA
    : estado.dinheiro;
  return cheapest && custo(cheapest) <= limite ? cheapest : undefined;
}

/** Vai à barraca e compra a ferramenta da vez, contando a ida e a volta. */
function comprarProximaFerramenta(sessao: Sessao): void {
  const { estado, run: rodar } = sessao;
  const ferramenta = proximaFerramenta(sessao) ?? nivelDaFerramenta(sessao);
  const preco = ferramenta ? pegarCustoDaFerramenta(estado, ferramenta) : null;
  if (!ferramenta || preco === null || estado.dinheiro < preco) return;
  const { x, z } = estado.jogador;
  ficarNaBarraca(estado);
  const metros = 2 * Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const segundos =
    metros / pegarNumeros(estado.niveis).corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], segundos);
  gastar(sessao, 'walk', segundos);
  passo(estado, [{ type: 'comprarFerramenta', ferramenta }], 0);
  rodar.compraGasta += preco;
  rodar.compraEmSegundos.push(rodar.totalEmSegundos);
  Object.assign(estado.jogador, { x, z });
}

/** Objeto grande duro demais para a força de agora: a pessoa volta mais tarde. */
function duroDemais(estado: EstadoDoJogo, alvo: Alvo): boolean {
  if (alvo.tipo !== 'big') return false;
  const { strength: forca, puxadasPorSegundo } = pegarNumeros(estado.niveis);
  const esquerda = totalDoGrande(dadosDe(estado), alvo) - alvo.dano;
  return esquerda > forca * puxadasPorSegundo * SEGUNDOS_ATE_DESISTIR;
}

/** O alvo sai com o que a pessoa tem (o solto sai passando o Escovão). */
const podeTirar = (sessao: Sessao, alvo: Alvo): boolean =>
  !sessao.ordemDaFerramenta ||
  // O concreto ainda preso espera como o que pede ferramenta.
  (areasParaLiberar(sessao.estado, alvo) === 0 &&
    (alvo.tipo === 'loose' ||
      (possuiFerramenta(
        sessao.estado.ferramentas,
        ferramentaNecessaria(alvo, sessao.estado.ferramentas),
      ) &&
        !duroDemais(sessao.estado, alvo))));

/** O robô é dono de todas as ferramentas (a compra delas ainda não entra na conta). */
function todasFerramentasProprias(estado: EstadoDoJogo): void {
  for (const ferramenta of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[ferramenta] ??= 1;
}

/** Troca para a ferramenta que tira o alvo, contando o tempo da troca. */
function equiparPara(sessao: Sessao, alvo: Alvo): void {
  const { estado } = sessao;
  if (!sessao.ordemDaFerramenta) todasFerramentasProprias(estado);
  if (tiraDaFerramenta(estado.ferramentas.segurado, alvo)) return;
  passo(
    estado,
    [{ type: 'escolherFerramenta', ferramenta: ferramentaNecessaria(alvo, estado.ferramentas) }],
    0,
  );
  passo(estado, [], TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
  gastar(sessao, 'swap', TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
}

/** Pega o Escovão (limpar lodo e catar solto passando), contando a troca. */
function equiparEscovao(sessao: Sessao): void {
  const { estado } = sessao;
  if (!sessao.ordemDaFerramenta) todasFerramentasProprias(estado);
  if (estado.ferramentas.segurado === 'scrubber') return;
  passo(estado, [{ type: 'escolherFerramenta', ferramenta: 'scrubber' }], 0);
  passo(estado, [], TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
  gastar(sessao, 'swap', TROCA_DA_FERRAMENTA_EM_SEGUNDOS);
}

/** Um passo segurando o botão, com o tempo contado. */
function segurar(sessao: Sessao, atividade: string): void {
  const { estado, run: rodar } = sessao;
  const antes = estado.dinheiro;
  for (const evento of passo(estado, USO, PASSO_EM_SEGUNDOS)) {
    if (evento.type === 'areaLimpa') rodar.fimDaAreaEmSegundos.push(rodar.totalEmSegundos);
  }
  // Segurando a ferramenta de chão: limpar só conta quando sai lodo.
  const limpando = atividade === 'clean';
  const paraFora = estado.ferramentaDoChao.tirado > 0;
  if (limpando && paraFora) rodar.dinheiroDoLodo += Math.max(0, estado.dinheiro - antes);
  gastar(sessao, limpando && !paraFora ? 'pass' : atividade, PASSO_EM_SEGUNDOS);
  comprar(sessao);
}

function andar(sessao: Sessao, x: number, z: number): void {
  const { estado } = sessao;
  const metros = Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const segundos =
    metros / pegarNumeros(estado.niveis).corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], segundos);
  gastar(sessao, 'walk', segundos);
  // Quem tem o carrinho o empurra junto: ele fica ao lado de onde a pessoa trabalha.
  if (sessao.carrinho && carrinhoDisponivel(estado)) estacionarCarrinhoNaPessoa(estado);
}

const ehCheio = (estado: EstadoDoJogo): boolean =>
  pegarEspacoLivre(estado, pegarNumeros(estado.niveis).capacidade) === 0 &&
  (!carrinhoDisponivel(estado) || espacoDoCarrinho(estado) === 0);

/** Vai à caçamba, vende e volta. */
function vender(sessao: Sessao): void {
  const { estado } = sessao;
  if (pegarQuantidadeDeMochilas(estado) + quantidadeDeCarrinhos(estado) === 0) return;
  const { x, z } = estado.jogador;
  const { corridaEmMetrosPorSegundo } = pegarNumeros(estado.niveis);
  ficarNaCacamba(estado);
  const metros = 2 * Math.hypot(x - estado.jogador.x, z - estado.jogador.z);
  const andando = metros / corridaEmMetrosPorSegundo + MIRA_EM_SEGUNDOS;
  passo(estado, [], andando);
  // Segura E até a mochila esvaziar.
  let venda = 0;
  while (
    pegarQuantidadeDeMochilas(estado) + quantidadeDeCarrinhos(estado) > 0 &&
    venda < SEGUNDOS_ATE_DESISTIR_DE_VENDER
  ) {
    passo(estado, [{ type: 'segurarE' }], PASSO_EM_SEGUNDOS);
    venda += PASSO_EM_SEGUNDOS;
  }
  passo(estado, [], PASSO_EM_SEGUNDOS);
  gastar(sessao, 'sell', andando + venda);
  Object.assign(estado.jogador, { x, z });
  comprar(sessao);
}

/** Rastelo cheio, ou com o que a mochila ainda aguenta: solta o botão um instante. */
function descarregarRastelo(sessao: Sessao): void {
  const { estado } = sessao;
  const carga = quantidadeDeRastelos(estado);
  const livre =
    pegarEspacoLivre(estado, pegarNumeros(estado.niveis).capacidade) + espacoDoCarrinho(estado);
  if (carga === 0 || (espacoDoRastelo(estado) > 0 && carga < livre)) return;
  passo(estado, [], PASSO_EM_SEGUNDOS);
  gastar(sessao, 'pile', PASSO_EM_SEGUNDOS);
}

/** Puxa (ou arranca, ou desentope) um alvo mirado até ele acabar. */
function puxar(sessao: Sessao, alvo: Alvo): void {
  const { estado } = sessao;
  andar(sessao, alvo.x, alvo.z);
  equiparPara(sessao, alvo);
  for (let t = 0; t < SEGUNDOS_ATE_DESISTIR && alvo.pecasRestantes > 0; t += PASSO_EM_SEGUNDOS) {
    if (alvo.tipo === 'pile' && ehCheio(estado)) vender(sessao);
    // Monte desabado: o resto se cata passando a ferramenta.
    if (alvo.tipo === 'pile' && alvo.pecasRestantes <= alvo.pecas / 4) return;
    ficarNoAlvo(estado, alvo);
    descarregarRastelo(sessao);
    // Gancho gasto: a pessoa solta o botão antes de jogar de novo.
    if (estado.hook.gasto) passo(estado, [], PASSO_EM_SEGUNDOS);
    segurar(sessao, alvo.tipo);
  }
}

/** Uma faixa de um lado ao outro da área. */
function pista(sessao: Sessao, area: number, z: number, direcao: 1 | -1): void {
  const { estado } = sessao;
  const centro = dadosDe(sessao.estado).centrosDaArea[area]?.[0] ?? 0;
  const from = centro - direcao * dadosDe(sessao.estado).meiaAreaEmMetros;
  andar(sessao, from, z);
  equiparEscovao(sessao);
  estado.ferramentaDoChao.limpando = false;
  let pronto = 0;
  while (pronto <= 2 * dadosDe(sessao.estado).meiaAreaEmMetros) {
    if (ehCheio(estado)) vender(sessao);
    colocarEm(estado, from + direcao * pronto, z, direcao);
    segurar(sessao, estado.ferramentaDoChao.equipado ? 'clean' : 'pile');
    pronto += pegarNumeros(estado.niveis).caminhadaEmMetrosPorSegundo * PASSO_EM_SEGUNDOS;
  }
}

/** O que se puxa nesta área agora. */
function pullable(sessao: Sessao, area: number): Alvo | undefined {
  const { estado } = sessao;
  return estado.alvos.find((t) => {
    if (t.area !== area || t.pecasRestantes === 0 || !podeTirar(sessao, t)) return false;
    if (t.tipo === 'pile') return t.pecasRestantes > t.pecas / 4;
    if (t.tipo === 'drain') return raloRestanteParaLimpo(estado, area) === 0;
    return t.tipo === 'big';
  });
}

/** Sobrou solto, mancha ou monte caído: passa em cima de cada um. */
function esfregaoParaCima(sessao: Sessao, area: number): void {
  const { estado } = sessao;
  for (const alvo of estado.alvos) {
    if (alvo.area !== area || alvo.pecasRestantes === 0 || alvo.tipo === 'drain') continue;
    // O monte caído se cata passando o Escovão; o resto pede a ferramenta.
    if (alvo.tipo !== 'pile' && !podeTirar(sessao, alvo)) continue;
    if (ehCheio(estado)) vender(sessao);
    andar(sessao, alvo.x, alvo.z);
    equiparEscovao(sessao);
    for (let t = 0; t < 8 && alvo.pecasRestantes > 0; t += PASSO_EM_SEGUNDOS) {
      colocarEm(estado, alvo.x, alvo.z, 1);
      segurar(sessao, 'clean');
    }
  }
}

function recolherRaros(sessao: Sessao, area: number): void {
  const { estado } = sessao;
  for (const item of pegarItensDoRaroVisivel(estado)) {
    const esconderijo = item.alvo;
    if (esconderijo.area !== area) continue;
    andar(sessao, esconderijo.x, esconderijo.z);
    ficarNoAlvo(estado, esconderijo);
    segurar(sessao, 'pile');
  }
}

/** Quanto de lodo falta na área, de 0 a 1. */
const lodoRestante = (estado: EstadoDoJogo, area: number): number =>
  (estado.lodo.esquerda[area] ?? 0) / Math.max(1, estado.lodo.total[area] ?? 1);

interface Varrida {
  area: number;
  /** A próxima faixa, a partir do centro da área. */
  z: number;
  direcao: 1 | -1;
  /** O lodo que faltava no começo da volta. */
  antes: number;
  sujo: boolean;
}

function proximaPista(sessao: Sessao, varrida: Varrida): void {
  const { estado } = sessao;
  const centro = dadosDe(sessao.estado).centrosDaArea[varrida.area]?.[1] ?? 0;
  pista(sessao, varrida.area, centro + varrida.z, varrida.direcao);
  varrida.direcao = varrida.direcao === 1 ? -1 : 1;
  varrida.z += pegarFerramentaDoChao(estado).larguraEmMetros * SOBREPOSICAO_DA_PISTA;
  if (varrida.z <= dadosDe(sessao.estado).meiaAreaEmMetros) return;
  // Fim de uma volta: se ela quase não tirou nada, o resto não sai por faixas.
  const esquerda = lodoRestante(estado, varrida.area);
  varrida.sujo = esquerda > PARTE_PRONTA && varrida.antes - esquerda > PARTE_PRONTA;
  varrida.antes = esquerda;
  varrida.z = -dadosDe(sessao.estado).meiaAreaEmMetros;
}

/** O que as faixas não alcançam: vai até uma casa suja e esfrega ali. */
function pontoLimpo(sessao: Sessao, area: number): void {
  const { estado } = sessao;
  const zonas = estado.lodo.zonas;
  const k = estado.lodo.casas.findIndex((valor, indice) => valor > 0 && zonas[indice] === area);
  if (k < 0) return;
  const x = xDaCelula(k % LODO.tamanhoDaGrade);
  const z = zDaCelula(Math.floor(k / LODO.tamanhoDaGrade));
  andar(sessao, x, z);
  equiparEscovao(sessao);
  estado.ferramentaDoChao.limpando = false;
  for (let t = 0; t < 3 && (estado.lodo.casas[k] ?? 0) > 0; t += PASSO_EM_SEGUNDOS) {
    if (ehCheio(estado)) vender(sessao);
    colocarEm(estado, x, z, 1);
    segurar(sessao, estado.ferramentaDoChao.equipado ? 'clean' : 'pile');
  }
}

/** Esfrega o lodo que sobrou num círculo em volta de um conserto. */
function esfregarLodoEmVolta(sessao: Sessao, cx: number, cz: number): void {
  const { estado } = sessao;
  const passo = CONSERTO.raioLimpoEmMetros / 2;
  for (let dx = -CONSERTO.raioLimpoEmMetros; dx <= CONSERTO.raioLimpoEmMetros; dx += passo) {
    for (let dz = -CONSERTO.raioLimpoEmMetros; dz <= CONSERTO.raioLimpoEmMetros; dz += passo) {
      const x = cx + dx;
      const z = cz + dz;
      if (!temLodoEm(estado.lodo, x, z)) continue;
      andar(sessao, x, z);
      equiparEscovao(sessao);
      estado.ferramentaDoChao.limpando = false;
      for (let t = 0; t < 3 && temLodoEm(estado.lodo, x, z); t += PASSO_EM_SEGUNDOS) {
        colocarEm(estado, x, z, 1);
        segurar(sessao, 'clean');
      }
    }
  }
}

/**
 * Barracas e plantas só se consertam com tudo limpo em volta. A área "pronta" deixa até 1% de
 * sujeira, então o robô limpa o que sobrou perto de cada conserto antes de pagar por ele.
 */
function limparEmVoltaConsertos(sessao: Sessao): void {
  const { estado } = sessao;
  for (const [indice, regras] of dadosDe(estado).consertos.entries()) {
    for (let tries = 0; tries < 40 && etapaDoConserto(estado, indice) === 'dirty'; tries++) {
      const esquerda = estado.alvos.find(
        (t) =>
          t.pecasRestantes > 0 &&
          t.tipo !== 'loose' &&
          Math.hypot(t.x - regras.x, t.z - regras.z) <= CONSERTO.raioLimpoEmMetros + 0.6,
      );
      if (esquerda && esquerda.tipo !== 'drain') {
        puxar(sessao, esquerda);
        esfregaoParaCima(sessao, esquerda.area);
        continue;
      }
      esfregarLodoEmVolta(sessao, regras.x, regras.z);
    }
  }
}

/** Nesta área sobra o que pede ferramenta ainda não comprada: volta depois. */
function esperandoParaFerramenta(sessao: Sessao, area: number): boolean {
  return sessao.estado.alvos.some(
    (t) => t.area === area && t.pecasRestantes > 0 && !podeTirar(sessao, t),
  );
}

/** Faixas e montes alternados, até a área ficar pronta: sem alvo, sem raro e sem lodo. */
function jogarArea(sessao: Sessao, area: number): void {
  const { estado, run: rodar } = sessao;
  sessao.area = area;
  const varrida: Varrida = {
    area,
    z: -dadosDe(sessao.estado).meiaAreaEmMetros,
    direcao: 1,
    antes: lodoRestante(estado, area),
    sujo: true,
  };
  while (!estado.areas[area]?.done && rodar.totalEmSegundos < LIMITE_EM_SEGUNDOS) {
    for (let i = 0; i < PISTAS_ENTRE_PUXADAS && varrida.sujo; i++) proximaPista(sessao, varrida);
    const alvo = pullable(sessao, area);
    if (alvo) puxar(sessao, alvo);
    recolherRaros(sessao, area);
    if (alvo || varrida.sujo) continue;
    esfregaoParaCima(sessao, area);
    pontoLimpo(sessao, area);
    if (esperandoParaFerramenta(sessao, area)) break;
  }
  vender(sessao);
}

/** Avisa quem quer guardar a partida no caminho: quantas áreas prontas, ou a região que abriu. */
export type Vigiar = (momento: string, estado: EstadoDoJogo) => void;

export function jogarPraca(
  escolher: Strategy,
  semente = 1,
  route: Route = 'easy',
  revive = false,
  /** Deixa a partida começar já avançada, para medir um ponto dela. */
  preparar?: (estado: EstadoDoJogo) => void,
  ordemDaFerramenta?: readonly IdDaFerramentaDeGari[],
  vigia?: Vigiar,
): Corrida {
  const estado = criarEstadoInicial(semente);
  preparar?.(estado);
  const rodar: Corrida = {
    totalEmSegundos: 0,
    fimDaAreaEmSegundos: [],
    compraEmSegundos: [],
    novidadesEmSegundos: [],
    quantidadeDeNovidades: 0,
    pagoEmSegundos: [],
    quantidadeDePagos: 0,
    atividadeEmSegundos: {},
    areaEmSegundos: [],
    dinheiroDoLodo: 0,
    reaberturaGasta: 0,
    compraGasta: 0,
    maisLongoSequenciaEmSegundos: 0,
    estado,
  };
  const sessao: Sessao = {
    estado,
    run: rodar,
    escolher,
    sequencia: { nome: '', segundos: 0 },
    area: 0,
    revive,
    reaberturaGasta: { valor: 0 },
    carrinho: false,
    ordemDaFerramenta,
  };
  // Área que espera ferramenta fica para a volta seguinte.
  const ordem = ordemDaArea(route, semente);
  while (
    ordem.some((area) => !estado.areas[area]?.done) &&
    rodar.totalEmSegundos < LIMITE_EM_SEGUNDOS
  ) {
    for (const area of ordem) {
      if (estado.areas[area]?.done) continue;
      jogarArea(sessao, area);
      vigia?.(`praça ${estado.areas.filter((item) => item.done).length}`, estado);
    }
  }
  while (estado.finale.etapa !== 'done' && rodar.totalEmSegundos < LIMITE_EM_SEGUNDOS) {
    ficarNoTampao(estado);
    segurar(sessao, 'finale');
  }
  rodar.reaberturaGasta = sessao.reaberturaGasta.valor;
  return rodar;
}

/**
 * A feira sozinha: a praça já está limpa e a feira aberta, e o robô limpa as 6 áreas
 * dela, vendendo nas caçambas dela. Serve para ver que a região se limpa inteira.
 */
export function jogarFeira(
  escolher: Strategy,
  semente = 1,
  comCarrinho = true,
  regiao: 'market' | 'park' = 'market',
  preparar?: (estado: EstadoDoJogo) => void,
): Corrida {
  const estado = criarEstadoInicial(semente);
  for (const area of estado.areas) area.done = true;
  estado.regioesAbertas = ['market', 'park'];
  estado.progressoDaRegiao.market = 6;
  estado.dinheiro = 6000;
  entrarRegiao(estado, regiao);
  preparar?.(estado);
  const rodar: Corrida = {
    totalEmSegundos: 0,
    fimDaAreaEmSegundos: [],
    compraEmSegundos: [],
    novidadesEmSegundos: [],
    quantidadeDeNovidades: 0,
    pagoEmSegundos: [],
    quantidadeDePagos: 0,
    atividadeEmSegundos: {},
    areaEmSegundos: [],
    dinheiroDoLodo: 0,
    reaberturaGasta: 0,
    compraGasta: 0,
    maisLongoSequenciaEmSegundos: 0,
    estado,
  };
  const sessao: Sessao = {
    estado,
    run: rodar,
    escolher,
    sequencia: { nome: '', segundos: 0 },
    area: 0,
    revive: false,
    reaberturaGasta: { valor: 0 },
    carrinho: comCarrinho,
  };
  estacionarCarrinhoNaPessoa(estado);
  for (const area of estado.areas.keys()) jogarArea(sessao, area);
  return rodar;
}

/**
 * A cidade inteira: a praça, depois a feira e o parque na mesma partida, com o mesmo
 * dinheiro e as mesmas melhorias. Devolve também em que momento cada região abriu e fechou.
 */
export function jogarCidade(
  escolher: Strategy,
  semente = 1,
  revive = false,
  ordemDaFerramenta?: readonly IdDaFerramentaDeGari[],
  vigia?: Vigiar,
): Corrida & { marcas: string[] } {
  const rodar = jogarPraca(escolher, semente, 'easy', revive, undefined, ordemDaFerramenta, vigia);
  const { estado } = rodar;
  const marcas = [`praça ${Math.round(rodar.totalEmSegundos)}`];
  const sessao: Sessao = {
    estado,
    run: rodar,
    escolher,
    sequencia: { nome: '', segundos: 0 },
    area: 0,
    revive,
    reaberturaGasta: { valor: 0 },
    carrinho: true,
    ordemDaFerramenta,
  };
  for (const id of ['market', 'park'] as const) {
    entrarRegiao(estado, 'plaza');
    if (!abrirRegiao(estado, id, [])) {
      marcas.push(`${id} não abriu: ${etapaDoPortao(estado, id)}, $${Math.round(estado.dinheiro)}`);
      break;
    }
    marcas.push(`${id} abriu ${Math.round(rodar.totalEmSegundos)}`);
    entrarRegiao(estado, id);
    estacionarCarrinhoNaPessoa(estado);
    vigia?.(`${id} aberta`, estado);
    for (const area of estado.areas.keys()) jogarArea(sessao, area);
    if (revive) limparEmVoltaConsertos(sessao);
    if (revive)
      reviverTudo({
        estado,
        gastar: (que, segundos) => gastar(sessao, que, segundos),
        reaberturaGasta: sessao.reaberturaGasta,
      });
    marcas.push(`${id} limpa ${Math.round(rodar.totalEmSegundos)}`);
  }
  if (revive) terminarReabertura(sessao);
  entrarRegiao(estado, 'plaza');
  assentarCidade(estado, []);
  marcas.push(`encerrou ${estado.terminado}`);
  return { ...rodar, marcas };
}

/** A última volta: o que ficou para trás em cada região, com o dinheiro que a partida juntou. */
function terminarReabertura(sessao: Sessao): void {
  const { estado } = sessao;
  for (const id of ['plaza', 'market', 'park'] as const) {
    entrarRegiao(estado, id);
    if (estado.regiao !== id) continue;
    tentarTudoDeNovo();
    limparEmVoltaConsertos(sessao);
    reviverTudo({
      estado,
      gastar: (que, segundos) => gastar(sessao, que, segundos),
      reaberturaGasta: sessao.reaberturaGasta,
    });
  }
}

const maisLongoVao = (tempos: number[]): number => {
  const momentos = [0, ...tempos];
  return Math.max(0, ...momentos.slice(1).map((tempo, indice) => tempo - (momentos[indice] ?? 0)));
};

/** A maior espera entre duas compras. */
export const pegarMaisLongoEspera = (rodar: Corrida): number => maisLongoVao(rodar.pagoEmSegundos);

/** O maior tempo sem nada novo. */
export const pegarMaisLongoParado = (rodar: Corrida): number =>
  maisLongoVao(rodar.novidadesEmSegundos);
