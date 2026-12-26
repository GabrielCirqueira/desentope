// Junta regras, desenho, som e telas numa sessão de jogo.

import type { AvisoDoSalvamento } from '#aplicacao/abertura/avisos-do-salvamento';
import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import { criarFluxo } from '#aplicacao/abertura/fluxo-das-telas';
import { criarAbertura } from '#aplicacao/abertura/voo-do-comeco';
import { type Ciclo, criarCiclo, criarPortaoDoQuadro } from '#aplicacao/ciclo/ciclo';
import { criarJogo, type Jogo } from '#aplicacao/ciclo/jogo';
import { criarPausa, type Pausa } from '#aplicacao/ciclo/pausa';
import { comecarLojaRapida } from '#aplicacao/ligacoes/compra-rapida';
import { type Controles, criarControles } from '#aplicacao/ligacoes/entrada';
import { aplicarOpcoesDoOlhar } from '#aplicacao/ligacoes/olhar';
import { comecarAudio, criarSonsDoQuadro, escutarBotoes } from '#aplicacao/ligacoes/som';
import { criarCameraDoJogador } from '#aplicacao/partida/camera-da-sessao';
import { manterConquistas } from '#aplicacao/partida/conquistas';
import { acompanharMelhorTempo, criarDepoisPasso } from '#aplicacao/partida/depois-do-passo';
import { definirTelaCheia, salvarOpcoesNaMudanca } from '#aplicacao/partida/ligar-opcoes';
import {
  criarGuardadorDeOpcoes,
  type GuardadorDeOpcoes,
} from '#aplicacao/partida/opcoes-guardadas';
import { criarSalvamentoAutomatico } from '#aplicacao/partida/salvamento-automatico';
import { criarQuadro, type OpcoesDaSessao } from '#aplicacao/partida/um-quadro';
import { exporGanchoDaRegiao, irParaRegiao } from '#aplicacao/partida/viagem-entre-regioes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { criarSensacaoDoJogador } from '#desenho/jogador/balanco-da-mao';
import { criarFotoDaRegiao } from '#interface/painel/avisos/foto-da-regiao';
import { criarPainel } from '#interface/painel/painel';
import { criarRaizDoUi } from '#interface/raiz-da-interface';
import { apagarJogo, type SalvamentoCarregado } from '#plataforma/partida-salva/guardar-e-abrir';
import { restaurarEstado } from '#regras/partida/partida-salva';

/** O que o menu diz sobre a partida que encontrou. */
function avisoPara(salvar: SalvamentoCarregado): AvisoDoSalvamento {
  if (salvar.situacao === 'ok') return salvar.mudou ? 'changed' : null;
  return salvar.situacao === 'empty' ? null : salvar.situacao;
}

// O sorteio nasce aqui: sim/ só recebe a semente.
const novoSemente = () => Math.floor(Math.random() * 2_147_483_646) + 1;

function vigiarFoco(pausa: Pausa, salvar: () => void): void {
  document.addEventListener('visibilitychange', () => pausa.set('hidden', document.hidden));
  window.addEventListener('blur', () => {
    pausa.set('blur', true);
    salvar();
  });
  window.addEventListener('focus', () => pausa.set('blur', false));
}

/** Cada região limpa mostra o antes e depois dela; a última vai direto para a festa. */
function mostrarFotosDaRegiao(ui: HTMLElement, jogo: Jogo, desenho: DesenhoDaCena): void {
  const mostrar = criarFotoDaRegiao(ui);
  jogo.canal.escutar((evento) => {
    const praca = evento.type === 'finalAcabou';
    if (!praca && evento.type !== 'regiaoLimpa') return;
    if (!jogo.estado.terminado) mostrar(desenho.comparar(jogo.estado));
  });
}

