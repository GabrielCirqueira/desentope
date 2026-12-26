// Cria as telas, mostra a certa e diz o que cada botão faz.
import { criarTelas, type Tela, type Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { Pausa } from '#aplicacao/ciclo/pausa';
import { comecarControleDoMenu } from '#aplicacao/ligacoes/controle-nos-menus';
import type { Controles } from '#aplicacao/ligacoes/entrada';
import type { ListaDaConquista } from '#aplicacao/partida/conquistas';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { LOJA } from '#configuracao/painel/painel';
import {
  BRILHO_REDUZIDO,
  type ChaveDaOpcao,
  GRANDE_DO_UI_EM_PORCENTAGEM,
} from '#configuracao/partida/opcoes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { definirCampoDeVisao } from '#desenho/jogador/camera';
import { pegarAparelho } from '#entrada/aparelho-em-uso';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import type { Painel } from '#interface/painel/painel';
import { criarLoja } from '#interface/telas/barraca/barraca';
import { escutarSetasDoMenu } from '#interface/telas/comum/andar-sem-mouse';
import { criarTitulo } from '#interface/telas/entrada/abertura';
import { criarMapaDaPraca } from '#interface/telas/mapa/mapa-da-cidade';
import { criarAjuda } from '#interface/telas/menu/como-jogar';
import { criarConfirmar } from '#interface/telas/menu/confirmar';
import { criarCreditos } from '#interface/telas/menu/creditos';
import { criarMenu } from '#interface/telas/menu/menu';
import { criarOpcoes } from '#interface/telas/menu/opcoes';
import { criarTelaDaPausa } from '#interface/telas/menu/pausa';
import { criarProgresso } from '#interface/telas/progresso/progresso';
import { criarResultado } from '#interface/telas/progresso/resultado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import type { MotorDoAudio } from '#som/motor/motor-de-som';
import { t } from '#textos/textos';

export interface DependenciasDoFluxo {
  ui: HTMLElement;
  jogo: Jogo;
  desenho: DesenhoDaCena;
  audio: MotorDoAudio;
  opcoes: GuardadorDeOpcoes;
  painel: Painel;
  pausa: Pausa;
  controles(): Controles;
  definirTelaCheia(em: boolean): void;
  novoSemente(): number;
  pegarRegistro(): { melhorEmSegundos: number | null; ehNovo: boolean };
  pegarConquistas(): ListaDaConquista;
  /** O arquivo da partida estava quebrado. */
  /** Por que não há partida salva para continuar, se havia um arquivo. */
  avisoDoSalvamento: AvisoDoSalvamento;
  definirDicasLigadas(ligado: boolean): void;
  /** Troca de região atrás da cortina (o mapa da cidade usa). */
  irParaRegiao(regiao: IdDaRegiao): void;
  /** Grava a partida e espera terminar. */
  salvar(): Promise<void>;
  /** Fecha o programa; nulo no navegador. */
  sair: (() => void) | null;
  /** Guarda já a partida que começa, por cima da anterior. */
  aoNovoJogo(): void;
}

export interface Fluxo {
  readonly telas: Telas;
}

function comecarJogoNovo(dependencias: DependenciasDoFluxo, telas: Telas): void {
  dependencias.jogo.carregar(criarEstadoInicial(dependencias.novoSemente()));
  dependencias.aoNovoJogo();
  telas.ir('playing');
}

/** O que houve com a partida salva. */
export type AvisoDoSalvamento = 'broken' | 'old' | 'changed' | null;

/** Há partida em andamento para perder? */
const jaRodou = (dependencias: DependenciasDoFluxo) => dependencias.jogo.estado.segundosJogados > 0;

function criarDesenhos(dependencias: DependenciasDoFluxo, telas: Telas) {
  const { ui, jogo, opcoes } = dependencias;
  const jogoNovo = () => {
    if (jaRodou(dependencias) && telas.ir('confirm')) return;
    comecarJogoNovo(dependencias, telas);
  };
  const paraMenu = () => telas.ir('menu');
  const paraOpcoes = () => telas.ir('options');
  const retomar = () => telas.ir('playing');
  const aoConquistas = () => telas.ir('achievements');
  return {
    titulo: criarTitulo(ui, () => telas.ir('menu')),
    menu: criarMenu(ui, {
      aoContinuar: retomar,
      aoNovoJogo: jogoNovo,
      aoProgresso: aoConquistas,
      aoAjuda: () => telas.ir('help'),
      aoOpcoes: paraOpcoes,
      aoCreditos: () => telas.ir('credits'),
      aoSair: dependencias.sair,
    }),
    pausado: criarTelaDaPausa(ui, {
      aoRetomar: retomar,
      aoProgresso: aoConquistas,
      aoAjuda: () => telas.ir('help'),
      aoOpcoes: paraOpcoes,
      aoMenu() {
        dependencias
          .salvar()
          .catch((erro: unknown) => console.warn(erro))
          .finally(paraMenu);
      },
    }),
    resultado: criarResultado(ui, { aoAndar: retomar, aoNovoJogo: jogoNovo, aoMenu: paraMenu }),
    confirmar: criarConfirmar(
      ui,
      () => comecarJogoNovo(dependencias, telas),
      () => telas.fundo(),
    ),
    opcoes: criarOpcoes(ui, {
      aoMudar(chave: ChaveDaOpcao, valor) {
        opcoes.set(chave, valor);
        if (chave === 'fullscreen') dependencias.definirTelaCheia(valor === true);
      },
      aoZerar(chaves) {
        opcoes.zerar(chaves);
        if (chaves.includes('fullscreen')) dependencias.definirTelaCheia(false);
      },
      aoFundo: () => telas.fundo(),
    }),
    progresso: criarProgresso(ui, () => telas.fundo()),
    map: criarMapaDaPraca(ui, {
      aoIr(regiao) {
        telas.ir('playing');
        dependencias.irParaRegiao(regiao);
      },
      aoAreas: () => telas.ir('achievements'),
      aoFechar: () => telas.ir('playing'),
    }),
    ajuda: criarAjuda(ui, () => telas.fundo()),
    creditos: criarCreditos(ui, () => telas.fundo()),
    shop: criarLoja(ui, {
      aoComprar: (melhoria) => jogo.fazer({ type: 'comprarMelhoria', melhoria }),
      aoComprarFerramenta: (ferramenta) => {
        const primeiro = (jogo.estado.ferramentas.niveis[ferramenta] ?? 0) === 0;
        jogo.fazer({ type: 'comprarFerramenta', ferramenta });
        // Ferramenta nova vai para a mão e a loja fecha logo: a pessoa já experimenta.
        if (primeiro && jogo.estado.ferramentas.segurado === ferramenta) {
          setTimeout(() => {
            if (telas.atual() === 'shop') retomar();
          }, LOJA.msParaFecharDepoisComprar);
        }
      },
      aoFechar: retomar,
    }),
  };
}

type Desenhos = ReturnType<typeof criarDesenhos>;

/** As telas que o menu abre por cima dele. */
const SOBRE_MENU: readonly Tela[] = ['options', 'confirm', 'achievements', 'credits', 'help'];

function mostrarMenu(desenhos: Desenhos, dependencias: DependenciasDoFluxo, from: Tela): void {
  desenhos.menu.mostrar({
    podeContinuar: jaRodou(dependencias),
    limpoEmPorcentagem: Math.floor(pegarLimpoEmPorcentagem(dependencias.jogo.estado)),
    fresco: !SOBRE_MENU.includes(from),
  });
}

/** O que houve com a partida salva, dito uma vez, na primeira chegada ao menu. */
function criarAvisoDoSalvamento(
  dependencias: DependenciasDoFluxo,
  jogoNovo: () => void,
): () => void {
  let tipo = dependencias.avisoDoSalvamento;
  return () => {
    if (!tipo) return;
    const recomecar = { rotulo: 'menu.newGame', run: jogoNovo } as const;
    const botoes = {
      changed: [{ rotulo: 'notice.ok' } as const],
      old: [recomecar],
      broken: [recomecar, { rotulo: 'result.menu' } as const],
    }[tipo];
    criarAviso(dependencias.ui, {
      titulo: `notice.${tipo}.title`,
      texto: t(`notice.${tipo}.text`),
      botoes,
    });
    tipo = null;
  };
}

/** A tela abre na hora; os três pares entram quando as regiões terminam de carregar. */
function mostrarResultado(desenhos: Desenhos, dependencias: DependenciasDoFluxo): void {
  const { estado } = dependencias.jogo;
  desenhos.resultado.mostrar(
    estado,
    dependencias.pegarRegistro(),
    dependencias.desenho.comparar(estado),
  );
  dependencias.desenho
    .compararCidade(estado)
    .then(desenhos.resultado.fotos)
    .catch((erro: unknown) => console.error('Fotos do antes e depois falharam', erro));
}

function mostrarTela(
  tela: Tela,
  desenhos: Desenhos,
  dependencias: DependenciasDoFluxo,
  from: Tela,
): void {
  const { estado } = dependencias.jogo;
  if (tela === 'title') desenhos.titulo.mostrar();
  if (tela === 'menu') mostrarMenu(desenhos, dependencias, from);
  if (tela === 'paused') desenhos.pausado.mostrar(estado);
  if (tela === 'result') mostrarResultado(desenhos, dependencias);
  if (tela === 'shop') desenhos.shop.abrir(estado);
  if (tela === 'collection') {
    dependencias.jogo.fazer({ type: 'abrirColecao' });
    desenhos.progresso.mostrar(estado, dependencias.pegarConquistas(), 'rares');
  }
  if (tela === 'map') desenhos.map.mostrar(estado);
  if (tela === 'confirm') desenhos.confirmar.mostrar(Math.floor(pegarLimpoEmPorcentagem(estado)));
  if (tela === 'achievements')
    desenhos.progresso.mostrar(estado, dependencias.pegarConquistas(), 'areas');
  if (tela === 'options') desenhos.opcoes.mostrar();
  if (tela === 'credits') desenhos.creditos.mostrar();
  if (tela === 'help') desenhos.ajuda.mostrar(pegarAparelho(), estado.regioesAbertas);
}

/** A aba pedida pela foto (`?tela=Progresso-raros`), só em desenvolvimento. */
function escutarAbasDoDesenvolvimento(desenhos: Desenhos): void {
  const abas: Record<string, () => void> = {
    raros: () => desenhos.progresso.pick('rares'),
    conquistas: () => desenhos.progresso.pick('achievements'),
    imagem: () => desenhos.opcoes.pick('video'),
    jogo: () => desenhos.opcoes.pick('game'),
    controles: () => desenhos.opcoes.pick('controls'),
    acessibilidade: () => desenhos.opcoes.pick('accessibility'),
    controle: () => desenhos.ajuda.pick('pad'),
  };
  window.addEventListener('dev:tab', (evento) => abas[(evento as CustomEvent<string>).detail]?.());
}

/** Liga a máquina de telas ao que aparece, à pausa e ao mouse. */
export function criarFluxo(dependencias: DependenciasDoFluxo): Fluxo {
  const telas: Telas = criarTelas((tela, from) => aplicar(tela, from));
  const desenhos = criarDesenhos(dependencias, telas);
  const avisarSalvamento = criarAvisoDoSalvamento(dependencias, () =>
    comecarJogoNovo(dependencias, telas),
  );

  const aplicar = (tela: Tela, from: Tela): void => {
    for (const desenho of Object.values(desenhos)) desenho.esconder();
    mostrarTela(tela, desenhos, dependencias, from);
    if (tela === 'menu') avisarSalvamento();
    if (SOBRE_MENU.includes(tela) && telas.sobreMenu()) desenhos.menu.manterFundo();
    const tocando = tela === 'playing';
    dependencias.pausa.set('menu', !tocando);
    dependencias.controles().definirMenuAberto(!tocando);
    dependencias.desenho.definirFerramentaVisivel(!telas.sobreMenu());
    dependencias.painel.definirVisivel(tocando);
    // A câmera do menu mexe no campo de visão escolhido: repõe ao sair.
    definirCampoDeVisao(dependencias.desenho.camera, dependencias.opcoes.get().fovDegrees);
  };

  dependencias.opcoes.escutar((opcoes) => {
    desenhos.opcoes.atualizar(opcoes);
    definirCampoDeVisao(dependencias.desenho.camera, opcoes.fovDegrees);
    dependencias.desenho.definirEscalaDoTremor(opcoes.shakePercent / 50);
    dependencias.desenho.definirEscalaDoBrilho(opcoes.reduceGlow ? BRILHO_REDUZIDO : 1);
    dependencias.definirDicasLigadas(opcoes.showHints);
    document.documentElement.toggleAttribute(
      'data-big',
      opcoes.uiScalePercent > GRANDE_DO_UI_EM_PORCENTAGEM,
    );
    // Na raiz: é lá que `--tamanho-jogo` é calculado.
    document.documentElement.style.setProperty('--escala', String(opcoes.uiScalePercent / 100));
    dependencias.audio.definirVolumes({
      geral: opcoes.masterVolume / 100,
      musica: opcoes.musicVolume / 100,
      efeitos: opcoes.effectsVolume / 100,
      ambiente: opcoes.ambienceVolume / 100,
    });
  });
  dependencias.jogo.canal.escutar((evento) => {
    const comprado = evento.type === 'melhoriaComprada' || evento.type === 'ferramentaComprada';
    if (comprado) desenhos.shop.atualizar(dependencias.jogo.estado);
  });
  window.addEventListener('keydown', (evento) => {
    if (evento.code === 'KeyM' && !evento.repeat) {
      // M abre o mapa da cidade jogando e fecha com a mesma tecla.
      if (telas.atual() === 'playing') telas.ir('map');
      else if (telas.atual() === 'map') telas.fundo();
      return;
    }
    if (evento.code !== 'Escape' || evento.repeat) return;
    // Jogando, o Esc pausa; nas telas, volta um passo.
    if (telas.atual() === 'playing') telas.ir('paused');
    else telas.fundo();
  });
  escutarSetasDoMenu(dependencias.ui);
  comecarControleDoMenu(dependencias.ui, telas);
  if (import.meta.env.DEV) escutarAbasDoDesenvolvimento(desenhos);
  aplicar('title', 'title');
  return { telas };
}
