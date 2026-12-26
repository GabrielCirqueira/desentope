// Troca o nível de imagem com o jogo aberto: carrega o novo por trás e só então troca a cena.
import { carregarModelosDoNivel } from '#aplicacao/abertura/carregar-modelos';
import type { CenaTrocavel } from '#aplicacao/ligacoes/cena-trocavel';
import {
  comecarVigiaDaQualidade,
  escolherNivel,
  type Placa,
  type VigiaDaQualidade,
} from '#aplicacao/ligacoes/qualidade';
import { salvarNivelAutomatico } from '#aplicacao/partida/armazenamento';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { AJUSTES_DA_QUALIDADE, type NivelDaQualidade } from '#configuracao/qualidade/niveis';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarDesenhoDaCena } from '#desenho/cena/cena';
import { ajustarDesenhista, type criarDesenhista } from '#desenho/cena/desenhista';
import { type AcervoDeModelos, criarAcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarResolucaoAjustavel } from '#desenho/qualidade/resolucao-que-se-ajusta';
import { pegarModelosDaRegiao } from '#desenho/regioes/regiao';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import { criarPlacaDaTroca } from '#interface/painel/avisos/trocando-graficos';
import type { Plataforma } from '#plataforma/plataforma';
import { t } from '#textos/textos';

export interface OpcoesDaTroca {
  raiz: HTMLElement;
  plataforma: Plataforma;
  desenhista: ReturnType<typeof criarDesenhista>;
  placa: Placa;
  nivel: NivelDaQualidade;
  /** O que está nas opções: "auto" ou um nível. */
  escolha: string;
  modelos: AcervoDeModelos;
  cena: CenaTrocavel;
  aoTrocar(nivel: NivelDaQualidade, escolha: string): void;
}

/** Deixa a plaquinha aparecer antes da montagem da cena, que segura a tela por um instante. */
const proximoQuadro = (): Promise<void> =>
  new Promise((resolver) => requestAnimationFrame(() => setTimeout(resolver)));

/** Entre um pedido e outro a pessoa pode ter ido a mais uma região: confere até não faltar nenhuma. */
async function completarRegioes(modelos: AcervoDeModelos, cena: CenaTrocavel): Promise<void> {
  const prontas = new Set<IdDaRegiao>();
  for (;;) {
    const falta = [...cena.regioes].find((regiao) => !prontas.has(regiao));
    if (!falta) return;
    await modelos.carregarRegiao(falta, pegarModelosDaRegiao(falta));
    prontas.add(falta);
  }
}

/** A cena, os modelos e a resolução do nível em uso, e como passar para outro. */
function criarNivelEmUso(opcoes: OpcoesDaTroca) {
  const { raiz, desenhista, cena } = opcoes;
  let { nivel, modelos } = opcoes;
  const criarResolucao = () =>
    criarResolucaoAjustavel(desenhista, raiz, AJUSTES_DA_QUALIDADE[nivel]);
  let resolucao = criarResolucao();

  /** Tudo de uma vez, entre dois quadros: ninguém vê a cena pela metade. */
  const montar = (novoNivel: NivelDaQualidade, novos: AcervoDeModelos): void => {
    const ajuste = AJUSTES_DA_QUALIDADE[novoNivel];
    try {
      ajustarDesenhista(desenhista, raiz, ajuste);
      cena.trocar(criarDesenhoDaCena(desenhista, novos, ajuste));
    } catch (erro) {
      ajustarDesenhista(desenhista, raiz, AJUSTES_DA_QUALIDADE[nivel]);
      throw erro;
    }
    modelos.dispose();
    modelos = novos;
    nivel = novoNivel;
    resolucao.dispose();
    resolucao = criarResolucao();
  };

  return {
    nivel: () => nivel,
    acrescentar: (quadroEmSegundos: number) => resolucao.acrescentar(quadroEmSegundos),
    /** Se a pessoa desistir durante a carga, a cena fica como estava. */
    async passarPara(novoNivel: NivelDaQualidade, desistiu: () => boolean): Promise<void> {
      const novos = criarAcervoDeModelos(AJUSTES_DA_QUALIDADE[novoNivel]);
      try {
        await carregarModelosDoNivel(novos, [...cena.regioes], () => undefined);
        await proximoQuadro();
        await completarRegioes(novos, cena);
        if (desistiu()) novos.dispose();
        else montar(novoNivel, novos);
      } catch (erro) {
        novos.dispose();
        throw erro;
      }
    },
  };
}

