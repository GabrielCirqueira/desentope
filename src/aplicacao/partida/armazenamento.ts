// Lê e grava o que fica guardado entre uma vez e outra: opções, melhor tempo e partida.
import { CHAVE_DAS_CONQUISTAS } from '#aplicacao/partida/conquistas';
import { IDS_DA_MELHORIA, MELHORIAS } from '#configuracao/comercio/melhorias';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { IDS_DA_ATIVIDADE } from '#configuracao/lixo/tipos-de-alvo';
import { SALVAMENTO } from '#configuracao/partida/salvamento';
import {
  NIVEIS_DA_QUALIDADE,
  type NivelDaQualidade,
  QUALIDADE,
} from '#configuracao/qualidade/niveis';
import { RAROS } from '#configuracao/raros/raros';
import { IDS_DA_REGIAO } from '#configuracao/regioes/regioes';
import {
  interpretarConquistas,
  interpretarMelhorEmSegundos,
} from '#plataforma/partida-salva/conferir';
import type { LimitesDoSalvamento } from '#plataforma/partida-salva/conferir-campos';
import { carregarJogo, type SalvamentoCarregado } from '#plataforma/partida-salva/guardar-e-abrir';
import { escreverComSeguranca, lerComSeguranca, type Plataforma } from '#plataforma/plataforma';
import { criarAlvos } from '#regras/lixo/alvos/criar-alvos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const CHAVE_DAS_OPCOES = 'settings';
const CHAVE_DA_QUALIDADE_AUTOMATICA = 'quality.auto';
// O melhor tempo antigo era de outro jogo: a chave nova o deixa para trás.
const MELHOR_CHAVE = 'best.v5';

export const LIMITES: LimitesDoSalvamento = {
  idsDoRaro: RAROS.map((raro) => raro.id),
  pecasDoAlvoPorMapa: Object.fromEntries(
    SALVAMENTO.versoesDoMapaAceitas.map((versao) => [
      versao,
      criarAlvos(dadosDaRegiao('plaza', versao)).map((alvo) => alvo.pecasRestantes),
    ]),
  ),
  niveisMaximos: Object.fromEntries(IDS_DA_MELHORIA.map((id) => [id, MELHORIAS[id].nivelMaximo])),
  areasDaMochila: MATERIAIS.length,
  quantidadeDeAreas: AREAS.length,
  idsDaAtividade: IDS_DA_ATIVIDADE,
  idsDaRegiao: IDS_DA_REGIAO,
};

export interface Guardado {
  salvar: SalvamentoCarregado;
  /** Ainda sem validar: quem valida é o guardador de opções. */
  opcoes: unknown;
  melhorEmSegundos: number | null;
  conquistas: string[];
}

/** Só as opções, ainda sem validar: o desenho precisa delas antes de a partida carregar. */
export async function lerOpcoes(plataforma: Plataforma): Promise<unknown> {
  const texto = await lerComSeguranca(plataforma, CHAVE_DAS_OPCOES);
  try {
    return texto === null ? null : JSON.parse(texto);
  } catch (erro) {
    console.warn('Opções ilegíveis, voltando ao padrão', erro);
    return null;
  }
}

export function escreverMelhor(plataforma: Plataforma, segundos: number): void {
  escreverComSeguranca(plataforma, MELHOR_CHAVE, String(segundos)).catch((erro: unknown) =>
    console.warn(erro),
  );
}

/** Termina quando gravou. */
function salvarOpcoes(plataforma: Plataforma, opcoes: object): Promise<void> {
  return escreverComSeguranca(plataforma, CHAVE_DAS_OPCOES, JSON.stringify(opcoes));
}

/** As opções ficam separadas da partida. */
export function escreverOpcoes(plataforma: Plataforma, opcoes: object): void {
  salvarOpcoes(plataforma, opcoes).catch((erro: unknown) => console.warn(erro));
}

export async function lerGuardado(plataforma: Plataforma): Promise<Guardado> {
  try {
    const salvar = await carregarJogo(plataforma, LIMITES);
    const melhorEmSegundos = interpretarMelhorEmSegundos(
      await lerComSeguranca(plataforma, MELHOR_CHAVE),
    );
    const conquistas = interpretarConquistas(
      await lerComSeguranca(plataforma, CHAVE_DAS_CONQUISTAS),
    );
    return { salvar, opcoes: await lerOpcoes(plataforma), melhorEmSegundos, conquistas };
  } catch (erro) {
    // Navegador sem armazenamento: joga sem salvar, mas avisa no console.
    console.warn(erro);
    return { salvar: { situacao: 'empty' }, opcoes: null, melhorEmSegundos: null, conquistas: [] };
  }
}

export interface NivelAutomatico {
  nivel: NivelDaQualidade;
  nomeDaPlaca: string | null;
  regra: number;
}

/** O nível que o jogo escolheu sozinho (nunca o da pessoa), com a placa e a versão da regra. */
export async function lerNivelAutomatico(plataforma: Plataforma): Promise<NivelAutomatico | null> {
  const texto = await lerComSeguranca(plataforma, CHAVE_DA_QUALIDADE_AUTOMATICA);
  if (texto === null) return null;
  try {
    const bruto: unknown = JSON.parse(texto);
    if (typeof bruto !== 'object' || bruto === null) return null;
    const { level: nivel, gpuName: nomeDaPlaca, rule: regra } = bruto as Record<string, unknown>;
    const conhecido = NIVEIS_DA_QUALIDADE.find((item) => item === nivel);
    if (!conhecido || typeof regra !== 'number') return null;
    return {
      nivel: conhecido,
      nomeDaPlaca: typeof nomeDaPlaca === 'string' ? nomeDaPlaca : null,
      regra,
    };
  } catch (erro) {
    console.warn('Nível automático ilegível, medindo de novo', erro);
    return null;
  }
}

export async function salvarNivelAutomatico(
  plataforma: Plataforma,
  valor: { nivel: NivelDaQualidade; nomeDaPlaca: string | null },
): Promise<void> {
  const dados = {
    level: valor.nivel,
    gpuName: valor.nomeDaPlaca,
    rule: QUALIDADE.versaoDaRegraAutomatica,
  };
  await escreverComSeguranca(plataforma, CHAVE_DA_QUALIDADE_AUTOMATICA, JSON.stringify(dados));
}
