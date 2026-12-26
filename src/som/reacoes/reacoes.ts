// Qual som cada acontecimento toca.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { IdDaFerramenta } from '#configuracao/ferramentas/comum/ferramentas';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';
import { pegarEtapaDaRachadura, pegarMaterial } from '#configuracao/lixo/materiais';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { TipoDoAlvo } from '#configuracao/lixo/tipos-de-alvo';
import { AUDIO, type NomeDoSom } from '#configuracao/som/sons';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { MotorDoAudio } from '#som/motor/motor-de-som';
import { criarReacoesDaVida } from '#som/reacoes/reacoes-da-cidade';

/** O evento de tirar a peça vem logo depois do de catar, no mesmo passo. */
const PULAR_DA_ESCOLHA_EM_MS = 20;

const material = (indiceDaArea: number) => pegarMaterial(MATERIAIS[indiceDaArea]?.id);

/** Acontecimentos que têm um som só, sempre o mesmo. */
const SIMPLES: Partial<Record<EventoDoJogo['type'], NomeDoSom>> = {
  areaEsvaziada: 'areaClean',
  mochilaCheia: 'backpackFull',
  melhoriaComprada: 'buy',
  vendido: 'sell',
  ferramentaTrocada: 'prizeTool',
  ferramentaComprada: 'buy',
  ferramentaErrada: 'backpackFull',
  alvoPreso: 'backpackFull',
  raroRevelado: 'prizeRare',
  raroColetado: 'coin',
  tampaoPuxado: 'bigRelease',
  finalAcabou: 'prizeCount',
  cidadeLimpa: 'cityClean',
  bonusDoGrande: 'coinsBounce',
  plantioBatida: 'spade',
  tomateCatado: 'coin',
  plantaRegada: 'water',
  aluguelDaBarraca: 'rent',
  regiaoLimpa: 'regionClean',
  lojaForcada: 'pry',
  tabuaDaLoja: 'plank',
  lojaAberta: 'steelDoor',
  regiaoAberta: 'steelDoor',
  aluguelPago: 'rent',
  pedidoOferecido: 'requestOffer',
  pedidoAceito: 'requestAccept',
  pedidoCumprido: 'requestDone',
  cachorroEncontrado: 'dog',
  cachorroLatiu: 'dog',
  passarPeloPortao: 'curtainDown',
  entrouNaRegiao: 'curtainUp',
};

/** Mão, pá e gancho soam a cada puxada; mangueira e sucção soam enquanto ligadas. */
function tocarFerramenta(audio: MotorDoAudio, ferramenta: IdDaFerramenta): void {
  if (ferramenta === 'hand' || ferramenta === 'shovel' || ferramenta === 'hook')
    audio.tocar(ferramenta);
}

/** A peça rachando soa cada vez mais grave. */
function tocarBatida(audio: MotorDoAudio, indiceDaArea: number, dano: number): void {
  const resistencia = MATERIAIS[indiceDaArea]?.resistencia ?? 1;
  const etapa = pegarEtapaDaRachadura(material(indiceDaArea), dano / resistencia);
  const inclinacao = 1 - etapa * AUDIO.passoDaInclinacaoDaRachadura;
  audio.tocar(material(indiceDaArea).som, AUDIO.volumeDaBatida, 0, inclinacao);
}