function avisarFalha(raiz: HTMLElement): void {
  criarAviso(raiz, {
    titulo: 'notice.swapFailed.title',
    texto: t('notice.swapFailed.text'),
    botoes: [{ rotulo: 'notice.understood' }],
  });
}

/** Uma troca por vez; quem muda de ideia no meio recebe a última escolha. */
function criarFila(
  opcoes: OpcoesDaTroca,
  emUso: ReturnType<typeof criarNivelEmUso>,
  aoValer: (escolha: string) => void,
) {
  const { raiz, plataforma, placa } = opcoes;
  const plaquinha = criarPlacaDaTroca(raiz);
  let { escolha } = opcoes;
  let ocupado = false;
  return async (guardador: GuardadorDeOpcoes): Promise<void> => {
    if (ocupado) return;
    ocupado = true;
    const pedida = (): string => guardador.get().quality;
    try {
      do {
        const nova = pedida();
        const nivel = await escolherNivel(plataforma, nova, placa);
        plaquinha.definirVisivel(nivel !== emUso.nivel());
        if (nivel !== emUso.nivel()) await emUso.passarPara(nivel, () => pedida() !== nova);
        // Quem desistiu no meio continua no nível de antes: a volta seguinte resolve.
        if (nivel === emUso.nivel()) escolha = nova;
      } while (pedida() !== escolha);
      aoValer(escolha);
    } catch (erro) {
      console.warn(erro);
      guardador.set('quality', escolha);
      avisarFalha(raiz);
    } finally {
      ocupado = false;
      plaquinha.definirVisivel(false);
    }
  };
}

export function criarTrocaDeQualidade(opcoes: OpcoesDaTroca) {
  const { raiz, plataforma, placa } = opcoes;
  const emUso = criarNivelEmUso(opcoes);
  let guardador: GuardadorDeOpcoes | null = null;

  const criarVigia = (escolha: string): VigiaDaQualidade =>
    comecarVigiaDaQualidade({
      ...{ raiz, nivel: emUso.nivel(), escolha },
      aoBaixar(baixo) {
        baixar(escolha, baixo).catch((erro: unknown) => console.warn(erro));
      },
    });
  let vigia = criarVigia(opcoes.escolha);
  const trocar = criarFila(opcoes, emUso, (escolha) => {
    vigia = criarVigia(escolha);
    opcoes.aoTrocar(emUso.nivel(), escolha);
  });
  const baixar = async (escolha: string, baixo: NivelDaQualidade): Promise<void> => {
    if (!guardador) return;
    if (escolha !== 'auto') return guardador.set('quality', baixo);
    // Escolha do jogo: vale só para esta placa e esta versão da regra.
    await salvarNivelAutomatico(plataforma, { nivel: baixo, nomeDaPlaca: placa.nomeDaPlaca });
    await trocar(guardador);
  };

  return {
    vigia: ((quadro, pausado) => vigia(quadro, pausado)) satisfies VigiaDaQualidade,
    /** Um quadro: a resolução sobe e desce sozinha. */
    acrescentar: emUso.acrescentar,
    /** Passa a obedecer às opções. */
    ligar(opcoesGuardadas: GuardadorDeOpcoes): void {
      guardador = opcoesGuardadas;
      let vista: string = opcoesGuardadas.get().quality;
      opcoesGuardadas.escutar((opcoesNovas) => {
        if (opcoesNovas.quality === vista) return;
        vista = opcoesNovas.quality;
        void trocar(opcoesGuardadas);
      });
    },
  };
}
