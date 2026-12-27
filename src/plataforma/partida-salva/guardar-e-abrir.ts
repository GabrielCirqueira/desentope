// Grava, lê e apaga a partida.
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import type { LimitesDoSalvamento } from '#plataforma/partida-salva/conferir-campos';
import {
  MAIS_ANTIGO_CONVERSIVEL,
  VERSAO_DO_SALVAMENTO,
} from '#plataforma/partida-salva/conversoes';
import {
  escreverComSeguranca,
  lerComSeguranca,
  type Plataforma,
  tirarComSeguranca,
} from '#plataforma/plataforma';
import type { Retrato } from '#regras/partida/partida-salva';

const CHAVE_DO_SALVAMENTO = 'save';
const CHAVE_QUEBRADA = 'save.broken';

export type SalvamentoCarregado =
  | { situacao: 'empty' }
  /** `changed`: veio de uma versão anterior e foi convertida agora. */
  | { situacao: 'ok'; retrato: Retrato; mudou: boolean }
  | { situacao: 'broken' }
  /** Partida de uma versão anterior: não tem equivalente; a cópia fica guardada. */
  | { situacao: 'old' };

/** O número de versão do arquivo, se der para ler; senão null. */
function lerVersao(texto: string): number | null {
  try {
    const bruto: unknown = JSON.parse(texto);
    const versao =
      typeof bruto === 'object' && bruto !== null ? (bruto as { version?: unknown }).version : null;
    return typeof versao === 'number' && Number.isInteger(versao) ? versao : null;
  } catch {
    return null;
  }
}

/** Sem partida, tenta a cópia posta de lado: a versão de hoje pode saber abrir o que outra recusou. */
async function recuperarQuebrada(
  plataforma: Plataforma,
  limites: LimitesDoSalvamento,
): Promise<SalvamentoCarregado> {
  const texto = await plataforma.ler(CHAVE_QUEBRADA);
  const retrato = texto === null ? null : interpretarSalvamento(texto, limites);
  if (!retrato) return { situacao: 'empty' };
  await salvarJogo(plataforma, retrato);
  // Fora daqui, para não voltar quando a pessoa apagar a partida.
  await plataforma.tirar(CHAVE_QUEBRADA);
  return { situacao: 'ok', retrato, mudou: false };
}

export async function carregarJogo(
  plataforma: Plataforma,
  limites: LimitesDoSalvamento,
): Promise<SalvamentoCarregado> {
  const texto = await lerComSeguranca(plataforma, CHAVE_DO_SALVAMENTO);
  if (texto === null) return recuperarQuebrada(plataforma, limites);
  const retrato = interpretarSalvamento(texto, limites);
  const versao = lerVersao(texto);
  if (retrato) {
    const mudou = versao !== null && versao < VERSAO_DO_SALVAMENTO;
    // Grava já na versão nova: o aviso de "mudou" aparece uma vez só.
    if (mudou)
      await escreverComSeguranca(plataforma, CHAVE_DO_SALVAMENTO, empacotarSalvamento(retrato));
    return { situacao: 'ok', retrato, mudou };
  }
  if (versao !== null && versao < MAIS_ANTIGO_CONVERSIVEL) {
    // Guarda a cópia com o número da versão, para ninguém perder o que jogou.
    await plataforma.escrever(`${CHAVE_QUEBRADA}.v${versao}`, texto);
    await tirarComSeguranca(plataforma, CHAVE_DO_SALVAMENTO);
    return { situacao: 'old' };
  }
  // Arquivo quebrado nunca derruba o jogo: guarda uma cópia e começa novo.
  await plataforma.escrever(CHAVE_QUEBRADA, texto);
  await tirarComSeguranca(plataforma, CHAVE_DO_SALVAMENTO);
  return { situacao: 'broken' };
}

export function salvarJogo(plataforma: Plataforma, retrato: Retrato): Promise<void> {
  return escreverComSeguranca(plataforma, CHAVE_DO_SALVAMENTO, empacotarSalvamento(retrato));
}

export function apagarJogo(plataforma: Plataforma): Promise<void> {
  return tirarComSeguranca(plataforma, CHAVE_DO_SALVAMENTO);
}
