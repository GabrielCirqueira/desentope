// Escolhe o nível de imagem e vigia se o computador dá conta dele.
import {
  lerNivelAutomatico,
  lerOpcoes,
  salvarNivelAutomatico,
  salvarOpcoes,
} from '#aplicacao/partida/armazenamento';
import { sanearOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { type NivelDaQualidade, QUALIDADE } from '#configuracao/qualidade/niveis';
import { nivelBaixo } from '#desenho/qualidade/escolha-do-nivel';
import { criarVigiaLenta } from '#desenho/qualidade/nivel-automatico';
import { criarAviso } from '#interface/painel/avisos/aviso-de-qualidade';
import type { Plataforma } from '#plataforma/plataforma';
import { t } from '#textos/textos';

export interface OpcoesDaVigiaDaQualidade {
  raiz: HTMLElement;
  plataforma: Plataforma;
  nivel: NivelDaQualidade;
  /** O que está nas opções: "auto" ou um nível. */
  escolha: string;
  desenhistaDoPrograma: boolean;
  nomeDaPlaca: string | null;
}

/** Grava o nível mais baixo nas opções e reinicia: o antialias só muda ao criar o desenho. */
async function baixoERecomecar(
  opcoes: OpcoesDaVigiaDaQualidade,
  baixo: NivelDaQualidade,
): Promise<void> {
  const { plataforma, escolha, nomeDaPlaca } = opcoes;
  if (escolha === 'auto') {
    // Escolha do jogo: vale só para esta placa e esta versão da regra.
    await salvarNivelAutomatico(plataforma, { nivel: baixo, nomeDaPlaca });
  } else {
    const atual = sanearOpcoes(await lerOpcoes(plataforma));
    await salvarOpcoes(plataforma, { ...atual, quality: baixo });
  }
  window.location.reload();
}

/** O nível do modo automático: o que o jogo guardou para esta placa, ou o da regra. */
export async function escolherNivelAutomatico(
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

/** A cada quadro. Devolve verdadeiro no momento em que o jogo passa a ser considerado pesado. */
export type VigiaDaQualidade = (quadroEmSegundos: number, pausado: boolean) => boolean;

/**
 * Avisa quando não há placa de vídeo e sugere baixar a qualidade se o jogo ficar pesado: no jogo
 * só uma dica, e o aviso com os botões na próxima pausa. Nunca troca o nível sozinho.
 */
export function comecarVigiaDaQualidade(opcoes: OpcoesDaVigiaDaQualidade): VigiaDaQualidade {
  const { raiz, nivel, escolha, desenhistaDoPrograma } = opcoes;
  if (desenhistaDoPrograma) {
    criarAviso(raiz, {
      titulo: 'notice.noGpu.title',
      texto: t('notice.noGpu.text'),
      botoes: [{ rotulo: 'notice.understood' }],
    });
  }
  const baixo = nivelBaixo(nivel);
  if (baixo === null) return () => false;
  const vigia = criarVigiaLenta({ automatico: escolha === 'auto' });
  let pendente = false;
  const recomecar = (): void => {
    baixoERecomecar(opcoes, baixo).catch((erro: unknown) => console.warn(erro));
  };
  const mostrarAviso = (): void => {
    criarAviso(raiz, {
      titulo: 'notice.slow.title',
      texto: t('notice.slow.text'),
      botoes: [{ rotulo: 'notice.lower', run: recomecar }, { rotulo: 'notice.later' }],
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
