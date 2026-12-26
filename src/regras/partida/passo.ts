import { VENDENDO } from '#configuracao/comercio/venda';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { FINAL } from '#configuracao/final/cena-final';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import { FESTA } from '#configuracao/moradores/moradores';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { assentarAgua, pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { comprarMelhoria } from '#regras/comercio/melhorias';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { atualizarVenda, venderTudo } from '#regras/comercio/venda';
import {
  registrarAtividade,
  registrarCorrida,
  registrarMovimento,
} from '#regras/conquistas/resumo-da-partida';
import { andarFator } from '#regras/feira/barracas';
import {
  atualizarCarrinho,
  parteDaVelocidadeDoCarrinho,
  passoDosBlocosDoCarrinho,
} from '#regras/feira/carrinho';
import { comprarFerramenta, escolherFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { atualizarJato } from '#regras/ferramentas/mangueira/jato';
import { levaCarga } from '#regras/ferramentas/pa/pa';
import { atualizarRastelo, soltarRastelo } from '#regras/ferramentas/rastelo/rastelo';
import { assentarCidade, atualizarFinal, ehTampaoPerto, pularFinal } from '#regras/final/final';
import { recolherEnquantoDeslizando } from '#regras/jogador/deslize';
import { copiarPose, girarJogador } from '#regras/jogador/jogador';
import { atualizarMovimento, type EntradaDoMover } from '#regras/jogador/movimento';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { escolherAlvo, escolherAlvoLonge } from '#regras/lixo/alvos/alvo-na-mira';
import { atualizarUso } from '#regras/lixo/alvos/usar';
import { assentarAreas } from '#regras/lixo/areas/area-pronta';
import { atualizarFerramentaDoChao } from '#regras/lodo/escovao';
import { limparZona } from '#regras/lodo/lodo';
import { atualizarBichos } from '#regras/moradores/bichos';
import { blocosEm } from '#regras/objetos-grandes/objetos-grandes';
import {
  anunciarRegiaoLimpa,
  atualizarAluguelDaBarraca,
  atualizarBrinquedos,
} from '#regras/parque/brinquedos';
import { atualizarRega } from '#regras/parque/rega';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { lembrarAcoes } from '#regras/pedidos/dicas';
import { atualizarNovidade } from '#regras/pedidos/novidades';
import { anunciarRaros } from '#regras/raros/raros';
import { atualizarReabertura } from '#regras/reabertura/passo-do-conserto';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';

/** Com a água acima de 20 cm sobre o chão, a pessoa anda 8% mais devagar. */
function regarFator(estado: EstadoDoJogo): number {
  const terreno = dadosDe(estado).terreno.alturaEm(estado.jogador.x, estado.jogador.z) ?? 0;
  return pegarAguaDaPracaEmMetros(estado) - terreno > JOGADOR.profundidadeDaAguaLentaEmMetros
    ? JOGADOR.fatorDaVelocidadeDaAgua
    : 1;
}

const entrada: EntradaDoMover = {
  direita: 0,
  paraFrente: 0,
  run: false,
  agachamento: false,
  pulo: false,
};

/** O que a pessoa pediu neste passo: olhar vira na hora, o resto vai para o corpo. */
function lerEntrada(estado: EstadoDoJogo, acoes: readonly Acao[]): EntradaDoMover {
  entrada.direita = 0;
  entrada.paraFrente = 0;
  entrada.run = false;
  entrada.agachamento = false;
  entrada.pulo = false;
  for (const acao of acoes) {
    if (acao.type === 'look') girarJogador(estado.jogador, acao.x, acao.y);
    if (acao.type === 'jump') entrada.pulo = true;
    if (acao.type !== 'move') continue;
    entrada.direita = acao.x;
    entrada.paraFrente = acao.y;
    entrada.run = acao.run === true;
    entrada.agachamento = acao.agachamento === true;
  }
  return entrada;
}

function atualizarJogador(
  estado: EstadoDoJogo,
  acoes: readonly Acao[],
  dt: number,
  eventos: EventoDoJogo[],
): void {
  copiarPose(estado.jogador, estado.jogadorAnterior);
  const desejado = lerEntrada(estado, acoes);
  if (estado.carrinho.segurado) desejado.pulo = false;
  const numeros = pegarNumerosDe(estado);
  const agua = regarFator(estado);
  const barracas = andarFator(estado);
  // Vendendo, anda na metade da velocidade (tópico 147).
  const lento =
    (estado.venda.segundos > 0 ? VENDENDO.parteDaCaminhada : 1) *
    parteDaVelocidadeDoCarrinho(estado);
  const velocidades = {
    caminhada: numeros.caminhadaEmMetrosPorSegundo * agua * lento * barracas,
    run: numeros.corridaEmMetrosPorSegundo * agua * lento * barracas,
  };
  const grandeBloqueado = blocosEm(estado);
  const bloqueado = (x: number, z: number): boolean =>
    grandeBloqueado(x, z) || passoDosBlocosDoCarrinho(estado, x, z);
  atualizarMovimento(
    dadosDe(estado),
    estado.jogador,
    estado.movimento,
    desejado,
    velocidades,
    dt,
    bloqueado,
  );
  estado.correndo = desejado.run && (desejado.direita !== 0 || desejado.paraFrente !== 0);
  recolherEnquantoDeslizando(estado, eventos);
}

function mirar(estado: EstadoDoJogo, segurado: boolean, dtEmSegundos: number): void {
  const alvo = escolherAlvo(estado, segurado);
  const mesmo = alvo >= 0 && alvo === estado.alvoDaMira;
  estado.miraEmSegundos = mesmo ? estado.miraEmSegundos + dtEmSegundos : 0;
  estado.alvoDaMira = alvo;
  estado.alvoLonge = escolherAlvoLonge(estado);
}

const estaAssentado = (estado: EstadoDoJogo): boolean =>
  estado.alvoDaMira < 0 || estado.miraEmSegundos >= MIRA.permanenciaEmSegundos;

/** A área que acabou fica limpa por inteiro. */
function limparAreasLimpas(estado: EstadoDoJogo, eventos: readonly EventoDoJogo[]): void {
  for (const evento of eventos) {
    if (evento.type === 'areaCleared') limparZona(estado.lodo, evento.area);
  }
}

/** Único lugar que muda o estado. `events` é esvaziada e devolvida, para ser reaproveitada. */
/** Compra só diante da barraca (tópico 146): melhoria ou ferramenta. */
function comprarNaLoja(estado: EstadoDoJogo, acao: Acao, eventos: EventoDoJogo[]): void {
  if (pegarInteracaoProximoDaqui(estado) !== 'shop') return;
  if (acao.type === 'buyUpgrade') comprarMelhoria(estado, acao.melhoria, eventos);
  if (acao.type === 'buyTool') comprarFerramenta(estado, acao.ferramenta, eventos);
}

function atravessarPortao(estado: EstadoDoJogo, regiao: IdDaRegiao, eventos: EventoDoJogo[]): void {
  // A carga do rastelo é da região de agora: entra na mochila antes de passar.
  soltarRastelo(estado, eventos);
  if (entrarRegiao(estado, regiao)) eventos.push({ type: 'regionEntered', regiao });
}

/** Todos na fonte da praça, onde quer que a última peça tenha saído. */
function comemorar(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (!estado.terminado) return;
  if (estado.regiao !== 'plaza') atravessarPortao(estado, 'plaza', eventos);
  const { x, z } = dadosDe(estado).consertos[FESTA.consertoDaFonte] ?? REABERTURA.fountain;
  const ponto = { x, z: z + FINAL.fundoDaComemoracaoEmMetros, giro: 0, inclinacao: 0 };
  Object.assign(estado.jogador, ponto);
  Object.assign(estado.jogadorAnterior, ponto);
  estado.reabertura.festaEmSegundos = FINAL.comemoracaoEmSegundos;
  eventos.push({ type: 'cityParty', perfeito: estado.cidadePerfeita });
}

/** As ações de um clique só: vender, comprar, trocar de ferramenta e passar o portão. */
function rodarComandos(
  estado: EstadoDoJogo,
  acoes: readonly Acao[],
  eventos: EventoDoJogo[],
): void {
  for (const acao of acoes) {
    // Vender só vale diante da coleta.
    if (acao.type === 'sell' && pegarInteracaoProximoDaqui(estado) === 'dumpster') {
      venderTudo(estado, eventos);
    }
    comprarNaLoja(estado, acao, eventos);
    if (acao.type === 'openCollection') estado.done.collection = true;
    if (acao.type === 'skipFinale') pularFinal(estado, eventos);
    if (acao.type === 'selectTool') escolherFerramenta(estado.ferramentas, acao.ferramenta);
    if (acao.type === 'enterRegion') atravessarPortao(estado, acao.regiao, eventos);
    if (acao.type === 'celebrate') comemorar(estado, eventos);
  }
}

/** O E segurado: vende, conserta, abre portão e pega o carrinho; só um deles fica com ele. */
function atualizarSegurarE(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  atualizarVenda(estado, segurarE, dt, eventos);
  atualizarReabertura(estado, segurarE && !estado.carrinho.toqueUsado, dt, eventos);
}

export function passo(
  estado: EstadoDoJogo,
  acoes: readonly Acao[],
  dtEmSegundos: number,
  eventos: EventoDoJogo[] = [],
): EventoDoJogo[] {
  eventos.length = 0;
  if (!estado.terminado) estado.segundosJogados += dtEmSegundos;
  assentarAgua(estado, dtEmSegundos);
  atualizarJogador(estado, acoes, dtEmSegundos, eventos);
  registrarMovimento(estado, dtEmSegundos);
  estado.bichos.companhia = !acoes.some((acao) => acao.type === 'dogStays');
  const segurarE = acoes.some((acao) => acao.type === 'sellHold');
  atualizarCarrinho(estado, segurarE, dtEmSegundos);
  // Empurrando o carrinho, as mãos estão ocupadas.
  const segurado = acoes.some((acao) => acao.type === 'use') && !estado.carrinho.segurado;
  // Segurar o botão olhando para outro lado não usa nada.
  mirar(estado, segurado, dtEmSegundos);
  registrarAtividade(estado, segurado, dtEmSegundos);
  // Só puxa com a mira firme; antes disso, o botão continua limpando.
  atualizarUso(
    estado,
    segurado && (estaAssentado(estado) || levaCarga(estado)),
    dtEmSegundos,
    eventos,
  );
  atualizarRastelo(estado, segurado, dtEmSegundos, eventos);
  atualizarJato(estado, segurado, dtEmSegundos, eventos);
  atualizarFerramentaDoChao(
    estado,
    segurado,
    dtEmSegundos,
    pegarAguaDaPracaEmMetros(estado),
    eventos,
  );
  atualizarSegurarE(estado, segurarE, dtEmSegundos, eventos);
  atualizarBrinquedos(estado, segurarE, dtEmSegundos, eventos);
  atualizarBichos(estado, segurarE, dtEmSegundos, eventos);
  if (estado.terminado) assentarCidade(estado, eventos);
  anunciarRegiaoLimpa(estado, eventos);
  atualizarAluguelDaBarraca(estado, dtEmSegundos, eventos);
  atualizarRega(
    estado,
    segurado && estado.ferramentas.segurado === 'hose',
    GESTOS.alcanceEmMetros.hose,
    eventos,
  );
  assentarAreas(estado, eventos);
  limparAreasLimpas(estado, eventos);
  anunciarRaros(estado, eventos);
  atualizarFinal(estado, segurado && ehTampaoPerto(estado), dtEmSegundos, eventos);
  rodarComandos(estado, acoes, eventos);
  lembrarAcoes(estado, eventos);
  atualizarNovidade(estado);
  registrarCorrida(estado, eventos);
  return eventos;
}