function rodarCiclo(ciclo: Ciclo, guardador: GuardadorDeOpcoes): void {
  const passadas = criarPortaoDoQuadro();
  const passo = (tempoEmMs: number) => {
    // 'none' vira NaN, e o NaN vira zero: sem limite.
    if (passadas(tempoEmMs / 1000, Number(guardador.get().frameLimit) || 0))
      ciclo.quadro(tempoEmMs / 1000);
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

interface Sessao {
  jogo: Jogo;
  telas: Telas;
  ciclo: Ciclo;
  guardador: GuardadorDeOpcoes;
}

/** A partida salva, ou uma nova, já ouvindo teclado e mouse e avisando o desenho. */
function abrirPartida(
  { raiz, canvas, desenho, guardado }: OpcoesDaSessao,
  guardador: GuardadorDeOpcoes,
  abertura: ReturnType<typeof criarAbertura>,
  aoPausar: () => void,
) {
  let controles: Controles | null = null;
  const jogo = criarJogo(novoSemente(), (saida) => {
    controles?.entrada.ler(saida);
    aplicarOpcoesDoOlhar(saida, guardador.get());
    abertura.mudo(saida);
  });
  if (guardado.salvar.situacao === 'ok') jogo.carregar(restaurarEstado(guardado.salvar.retrato));
  jogo.canal.escutar((evento) => desenho.reagir(evento, jogo.estado));
  /** Só nascem na primeira vez que são pedidos: o navegador quer um clique antes. */
  const pegarControles = (): Controles => {
    controles ??= criarControles(raiz, canvas, aoPausar);
    return controles;
  };
  return { jogo, pegarControles };
}

/** Conquista nova: cartão e som. */
const premiar =
  (painel: ReturnType<typeof criarPainel>, audio: ReturnType<typeof comecarAudio>) =>
  (
    codigo: Parameters<typeof painel.conquista>[0],
    pronto: Parameters<typeof painel.conquista>[1],
  ): void => {
    painel.conquista(codigo, pronto);
    audio.tocar('prizeAchievement');
  };

interface PecasComuns {
  ui: HTMLElement;
  jogo: Jogo;
  desenho: DesenhoDaCena;
  audio: ReturnType<typeof comecarAudio>;
  painel: ReturnType<typeof criarPainel>;
}

/** O passo das regras e o quadro na tela, com o que cada um chama. */
function prepararCiclo(
  opcoes: OpcoesDaSessao,
  guardador: GuardadorDeOpcoes,
  comuns: PecasComuns,
  abertura: ReturnType<typeof criarAbertura>,
  telas: Telas,
): Ciclo {
  const { ui, jogo, desenho, audio, painel } = comuns;
  const sons = criarSonsDoQuadro(audio, jogo);
  const depoisPasso = criarDepoisPasso(jogo, telas, desenho, guardador);
  const seguirJogador = criarCameraDoJogador(desenho, jogo, guardador, criarSensacaoDoJogador());
  const tocando = () => telas.atual() === 'playing';
  const lojaRapida = comecarLojaRapida(ui, jogo, tocando, painel, (som) => audio.tocar(som));
  jogo.canal.escutar((evento) => painel.reagir(evento, jogo.estado));
  mostrarFotosDaRegiao(ui, jogo, desenho);
  return criarCiclo({
    passo(dtEmSegundos) {
      jogo.passo(dtEmSegundos);
      depoisPasso();
      lojaRapida.passo();
    },
    desenhar: criarQuadro(opcoes, {
      ...comuns,
      ...{ abertura, telas, sons, seguirJogador, lojaRapida },
    }),
  });
}

/** Junta regras, desenho, som e telas e põe o jogo para andar. */
export function comecarSessao(opcoes: OpcoesDaSessao): Sessao {
  const { raiz, desenho, plataforma, guardado } = opcoes;
  const guardador = criarGuardadorDeOpcoes(guardado.opcoes);
  const abertura = criarAbertura();
  const { jogo, pegarControles } = abrirPartida(opcoes, guardador, abertura, () =>
    fluxo.telas.ir('paused'),
  );
  const salvamentoAutomatico = criarSalvamentoAutomatico(jogo, plataforma);
  const audio = comecarAudio(jogo);
  const ui = criarRaizDoUi(raiz);
  const painel = criarPainel(ui);
  exporGanchoDaRegiao(painel, jogo, desenho);
  // O menu já pausa antes de o ciclo existir.
  let ciclo: Ciclo | null = null;
  const pausa = criarPausa((pausado) => ciclo?.definirPausado(pausado));
  const pegarRegistro = acompanharMelhorTempo(jogo, plataforma, guardado.melhorEmSegundos);
  escutarBotoes(ui, audio);
  const conquistas = manterConquistas(
    jogo,
    plataforma,
    guardado.conquistas,
    premiar(painel, audio),
  );
  const comuns = { ui, jogo, desenho, audio, painel, pausa, definirTelaCheia, novoSemente };
  const fluxo = criarFluxo({
    opcoes: guardador,
    pegarRegistro,
    salvar: salvamentoAutomatico.descarregar,
    sair: plataforma.sair,
    pegarConquistas: conquistas.listar,
    ...comuns,
    definirDicasLigadas: (ligado: boolean) => painel.definirDicasLigadas(ligado),
    irParaRegiao: (regiao: IdDaRegiao) => irParaRegiao(painel, jogo, desenho, regiao),
    controles: pegarControles,
    avisoDoSalvamento: avisoPara(guardado.salvar),
    aoNovoJogo() {
      abertura.comecar();
      apagarJogo(plataforma).catch((erro: unknown) => console.warn(erro));
    },
  });
  salvarOpcoesNaMudanca(guardador, jogo, plataforma);
  ciclo = prepararCiclo(opcoes, guardador, comuns, abertura, fluxo.telas);
  ciclo.definirPausado(pausa.estaPausado());
  vigiarFoco(pausa, salvamentoAutomatico.agora);
  if (opcoes.pularMenu) fluxo.telas.ir('playing');
  if (!opcoes.relogioManual) rodarCiclo(ciclo, guardador);
  return { jogo, telas: fluxo.telas, ciclo, guardador };
}
