// Cria cada tela e diz o que os botões dela fazem.

import type { AvisoDoSalvamento } from '#aplicacao/abertura/avisos-do-salvamento';
import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { Pausa } from '#aplicacao/ciclo/pausa';
import type { Controles } from '#aplicacao/ligacoes/entrada';
import type { ListaDaConquista } from '#aplicacao/partida/conquistas';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { LOJA } from '#configuracao/painel/painel';
import type { ChaveDaOpcao } from '#configuracao/partida/opcoes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import type { Painel } from '#interface/painel/painel';
import { criarLoja } from '#interface/telas/barraca/barraca';
import { criarTitulo } from '#interface/telas/entrada/abertura';
import { criarMapaDaPraca } from '#interface/telas/mapa/mapa-da-cidade';
import { criarAjuda } from '#interface/telas/menu/como-jogar';
import { criarConfirmar } from '#interface/telas/menu/confirmar';
import { criarCreditos } from '#interface/telas/menu/creditos';
import { criarMenu } from '#interface/telas/menu/menu';
import { criarOpcoes } from '#interface/telas/menu/opcoes';
import { criarTelaDaPausa } from '#interface/telas/menu/pausa';
import { criarCaderno } from '#interface/telas/missoes/caderno';
import { criarProgresso } from '#interface/telas/progresso/progresso';
import { criarResultado } from '#interface/telas/progresso/resultado';
import { criarResultadoDaPraca } from '#interface/telas/progresso/resultado-da-praca';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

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

export function comecarJogoNovo(dependencias: DependenciasDoFluxo, telas: Telas): void {
  dependencias.jogo.carregar(criarEstadoInicial(dependencias.novoSemente()));
  dependencias.aoNovoJogo();
  telas.ir('playing');
}

/** Há partida em andamento para perder? */
export const jaRodou = (dependencias: DependenciasDoFluxo) =>
  dependencias.jogo.estado.segundosJogados > 0;

function criarTelaDeOpcoes({ ui, opcoes, definirTelaCheia }: DependenciasDoFluxo, telas: Telas) {
  return criarOpcoes(ui, {
    aoMudar(chave: ChaveDaOpcao, valor) {
      opcoes.set(chave, valor);
      if (chave === 'fullscreen') definirTelaCheia(valor === true);
    },
    aoZerar(chaves) {
      opcoes.zerar(chaves);
      if (chaves.includes('fullscreen')) definirTelaCheia(false);
    },
    aoFundo: () => telas.fundo(),
  });
}

function criarTelaDaLoja({ ui, jogo }: DependenciasDoFluxo, telas: Telas) {
  const retomar = () => telas.ir('playing');
  return criarLoja(ui, {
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
  });
}

function criarTelaDaPraca({ ui, jogo }: DependenciasDoFluxo, telas: Telas) {
  const retomar = () => telas.ir('playing');
  return criarResultadoDaPraca(ui, {
    aoFeira() {
      jogo.fazer({ type: 'irAoPortao', regiao: 'market' });
      retomar();
    },
    aoFicar: retomar,
  });
}

function abrirCaderno({ ui, jogo }: DependenciasDoFluxo, telas: Telas) {
  return criarCaderno(ui, {
    aoMarcar: (missao) => jogo.fazer({ type: 'marcarMissao', missao }),
    aoRecusar: () => jogo.fazer({ type: 'recusarPedido' }),
    aoFechar: () => telas.fundo(),
  });
}

export function criarDesenhos(dependencias: DependenciasDoFluxo, telas: Telas) {
  const { ui } = dependencias;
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
      aoMissoes: () => telas.ir('missions'),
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
    resultadoDaPraca: criarTelaDaPraca(dependencias, telas),
    confirmar: criarConfirmar(
      ui,
      () => comecarJogoNovo(dependencias, telas),
      () => telas.fundo(),
    ),
    opcoes: criarTelaDeOpcoes(dependencias, telas),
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
    caderno: abrirCaderno(dependencias, telas),
    shop: criarTelaDaLoja(dependencias, telas),
  };
}

export type Desenhos = ReturnType<typeof criarDesenhos>;
