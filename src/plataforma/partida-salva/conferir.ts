// Confere o arquivo salvo antes de usar.

import { partidaDoArquivo } from '#plataforma/partida-salva/arquivo-para-estado';
import {
  type Campos,
  ehNumero,
  ehObjeto,
  ehQuantidade,
  type LimitesDoSalvamento,
  temAlvosValidos,
  temFerramentasValidas,
  temInventarioValido,
  temReaberturaValida,
} from '#plataforma/partida-salva/conferir-campos';
import { converter, VERSAO_DO_SALVAMENTO } from '#plataforma/partida-salva/conversoes';
import { partidaParaArquivo } from '#plataforma/partida-salva/estado-para-arquivo';
import type { PartidaNoArquivo } from '#plataforma/partida-salva/formato';
import type { Retrato } from '#regras/partida/partida-salva';

/** A região atual e as guardadas: ausentes (partida antiga) valem; presentes, têm o formato. */
function temRegioesValidas(dados: Campos, limites: LimitesDoSalvamento): boolean {
  const {
    region: regiao,
    regionProgress: progressoDaRegiao,
    regionsOpen: regioesAbertas,
    regions: regioes,
  } = dados;
  if (
    regioesAbertas !== undefined &&
    !(
      Array.isArray(regioesAbertas) &&
      regioesAbertas.every((id) => limites.idsDaRegiao.includes(id as string))
    )
  )
    return false;
  if (regiao !== undefined && !limites.idsDaRegiao.includes(regiao as string)) return false;
  if (progressoDaRegiao !== undefined) {
    if (!ehObjeto(progressoDaRegiao)) return false;
    if (!Object.values(progressoDaRegiao).every((valor) => ehQuantidade(valor))) return false;
  }
  if (regioes === undefined) return true;
  if (!ehObjeto(regioes)) return false;
  return Object.entries(regioes).every(
    ([id, lugar]) =>
      limites.idsDaRegiao.includes(id) &&
      ehObjeto(lugar) &&
      Array.isArray(lugar.areas) &&
      Array.isArray(lugar.targets) &&
      typeof lugar.sludge === 'string' &&
      temReaberturaValida({ revival: lugar.revival }),
  );
}

/** Capítulos em andamento: ausentes (partida antiga) valem. */
function temObjetivosValidos({ chapterSteps: capitulos }: Campos): boolean {
  if (capitulos === undefined) return true;
  if (!ehObjeto(capitulos)) return false;
  return Object.values(capitulos).every(
    (capitulo) =>
      ehObjeto(capitulo) &&
      ehQuantidade(capitulo.paid) &&
      Array.isArray(capitulo.done) &&
      capitulo.done.every(ehQuantidade),
  );
}

/** Missão marcada e capítulos pagos: ausentes (partida antiga) valem. */
function temMissoesValidas({ trackedMission: marcada, chaptersPaid: pagos }: Campos): boolean {
  if (marcada !== undefined && marcada !== null && typeof marcada !== 'string') return false;
  return (
    pagos === undefined || (Array.isArray(pagos) && pagos.every((id) => typeof id === 'string'))
  );
}

function temRarosValidos(
  { raresFound: rarosAchados }: Campos,
  limites: LimitesDoSalvamento,
): boolean {
  if (!Array.isArray(rarosAchados)) return false;
  return rarosAchados.every((id) => limites.idsDoRaro.includes(id as string));
}

function temNumerosValidos({ stats: numeros }: Campos, limites: LimitesDoSalvamento): boolean {
  if (!ehObjeto(numeros) || !Array.isArray(numeros.layerEndSeconds)) return false;
  const { areaSeconds: areaEmSegundos, activitySeconds: atividadeEmSegundos } = numeros;
  if (!Array.isArray(areaEmSegundos) || !ehObjeto(atividadeEmSegundos)) return false;
  return (
    ehQuantidade(numeros.sales) &&
    ehNumero(numeros.walkedMeters) &&
    numeros.walkedMeters >= 0 &&
    numeros.layerEndSeconds.every(ehNumero) &&
    areaEmSegundos.length === limites.quantidadeDeAreas &&
    areaEmSegundos.every(ehNumero) &&
    limites.idsDaAtividade.every((id) => ehNumero(atividadeEmSegundos[id]))
  );
}

/** Os códigos guardados; o que não for texto é ignorado. */
export function interpretarConquistas(texto: string | null): string[] {
  try {
    const bruto: unknown = JSON.parse(texto ?? '[]');
    return Array.isArray(bruto) ? bruto.filter((codigo) => typeof codigo === 'string') : [];
  } catch (erro) {
    console.warn('Conquistas ilegíveis', erro);
    return [];
  }
}

/** O melhor tempo fica separado da partida: novo jogo não apaga. */
export function interpretarMelhorEmSegundos(texto: string | null): number | null {
  const valor = Number(texto ?? Number.NaN);
  return Number.isFinite(valor) && valor > 0 ? valor : null;
}

function temJogadorValido({ player: jogador, done: pronto }: Campos): boolean {
  if (!ehObjeto(jogador) || !ehObjeto(pronto)) return false;
  return (
    ['x', 'y', 'z', 'yaw', 'pitch'].every((chave) => ehNumero(jogador[chave])) &&
    Object.values(pronto).every((valor) => typeof valor === 'boolean')
  );
}

function ehRetrato(
  dados: Campos,
  limites: LimitesDoSalvamento,
): dados is Campos & PartidaNoArquivo {
  const { seed: semente, money: dinheiro, playSeconds: segundosJogados } = dados;
  return (
    ehQuantidade(semente) &&
    dados.mapVersion === limites.versaoDoMapa &&
    typeof dados.sludge === 'string' &&
    ehQuantidade(dinheiro) &&
    ehNumero(segundosJogados) &&
    segundosJogados >= 0 &&
    (dados.watered === undefined ||
      (Array.isArray(dados.watered) && dados.watered.every(ehQuantidade))) &&
    temAlvosValidos(dados, limites) &&
    temInventarioValido(dados, limites) &&
    temFerramentasValidas(dados) &&
    temReaberturaValida(dados) &&
    temRegioesValidas(dados, limites) &&
    temMissoesValidas(dados) &&
    temObjetivosValidos(dados) &&
    temRarosValidos(dados, limites) &&
    ['none', 'plug', 'draining', 'done'].includes(dados.finaleStage as string) &&
    temNumerosValidos(dados, limites) &&
    temJogadorValido(dados)
  );
}

export function empacotarSalvamento(retrato: Retrato): string {
  return JSON.stringify({ version: VERSAO_DO_SALVAMENTO, ...partidaParaArquivo(retrato) });
}

/** O conteúdo é `unknown` até passar campo a campo. Devolve null se não servir. */
export function interpretarSalvamento(texto: string, limites: LimitesDoSalvamento): Retrato | null {
  let bruto: unknown;
  try {
    bruto = JSON.parse(texto);
  } catch (erro) {
    console.warn('Arquivo de partida ilegível', erro);
    return null;
  }
  const dados = ehObjeto(bruto) ? converter(bruto) : null;
  if (!dados || !ehRetrato(dados, limites)) return null;
  return partidaDoArquivo(dados);
}
