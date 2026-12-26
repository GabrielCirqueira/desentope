// Escolhe o nível de imagem e vigia se o computador dá conta dele.
import { lerNivelAutomatico } from '#aplicacao/partida/armazenamento';
import { type NivelDaQualidade, QUALIDADE } from '#configuracao/qualidade/niveis';
import { nivelBaixo, resolverNivel } from '#desenho/qualidade/escolha-do-nivel';
import { criarVigiaLenta } from '#desenho/qualidade/nivel-automatico';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import type { Plataforma } from '#plataforma/plataforma';
import { t } from '#textos/textos';

/** O que se sabe da placa de vídeo deste computador. */
export interface Placa {
  nomeDaPlaca: string | null;
  desenhistaDoPrograma: boolean;
}

export interface OpcoesDaVigiaDaQualidade {
  raiz: HTMLElement;
  nivel: NivelDaQualidade;
  /** O que está nas opções: "auto" ou um nível. */
  escolha: string;
  aoBaixar(nivel: NivelDaQualidade): void;
}

/** O nível do modo automático: o que o jogo guardou para esta placa, ou o da regra. */
async function escolherNivelAutomatico(
  plataforma: Plataforma,
  nomeDaPlaca: string | null,
  reserva: NivelDaQualidade,
): Promise<NivelDaQualidade> {
  const guardado = await lerNivelAutomatico(plataforma);
  const valido =
    guardado &&
    guardado.nomeDaPlaca === nomeDaPlaca &&
    guardado.regra === QUALIDADE.versaoDaRegraAutomatica;
  return valido ? guardado.nivel : reserva;
}

/** O nível escolhido nas opções ou, no automático, o guardado para esta placa. */
export async function escolherNivel(
  plataforma: Plataforma,
  escolha: string,
  { nomeDaPlaca, desenhistaDoPrograma }: Placa,
): Promise<NivelDaQualidade> {
  const nivelDaRegra = resolverNivel(escolha, desenhistaDoPrograma);
  return escolha === 'auto'
    ? await escolherNivelAutomatico(plataforma, nomeDaPlaca, nivelDaRegra)
    : nivelDaRegra;
}

export function avisarSemPlaca(raiz: HTMLElement): void {
  criarAviso(raiz, {
    titulo: 'notice.noGpu.title',
    texto: t('notice.noGpu.text'),
    botoes: [{ rotulo: 'notice.understood' }],
  });
}

/** A cada quadro. Devolve verdadeiro no momento em que o jogo passa a ser considerado pesado. */
export type VigiaDaQualidade = (quadroEmSegundos: number, pausado: boolean) => boolean;

/**
 * Sugere baixar a qualidade se o jogo ficar pesado: no jogo
 * só uma dica, e o aviso com os botões na próxima pausa. Nunca troca o nível sozinho.
 */
export function comecarVigiaDaQualidade(opcoes: OpcoesDaVigiaDaQualidade): VigiaDaQualidade {
  const { raiz, nivel, escolha, aoBaixar } = opcoes;
  const baixo = nivelBaixo(nivel);
  if (baixo === null) return () => false;
  const vigia = criarVigiaLenta({ automatico: escolha === 'auto' });
  let pendente = false;
  const mostrarAviso = (): void => {
    criarAviso(raiz, {
      titulo: 'notice.slow.title',
      texto: t('notice.slow.text'),
      botoes: [{ rotulo: 'notice.lower', run: () => aoBaixar(baixo) }, { rotulo: 'notice.later' }],
    });
  };
  return (quadroEmSegundos, pausado) => {
    if (pendente && pausado) {
      pendente = false;
      mostrarAviso();
    }
    const lento = vigia.acrescentar(quadroEmSegundos);
    pendente ||= lento;
    return lento;
  };
}