/** A peça cai na mochila de lona (ou é engolida pela sucção), baixinho, logo depois. */
function tocarNaMochila(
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
function tocarEscolhas(audio: MotorDoAudio, quantidade: number): void {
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

/** O gancho que sai e prende, e as folhas que o rastelo entrega. */
function reagirAGesto(audio: MotorDoAudio, evento: EventoDoJogo): void {
  if (evento.type === 'ganchoJogado')
    audio.tocar('hook', AUDIO.volumeDoArremessoDoGancho, 0, AUDIO.inclinacaoDoArremessoDoGancho);
  if (evento.type === 'ganchoPreso') audio.tocar('hook');
  if (evento.type === 'monteLavado') audio.tocar('cleanStep');
  reagirAGolpe(audio, evento);
  if (evento.type === 'paJogada') {
    audio.tocar('shovel');
    if (evento.qualidade === 'good') audio.tocar('cleanStep');
  }
  if (evento.type === 'rasteloSolto') {
    audio.tocar('pullLeaves');
    if (evento.guardado > 0) audio.tocar('backpackIn', 1, AUDIO.pousoDoRasteloEmSegundos);
    if (evento.dinheiro > 0) audio.tocar('coin', 1, AUDIO.pousoDoRasteloEmSegundos);
  }
}

/** A venda: uma moeda por queda, cada vez mais aguda, e a tampa no fim. */
function criarSomDaVenda(audio: MotorDoAudio): (evento: EventoDoJogo) => void {
  let ultimoEmMs = 0;
  return (evento) => {
    if (evento.type === 'vendido')
      audio.tocar('truck', AUDIO.volumeDaTampa, DESENHO_DA_VENDA.tampa.quedaEmSegundos);
    if (evento.type !== 'vendaCaiu') return;
    const agora = performance.now();
    if (agora - ultimoEmMs < AUDIO.vaoDaVendaEmSegundos * 1000) return;
    ultimoEmMs = agora;
    audio.tocar('coin', AUDIO.volumeDaVenda, 0, 1 + evento.parte * AUDIO.subidaDaInclinacaoDaVenda);
  };
}

/** O piano desafina a cada tranco; o fliperama apita ao sair. */
function reagirAGrande(audio: MotorDoAudio, tocado: Tocado, evento: EventoDoJogo): void {
  if (evento.type !== 'grandeSolto' && evento.type !== 'alvoAtingido') return;
  const modelo = tocado.descrever(evento.alvo)?.model;
  if (modelo === 'piano') audio.tocar('piano');
  if (evento.type !== 'grandeSolto') return;
  if (modelo === 'arcade') audio.tocar('arcade');
  if (modelo === 'kiddie-pool') audio.tocar('poolDeflate');
}

/** Os sons de cada atividade da praça. Devolve verdadeiro se catou um solto neste evento. */
function reagirAAtividade(audio: MotorDoAudio, tocado: Tocado, evento: EventoDoJogo): boolean {
  if (evento.type === 'grandeSolto') {
    audio.tocar('bigRelease');
    audio.tocar('truck', 1, AUDIO.atrasoDoCaminhaoEmSegundos);
  }
  reagirAGesto(audio, evento);
  reagirAGrande(audio, tocado, evento);
  if (evento.type === 'sequencia')
    audio.tocar(
      'pick',
      1,
      0,
      AUDIO.baseDaInclinacaoDoCombo * AUDIO.passoDaInclinacaoDoCombo ** evento.passo,
    );
  if (evento.type === 'pecaLevada' && tocado.descrever(evento.alvo)?.tipo === 'loose') {
    tocarEscolhas(audio, evento.quantidade);
    audio.tocar('backpackIn', 1, 0.15);
    return true;
  }
  const dados = 'alvo' in evento ? tocado.descrever(evento.alvo) : null;
  if (evento.type === 'alvoLimpo' && dados?.tipo === 'drain') {
    audio.tocar('drainOpen');
    audio.tocar('drainWhirl', 1, AUDIO.atrasoDoRedemoinhoDoRaloEmSegundos);
  }
  if (evento.type === 'monteCaiu') audio.tocar('bigRelease', evento.desabou ? 1 : 0.5);
  return false;
}

/** Liga cada evento das regras ao som dele (ver reaction-map). */
export function criarReacoesDoSom(
  audio: MotorDoAudio,
  pegarTocado: () => Tocado,
): (evento: EventoDoJogo) => void {
  const vida = criarReacoesDaVida(audio);
  const venda = criarSomDaVenda(audio);
  let ultimaRetiradaEmMs = 0;
  let ultimaEscolhaEmMs = Number.NEGATIVE_INFINITY;
  return (evento) => {
    if (reagirAAtividade(audio, pegarTocado(), evento)) ultimaEscolhaEmMs = performance.now();
    // Um solto catado já tem o som dele: o do material não soa por cima.
    const escolhido = performance.now() - ultimaEscolhaEmMs < PULAR_DA_ESCOLHA_EM_MS;
    if (evento.type === 'pecaTirada' && !escolhido) {
      ultimaRetiradaEmMs = performance.now();
      const extra = 1 + (evento.quantidade - 1) * AUDIO.volumePorPecaDaExtra;
      const escala = Math.min(extra, AUDIO.escalaDoVolumeMaximo);
      audio.tocar(material(evento.indiceDaArea).som, escala);
      tocarFerramenta(audio, pegarTocado().ferramenta);
      tocarNaMochila(audio, pegarTocado().ferramenta, evento.paraMochila !== false);
    }
    const agoraTirado = performance.now() - ultimaRetiradaEmMs < AUDIO.batidaMudaEmSegundos * 1000;
    if (evento.type === 'pecaAtingida' && !agoraTirado) {
      tocarBatida(audio, evento.indiceDaArea, pegarTocado().dano);
      tocarFerramenta(audio, pegarTocado().ferramenta);
    }
    vida(evento);
    venda(evento);
    const simples = SIMPLES[evento.type];
    if (simples) audio.tocar(simples);
  };
}
