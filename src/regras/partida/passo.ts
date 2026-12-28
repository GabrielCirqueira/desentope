// Um passo do jogo: a lista do que acontece. A ordem faz parte das regras.
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { assentarAgua, pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import { atualizarVenda } from '#regras/comercio/venda';
import {
  registrarAtividade,
  registrarCorrida,
  registrarMovimento,
} from '#regras/conquistas/resumo-da-partida';
import { atualizarCarrinho } from '#regras/feira/carrinho';
import { avisarLiberacoes } from '#regras/ferramentas/comum/novidades-da-barraca';
import { atualizarSugestao } from '#regras/ferramentas/comum/sugestao';
import { atualizarJato } from '#regras/ferramentas/mangueira/jato';
import { levaCarga } from '#regras/ferramentas/pa/pa';
import { atualizarRastelo } from '#regras/ferramentas/rastelo/rastelo';
import { assentarCidade, atualizarFinal, ehTampaoPerto } from '#regras/final/final';
import { atualizarJogador } from '#regras/jogador/passo-do-jogador';
import { ehMiraFirme, mirar } from '#regras/lixo/alvos/mirar';
import { motivoDaRecusa } from '#regras/lixo/alvos/recusa-do-uso';
import { assentarAreas } from '#regras/lixo/areas/area-pronta';
import { atualizarResto } from '#regras/lixo/areas/onde-esta-o-resto';
import { atualizarUso } from '#regras/lixo/usar/usar';
import { atualizarFerramentaDoChao } from '#regras/lodo/escovao/escovao';
import { limparZona } from '#regras/lodo/limpar-de-uma-vez';
import { atualizarMissoes } from '#regras/missoes/missoes';
import { atualizarBichos } from '#regras/moradores/bichos';
import { atualizarAluguelDaBarraca } from '#regras/parque/aluguel-das-barracas';
import { anunciarRegiaoLimpa, atualizarBrinquedos } from '#regras/parque/brinquedos';
import { atualizarRega } from '#regras/parque/rega';
import type { Acao } from '#regras/partida/acoes';
import { rodarComandos } from '#regras/partida/comandos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { lembrarAcoes } from '#regras/pedidos/dicas';
import { atualizarNovidade } from '#regras/pedidos/novidades';
import { anunciarRaros } from '#regras/raros/raros';
import { atualizarReabertura } from '#regras/reabertura/passo-do-conserto';

/** A área que acabou fica limpa por inteiro. */
function limparAreasLimpas(estado: EstadoDoJogo, eventos: readonly EventoDoJogo[]): void {
  for (const evento of eventos) {
    if (evento.type === 'areaLimpa') limparZona(estado.lodo, evento.area);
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

/** Só olha o que os outros passos deixaram: a recusa do uso, o conselho da ferramenta e as novidades da barraca. */
function fecharPasso(
  estado: EstadoDoJogo,
  segurado: boolean,
  dt: number,
  eventos: EventoDoJogo[],
): void {
  estado.recusaDoUso = segurado ? motivoDaRecusa(estado) : null;
  atualizarSugestao(estado, segurado, dt);
  avisarLiberacoes(estado, eventos);
}

/** Único lugar que muda o estado. `eventos` é esvaziada e devolvida, para ser reaproveitada. */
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
  estado.bichos.companhia = !acoes.some((acao) => acao.type === 'cachorroFica');
  const segurarE = acoes.some((acao) => acao.type === 'segurarE');
  atualizarCarrinho(estado, segurarE, dtEmSegundos, eventos);
  // Empurrando o carrinho, as mãos estão ocupadas.
  const segurado = acoes.some((acao) => acao.type === 'usar') && !estado.carrinho.segurado;
  // Segurar o botão olhando para outro lado não usa nada.
  mirar(estado, segurado, dtEmSegundos);
  registrarAtividade(estado, segurado, dtEmSegundos);
  // Só puxa com a mira firme; antes disso, o botão continua limpando.
  atualizarUso(
    estado,
    segurado && (ehMiraFirme(estado) || levaCarga(estado)),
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
  atualizarMissoes(estado, acoes, dtEmSegundos, eventos);
  atualizarResto(estado, dtEmSegundos, eventos);
  fecharPasso(estado, segurado, dtEmSegundos, eventos);
  return eventos;
}
