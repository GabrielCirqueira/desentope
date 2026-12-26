// A troca de ferramenta de chão: a velha encolhe, a nova entra girando, e a mão desce e sobe.
import { DESENHO_DA_FERRAMENTA } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { DESENHO_DA_FERRAMENTA_DO_CHAO as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import { FERRAMENTAS_DO_CHAO, type TipoDaFerramentaDoChao } from '#configuracao/lodo/escovoes';

/** A largura nova chega depressa, mas não de um quadro para o outro. */
function suavizarLargura(largura: number, desejado: number, dtEmSegundos: number): number {
  if (largura === 0) return desejado;
  return (
    largura +
    (desejado - largura) * Math.min(1, dtEmSegundos / VIEW.suavizarDoCrescimentoEmSegundos)
  );
}

/** Que ferramenta se vê, com que tamanho: na troca, a velha encolhe e a nova entra girando. */
export function criarTroca() {
  let atual: TipoDaFerramentaDoChao | null = null;
  let saindo: TipoDaFerramentaDoChao | null = null;
  let restante = 0;
  let largura = 0;
  const pose = {
    tipo: 'brush' as TipoDaFerramentaDoChao,
    larguraEmMetros: 1,
    escala: 1,
    rodopio: 0,
  };
  return (nivel: number, dtEmSegundos: number) => {
    const agora = FERRAMENTAS_DO_CHAO[nivel] ?? { tipo: 'brush' as const, larguraEmMetros: 1 };
    if (agora.tipo !== atual) {
      saindo = atual;
      atual = agora.tipo;
      restante = saindo ? VIEW.encolhimentoEmSegundos + VIEW.rodopioEmSegundos : 0;
    }
    restante = Math.max(0, restante - dtEmSegundos);
    const encolhendo = restante > VIEW.rodopioEmSegundos && saindo !== null;
    largura = suavizarLargura(largura, agora.larguraEmMetros, dtEmSegundos);
    pose.tipo = encolhendo && saindo ? saindo : agora.tipo;
    pose.larguraEmMetros = largura;
    pose.escala = encolhendo
      ? (restante - VIEW.rodopioEmSegundos) / VIEW.encolhimentoEmSegundos
      : 1;
    pose.rodopio = encolhendo ? 0 : (restante / VIEW.rodopioEmSegundos) * Math.PI * 2;
    return pose;
  };
}

/**
 * O quanto o Escovão está na mão, de 0 a 1. Ele desce na primeira metade da troca; entrando, espera
 * a outra ferramenta descer e sobe na segunda.
 */
export function criarPronto() {
  const meio = DESENHO_DA_FERRAMENTA.trocaEmSegundos / 2;
  let segundos = 0;
  return (segurado: boolean, dtEmSegundos: number): number => {
    if (segurado) segundos = Math.min(2 * meio, Math.max(0, segundos) + dtEmSegundos);
    else segundos = Math.max(0, Math.min(2 * meio, segundos) - dtEmSegundos);
    return Math.max(0, segundos - meio) / meio;
  };
}
