// O corpo da pessoa a cada passo: olhar, andar, correr, pular e o que a deixa mais lenta.
import { VENDENDO } from '#configuracao/comercio/venda';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { andarFator } from '#regras/feira/barracas';
import {
  parteDaVelocidadeDoCarrinho,
  passoDosBlocosDoCarrinho,
} from '#regras/feira/rampas-do-carrinho';
import { recolherEnquantoDeslizando } from '#regras/jogador/deslize';
import type { EntradaDoMover } from '#regras/jogador/estado-do-movimento';
import { copiarPose, girarJogador } from '#regras/jogador/jogador';
import { atualizarMovimento } from '#regras/jogador/movimento';
import { barradoPorParedeQueMuda } from '#regras/jogador/paredes-que-mudam';
import { parteDoPassoLimpando } from '#regras/lodo/escovao/passo-do-escovao';
import { blocosEm } from '#regras/objetos-grandes/grandes-no-caminho';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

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
    if (acao.type === 'olhar') girarJogador(estado.jogador, acao.x, acao.y);
    if (acao.type === 'pular') entrada.pulo = true;
    if (acao.type !== 'andar') continue;
    entrada.direita = acao.x;
    entrada.paraFrente = acao.y;
    entrada.run = acao.run === true;
    entrada.agachamento = acao.agachamento === true;
  }
  return entrada;
}

/** Um passo do corpo: lê o que foi pedido, junta o que o deixa mais lento e o move. */
export function atualizarJogador(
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
  // Vendendo, anda na metade da velocidade.
  const lento =
    (estado.venda.segundos > 0 ? VENDENDO.parteDaCaminhada : 1) *
    parteDaVelocidadeDoCarrinho(estado) *
    parteDoPassoLimpando(estado);
  const velocidades = {
    caminhada: numeros.caminhadaEmMetrosPorSegundo * agua * lento * barracas,
    run: numeros.corridaEmMetrosPorSegundo * agua * lento * barracas,
  };
  const grandeBloqueado = blocosEm(estado);
  const bloqueado = (x: number, z: number): boolean =>
    grandeBloqueado(x, z) ||
    passoDosBlocosDoCarrinho(estado, x, z) ||
    barradoPorParedeQueMuda(estado, x, z);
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
