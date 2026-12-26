// Os sons de golpe, gesto e batida.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { IdDaFerramenta } from '#configuracao/ferramentas/comum/ferramentas';
import { pegarEtapaDaRachadura, pegarMaterial } from '#configuracao/lixo/materiais';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { AUDIO } from '#configuracao/som/volumes-e-canais';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

/** O evento de tirar a peça vem logo depois do de catar, no mesmo passo. */
export const PULAR_DA_ESCOLHA_EM_MS = 20;

export const material = (indiceDaArea: number) => pegarMaterial(MATERIAIS[indiceDaArea]?.id);

/** Mão, pá e gancho soam a cada puxada; mangueira e sucção soam enquanto ligadas. */
export function tocarFerramenta(audio: MotorDoAudio, ferramenta: IdDaFerramenta): void {
  if (ferramenta === 'hand' || ferramenta === 'shovel' || ferramenta === 'hook')
    audio.tocar(ferramenta);
}

/** A peça que o gancho solta do monte estala. */
export function tocarEstalo(audio: MotorDoAudio, ferramenta: IdDaFerramenta): void {
  const { volume, inclinacao } = AUDIO.estaloDoGancho;
  if (ferramenta === 'hook') audio.tocar('pullWood', volume, 0, inclinacao);
}

/** A peça rachando soa cada vez mais grave. */
export function tocarBatida(audio: MotorDoAudio, indiceDaArea: number, dano: number): void {
  const resistencia = MATERIAIS[indiceDaArea]?.resistencia ?? 1;
  const etapa = pegarEtapaDaRachadura(material(indiceDaArea), dano / resistencia);
  const inclinacao = 1 - etapa * AUDIO.passoDaInclinacaoDaRachadura;
  audio.tocar(material(indiceDaArea).som, AUDIO.volumeDaBatida, 0, inclinacao);
}

/** A peça cai na mochila de lona (ou é engolida pela sucção), baixinho, logo depois. */
export function tocarNaMochila(
  audio: MotorDoAudio,
  ferramenta: IdDaFerramenta,
  paraMochila: boolean,
): void {
  if (paraMochila) audio.tocar(ferramenta === 'suction' ? 'suctionIn' : 'backpackIn', 1, 0.12);
}

export interface Tocado {
  dano: number;
  ferramenta: IdDaFerramenta;
  descrever(alvo: number): { tipo: TipoDoAlvo; model: NomeDoModelo | null } | null;
}

/** Catar vários de uma vez: no máximo 3 sons, cada um mais agudo que o anterior. */
export function tocarEscolhas(audio: MotorDoAudio, quantidade: number): void {
  const sons = Math.min(quantidade, AUDIO.sonsDaEscolhaMaxima);
  for (let i = 0; i < sons; i++) {
    audio.tocar(
      'pick',
      1,
      i * AUDIO.vaoDaEscolhaEmSegundos,
      1 + i * AUDIO.passoDaInclinacaoDaEscolha,
    );
  }
}

/** O golpe do machado e da marreta, e a rachadura que corre. */
function reagirAGolpe(audio: MotorDoAudio, evento: EventoDoJogo): void {
  if (evento.type === 'rachaduraCorreu') audio.tocar('bigRelease');
  if (evento.type !== 'golpeAcertou') return;
  if (evento.ferramenta === 'axe') audio.tocar('pullWood');
  else audio.tocar('pullConcrete', 1, 0, AUDIO.inclinacaoDaMarreta);
}

/** O tranco no objeto grande, e ele rangendo quando se arrasta. */
function reagirATranco(audio: MotorDoAudio, evento: EventoDoJogo): void {
  if (evento.type === 'trancoDado') {
    const bom = evento.qualidade === 'good';
    audio.tocar('hook', 1, 0, bom ? AUDIO.inclinacaoDoTrancoBom : AUDIO.inclinacaoDoTrancoComum);
    if (bom) audio.tocar('cleanStep');
  }
  if (evento.type !== 'grandeCedeu') return;
  audio.tocar('pullWood', 1, 0, AUDIO.inclinacaoDoRangido);
  audio.tocar('mudClod');
}

/** O gancho que sai e prende, e as folhas que o rastelo entrega. */
export function reagirAGesto(audio: MotorDoAudio, evento: EventoDoJogo): void {
  if (evento.type === 'ganchoJogado')
    audio.tocar('hook', AUDIO.volumeDoArremessoDoGancho, 0, AUDIO.inclinacaoDoArremessoDoGancho);
  if (evento.type === 'ganchoPreso') audio.tocar('hook');
  reagirATranco(audio, evento);
  if (evento.type === 'monteLavado') audio.tocar('cleanStep');
  reagirAGolpe(audio, evento);
  if (evento.type === 'paJogada') {
    const boa = evento.qualidade === 'good';
    audio.tocar('shovel', 1, 0, boa ? AUDIO.inclinacaoDaPaBoa : 1);
    if (boa) audio.tocar('cleanStep');
  }
  if (evento.type === 'rasteloSolto') {
    audio.tocar('pullLeaves');
    if (evento.guardado > 0) audio.tocar('backpackIn', 1, AUDIO.pousoDoRasteloEmSegundos);
    if (evento.dinheiro > 0) audio.tocar('coin', 1, AUDIO.pousoDoRasteloEmSegundos);
  }
}
