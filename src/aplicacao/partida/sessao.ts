// Junta regras, desenho, som e telas numa sessão de jogo.
import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import { type AvisoDoSalvamento, criarFluxo } from '#aplicacao/abertura/fluxo-das-telas';
import { type Abertura, criarAbertura } from '#aplicacao/abertura/voo-do-comeco';
import { type Ciclo, criarCiclo, criarPortaoDoQuadro } from '#aplicacao/ciclo/ciclo';
import { criarJogo, type Jogo } from '#aplicacao/ciclo/jogo';
import { criarPausa, type Pausa } from '#aplicacao/ciclo/pausa';
import { comecarLojaRapida } from '#aplicacao/ligacoes/compra-rapida';
import { type Controles, criarControles } from '#aplicacao/ligacoes/entrada';
import { aplicarOpcoesDoOlhar } from '#aplicacao/ligacoes/olhar';
import type { VigiaDaQualidade } from '#aplicacao/ligacoes/qualidade';
import { comecarAudio, criarSonsDoQuadro, escutarBotoes } from '#aplicacao/ligacoes/som';
import { escreverMelhor, escreverOpcoes, type Guardado } from '#aplicacao/partida/armazenamento';
import { manterConquistas } from '#aplicacao/partida/conquistas';
import {
  criarGuardadorDeOpcoes,
  type GuardadorDeOpcoes,
} from '#aplicacao/partida/opcoes-guardadas';
import { criarSalvamentoAutomatico } from '#aplicacao/partida/salvamento-automatico';
import {
  criarCarregarAntesDoPortao,
  exporGanchoDaRegiao,
  irParaRegiao,
} from '#aplicacao/partida/viagem-entre-regioes';
import { MIRA } from '#configuracao/jogador/pontos-de-uso';
import { OPCOES } from '#configuracao/partida/opcoes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { criarSensacaoDoJogador } from '#desenho/jogador/balanco-da-mao';
import {
  aplicarCameraDaAbertura,
  aplicarCameraDoFinal,
  aplicarCameraDoJogador,
  aplicarCameraDoMenu,
} from '#desenho/jogador/camera';
import { aplicarPasseioDoParque } from '#desenho/parque/camera-no-brinquedo';
import { criarPasseioDoBrinquedo } from '#desenho/parque/passeio-no-brinquedo';
import { criarFotoDaRegiao } from '#interface/painel/avisos/foto-da-regiao';
import { criarPainel, type Painel } from '#interface/painel/painel';
import { criarRaizDoUi } from '#interface/raiz-da-interface';
import type { SalvamentoCarregado } from '#plataforma/partida-salva/guardar-e-abrir';
import { apagarJogo } from '#plataforma/partida-salva/guardar-e-abrir';
import type { Plataforma } from '#plataforma/plataforma';
import {
  ferramentaNecessaria,
  podeBeLavado,
  tiraDaFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { assentoDe } from '#regras/parque/brinquedo-perto';
import { restaurarEstado } from '#regras/partida/partida-salva';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { t } from '#textos/textos';

/** O que o menu diz sobre a partida que encontrou. */
function avisoPara(salvar: SalvamentoCarregado): AvisoDoSalvamento {
  if (salvar.situacao === 'ok') return salvar.mudou ? 'changed' : null;
  return salvar.situacao === 'empty' ? null : salvar.situacao;
}

export interface OpcoesDaSessao {
  raiz: HTMLElement;
  canvas: HTMLElement;
  desenho: DesenhoDaCena;
  /** Câmera parada de conferência, só em desenvolvimento. */
  desenhoFixo: boolean;
  /** `?water=1.5`, só em desenvolvimento. */
  water: number | undefined;
  /** Pula o menu, só em desenvolvimento. */
  pularMenu: boolean;
  /** O palco de provas (`?palco`) anda o relógio à mão, só em desenvolvimento. */
  relogioManual: boolean;
  aoQuadro(quadroEmSegundos: number): void;
  qualidadeDaVigia: VigiaDaQualidade;
  plataforma: Plataforma;
  guardado: Guardado;
}

// O sorteio nasce aqui: sim/ só recebe a semente.
const novoSemente = () => Math.floor(Math.random() * 2_147_483_646) + 1;

function definirTelaCheia(em: boolean): void {
  const mudanca = em ? document.documentElement.requestFullscreen() : document.exitFullscreen();
  Promise.resolve(mudanca).catch((erro: unknown) => console.warn(erro));
}

function vigiarFoco(pausa: Pausa, salvar: () => void): void {
  document.addEventListener('visibilitychange', () => pausa.set('hidden', document.hidden));
  window.addEventListener('blur', () => {
    pausa.set('blur', true);
    salvar();
  });
  window.addEventListener('focus', () => pausa.set('blur', false));
}

/** Guarda o menor tempo de uma partida completa, à parte do arquivo da partida. */
function acompanharMelhorTempo(jogo: Jogo, plataforma: Plataforma, salvo: number | null) {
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

/** Com a opção ligada, mirar num alvo que pede outra ferramenta (já comprada) a põe na mão. */
function criarFerramentaAutomatica(jogo: Jogo, guardador: GuardadorDeOpcoes): () => void {
  return () => {
    if (!guardador.get().autoTool) return;
    const { estado } = jogo;
    const alvo = estado.alvos[estado.alvoDaMira];
    if (
      !alvo ||
      estado.miraEmSegundos < MIRA.permanenciaEmSegundos ||
      tiraDaFerramenta(estado.ferramentas.segurado, alvo)
    )
      return;
    // Lavando um monte, a mangueira fica na mão.
    if (estado.ferramentas.segurado === 'hose' && podeBeLavado(alvo)) return;
    const precisar = ferramentaNecessaria(alvo, estado.ferramentas);
    if (estado.ferramentas.niveis[precisar] === undefined) return;
    jogo.enviar({ type: 'escolherFerramenta', ferramenta: precisar });
  };
}

/** O que roda depois de cada passo do jogo: a carga perto do portão, a troca de ferramenta e as telas. */
function criarDepoisPasso(
  jogo: Jogo,
  telas: Telas,
  desenho: DesenhoDaCena,
  guardador: GuardadorDeOpcoes,
): () => void {
  const ferramentaAutomatica = criarFerramentaAutomatica(jogo, guardador);
  const carregarAntesPortao = criarCarregarAntesDoPortao(desenho, jogo);
  return criarVigiaDoPasso(jogo, telas, () => {
    carregarAntesPortao();
    ferramentaAutomatica();
  });
}

/** Os botões que abrem uma tela: E na barraca e na prateleira; no controle, o mapa e a pausa. */
function abrirPorEntrada({ entrada, estado }: Jogo, telas: Telas): void {
  if (entrada.map) telas.ir('map');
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

/** Cada região limpa mostra o antes e depois dela; a última vai direto para a festa. */
function mostrarFotosDaRegiao(ui: HTMLElement, jogo: Jogo, desenho: DesenhoDaCena): void {
  const mostrar = criarFotoDaRegiao(ui);
  jogo.canal.escutar((evento) => {
    const praca = evento.type === 'finalAcabou';
    if (!praca && evento.type !== 'regiaoLimpa') return;
    if (!jogo.estado.terminado) mostrar(desenho.comparar(jogo.estado));
  });
}

/** Câmera de conferência (só em desenvolvimento): sem névoa e sem nada na mão. */
function limparParaConferencia(desenho: DesenhoDaCena): void {
  // O clima reescreve a névoa e os materiais contam com ela: afastar a cada quadro, e não tirar.
  Object.assign(desenho.cena.fog ?? {}, { near: 1e4, far: 2e4 });
  desenho.definirFerramentaVisivel(false);
}

function mostrarPlacar(desenho: DesenhoDaCena, jogo: Jogo): void {
  const valor = pegarLimpoEmPorcentagem(jogo.estado).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
  });
  desenho.definirPlacar(t('world.scoreboard', { valor }));
}

/** A câmera nos olhos, com o balanço do passo e o voo do final por cima. */
function criarCameraDoJogador(
  desenho: DesenhoDaCena,
  jogo: Jogo,
  guardador: GuardadorDeOpcoes,
  sensacao: ReturnType<typeof criarSensacaoDoJogador>,
) {
  const passeio = criarPasseioDoBrinquedo();
  jogo.canal.escutar((evento) => {
    if (evento.type !== 'brinquedoUsado') return;
    passeio.comecar(evento.id, assentoDe(jogo.estado, evento.id), jogo.estado.jogador);
  });
  return (alpha: number, quadroEmSegundos: number): void => {
    aplicarCameraDoJogador(desenho.camera, jogo.estado, alpha);
    const { fovDegrees: campoDeVisaoEmGraus, shakePercent: tremorEmPorcentagem } = guardador.get();
    // 50% é o balanço padrão; 100% o dobro; 0 desliga tudo.
    const escala = tremorEmPorcentagem / OPCOES.shakePercent.default;
    const gingado = sensacao.atualizar(
      desenho.camera,
      jogo.estado,
      campoDeVisaoEmGraus,
      escala,
      quadroEmSegundos,
    );
    desenho.definirGingadoDaMao(gingado.x, gingado.y, gingado.z);
    passeio.aplicar(desenho.camera, quadroEmSegundos, escala, jogo.estado.jogador);
    aplicarPasseioDoParque(desenho.camera, jogo.estado, escala);
    aplicarCameraDoFinal(desenho.camera, jogo.estado);
  };
}

/** O voo do começo: câmera, contador subindo e a mão escondida até pousar. */
function mostrarAbertura(
  abertura: Abertura,
  desenho: DesenhoDaCena,
  painel: Painel,
  telas: Telas,
  quadroEmSegundos: number,
): void {
  if (telas.atual() !== 'playing') return;
  const era = abertura.ativo();
  abertura.atualizar(quadroEmSegundos);
  if (abertura.ativo()) aplicarCameraDaAbertura(desenho.camera, abertura.segundos());
  if (era) desenho.definirFerramentaVisivel(!abertura.ativo());
  painel.definirSubida(abertura.subida());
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

function salvarOpcoesNaMudanca(
  guardador: GuardadorDeOpcoes,
  jogo: Jogo,
  plataforma: Plataforma,
): void {
  guardador.escutar((atual) => {
    jogo.definirAlternarLimpo(atual.toggleClean);
    jogo.definirCompanhiaDoCachorro(atual.dogCompanion);
    escreverOpcoes(plataforma, atual);
  });
}

/** Junta regras, desenho, som e telas e põe o jogo para andar. */
export function comecarSessao(opcoes: OpcoesDaSessao): {
  jogo: Jogo;
  telas: Telas;
  ciclo: Ciclo;
} {
  const { raiz, canvas, desenho, plataforma, guardado } = opcoes;
  const guardador = criarGuardadorDeOpcoes(guardado.opcoes);
  let controles: Controles | null = null;
  const abertura = criarAbertura();
  const jogo = criarJogo(novoSemente(), (paraFora) => {
    controles?.entrada.ler(paraFora);
    aplicarOpcoesDoOlhar(paraFora, guardador.get());
    abertura.mudo(paraFora);
  });
  if (guardado.salvar.situacao === 'ok') jogo.carregar(restaurarEstado(guardado.salvar.retrato));
  jogo.canal.escutar((evento) => desenho.reagir(evento, jogo.estado));
  const salvamentoAutomatico = criarSalvamentoAutomatico(jogo, plataforma);
  const audio = comecarAudio(jogo);
  const ui = criarRaizDoUi(raiz);
  const painel = criarPainel(ui);
  exporGanchoDaRegiao(painel, jogo, desenho);
  // O menu já pausa antes de o ciclo existir.
  let ciclo: Ciclo | null = null;
  const pausa = criarPausa((pausado) => ciclo?.definirPausado(pausado));
  const pegarControles = (): Controles => {
    controles ??= criarControles(raiz, canvas, () => fluxo.telas.ir('paused'));
    return controles;
  };
  const pegarRegistro = acompanharMelhorTempo(jogo, plataforma, guardado.melhorEmSegundos);
  escutarBotoes(ui, audio);
  const conquistas = manterConquistas(jogo, plataforma, guardado.conquistas, (codigo, pronto) => {
    painel.conquista(codigo, pronto);
    audio.tocar('prizeAchievement');
  });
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
  const sons = criarSonsDoQuadro(audio, jogo);
  const depoisPasso = criarDepoisPasso(jogo, fluxo.telas, desenho, guardador);
  const seguirJogador = criarCameraDoJogador(desenho, jogo, guardador, criarSensacaoDoJogador());
  const tocando = () => fluxo.telas.atual() === 'playing';
  const lojaRapida = comecarLojaRapida(ui, jogo, tocando, painel, (som) => audio.tocar(som));
  jogo.canal.escutar((evento) => painel.reagir(evento, jogo.estado));
  mostrarFotosDaRegiao(ui, jogo, desenho);
  let desenhado = false;
  ciclo = criarCiclo({
    passo(dtEmSegundos) {
      jogo.passo(dtEmSegundos);
      depoisPasso();
      lojaRapida.passo();
    },
    desenhar(alpha, quadroEmSegundos) {
      const segurado = tocando() && jogo.entrada.pull;
      desenho.definirPuxando(segurado);
      sons(segurado, fluxo.telas.atual(), fluxo.telas.sobreMenu());
      // Com o menu cobrindo a tela, o 3D para de desenhar (fica o último quadro).
      const coberto = desenhado && fluxo.telas.sobreMenu();
      if (!coberto) desenho.atualizar(jogo.estado, quadroEmSegundos, opcoes.water);
      if (!opcoes.desenhoFixo) {
        if (fluxo.telas.sobreMenu()) aplicarCameraDoMenu(desenho.camera, performance.now() / 1000);
        else seguirJogador(alpha, quadroEmSegundos);
        desenho.tremer(quadroEmSegundos);
      } else limparParaConferencia(desenho);
      mostrarPlacar(desenho, jogo);
      mostrarAbertura(abertura, desenho, painel, fluxo.telas, quadroEmSegundos);
      if (!coberto) desenho.desenhar();
      desenhado = true;
      painel.atualizar(jogo.estado);
      lojaRapida.quadro();
      opcoes.aoQuadro(quadroEmSegundos);
      if (opcoes.qualidadeDaVigia(quadroEmSegundos, fluxo.telas.atual() === 'paused'))
        painel.avisarLento();
    },
  });
  ciclo.definirPausado(pausa.estaPausado());
  vigiarFoco(pausa, salvamentoAutomatico.agora);
  if (opcoes.pularMenu) fluxo.telas.ir('playing');
  if (!opcoes.relogioManual) rodarCiclo(ciclo, guardador);
  return { jogo, telas: fluxo.telas, ciclo };
}
