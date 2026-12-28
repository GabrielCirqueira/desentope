// O que a sessão olha depois de cada passo do jogo.

import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { criarVibracoes } from '#aplicacao/ligacoes/vibracao';
import { escreverMelhor } from '#aplicacao/partida/armazenamento';
import { criarFerramentaAutomatica } from '#aplicacao/partida/ligar-opcoes';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { criarCarregarAntesDoPortao } from '#aplicacao/partida/viagem-entre-regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import type { Plataforma } from '#plataforma/plataforma';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';

/** Guarda o menor tempo de uma partida completa, à parte do arquivo da partida. */
export function acompanharMelhorTempo(jogo: Jogo, plataforma: Plataforma, salvo: number | null) {
  const registro = { melhorEmSegundos: salvo, ehNovo: false };
  jogo.canal.escutar((evento) => {
    if (evento.type !== 'finalAcabou') return;
    const segundos = jogo.estado.segundosJogados;
    registro.ehNovo = registro.melhorEmSegundos === null || segundos < registro.melhorEmSegundos;
    if (!registro.ehNovo) return;
    registro.melhorEmSegundos = segundos;
    escreverMelhor(plataforma, segundos);
  });
  return () => registro;
}

/** Lixo aonde ninguém chega: a regra já deu por limpo, e aqui fica escrito onde era. */
function registrarSemAcesso(jogo: Jogo): void {
  jogo.canal.escutar((evento) => {
    if (evento.type !== 'restoSemAcesso') return;
    const { alvo, x, z } = evento;
    console.warn(`Resto sem acesso: ${jogo.estado.regiao}, alvo ${alvo}, x ${x}, z ${z}`);
  });
}

/** Acabou a cena da praça, da Feira ou do Parque: a tela dela. A cidade toda limpa tem a festa. */
function mostrarPracaPronta(jogo: Jogo, telas: Telas): void {
  jogo.canal.escutar((evento) => {
    const acabou = evento.type === 'finalAcabou' || evento.type === 'cenaDaRegiaoAcabou';
    if (acabou && !jogo.estado.terminado) telas.ir('plazaResult');
  });
}

/** O que roda depois de cada passo do jogo: a carga perto do portão, a troca de ferramenta e as telas. */
export function criarDepoisPasso(
  jogo: Jogo,
  telas: Telas,
  desenho: DesenhoDaCena,
  guardador: GuardadorDeOpcoes,
): () => void {
  const ferramentaAutomatica = criarFerramentaAutomatica(jogo, guardador);
  registrarSemAcesso(jogo);
  mostrarPracaPronta(jogo, telas);
  const vibracoes = criarVibracoes(jogo, guardador);
  const carregarAntesPortao = criarCarregarAntesDoPortao(desenho, jogo);
  return criarVigiaDoPasso(jogo, telas, () => {
    carregarAntesPortao();
    ferramentaAutomatica();
    vibracoes();
  });
}

/** Os botões que abrem uma tela: E na barraca e na prateleira; no controle, o mapa e a pausa. */
function abrirPorEntrada({ entrada, estado }: Jogo, telas: Telas): void {
  if (entrada.map) telas.ir('map');
  if (entrada.missoes) telas.ir('missions');
  if (entrada.pausa) telas.ir('paused');
  const proximoDaqui = entrada.interagir ? pegarInteracaoProximoDaqui(estado) : null;
  if (proximoDaqui === 'shop') telas.ir('shop');
  if (proximoDaqui === 'shelf') telas.ir('collection');
}

/** Depois de cada passo: o que faz a tela mudar. */
function criarVigiaDoPasso(jogo: Jogo, telas: Telas, aoPasso: () => void): () => void {
  let resultadoMostrado = false;
  let comemorado = false;
  return () => {
    aoPasso();
    abrirPorEntrada(jogo, telas);
    if (!jogo.estado.terminado) {
      resultadoMostrado = false;
      comemorado = false;
    } else if (!comemorado) {
      comemorado = true;
      jogo.fazer({ type: 'comemorar' });
    } else if (!resultadoMostrado && (jogo.estado.reabertura.festaEmSegundos ?? 0) <= 0) {
      resultadoMostrado = telas.ir('result');
    }
  };
}
