// Qual som cada acontecimento toca.

import { QUEDA_POR_MATERIAL } from '#configuracao/comercio/queda-na-cacamba';
import { DESENHO_DA_VENDA } from '#configuracao/jogador/pontos-de-uso';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import type { NomeDoSom } from '#configuracao/som/sons';
import { AUDIO } from '#configuracao/som/volumes-e-canais';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { MotorDoAudio } from '#som/motor/motor-de-som';
import { criarReacoesDaVida } from '#som/reacoes/reacoes-da-cidade';
import {
  material,
  PULAR_DA_ESCOLHA_EM_MS,
  reagirAGesto,
  type Tocado,
  tocarBatida,
  tocarEscolhas,
  tocarEstalo,
  tocarFerramenta,
  tocarNaMochila,
} from '#som/reacoes/reagir-a-ferramentas';

/** Acontecimentos que têm um som só, sempre o mesmo. */
const SIMPLES: Partial<Record<EventoDoJogo['type'], NomeDoSom>> = {
  areaEsvaziada: 'areaClean',
  mochilaCheia: 'backpackFull',
  melhoriaComprada: 'buy',
  vendido: 'sell',
  ferramentaTrocada: 'prizeTool',
  ferramentaComprada: 'buy',
  barracaComNovidade: 'prizeTool',
  ferramentaErrada: 'backpackFull',
  alvoPreso: 'backpackFull',
  raroRevelado: 'prizeRare',
  raroColetado: 'coin',
  tampaoPuxado: 'bigRelease',
  finalAcabou: 'prizeCount',
  cidadeLimpa: 'cityClean',
  bonusDoGrande: 'coinsBounce',
  plantioBatida: 'spade',
  pecaEncaixada: 'hammer',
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
  passoPronto: 'cleanStep',
  capituloPronto: 'requestDone',
  pedidoCumprido: 'requestDone',
  cachorroEncontrado: 'dog',
  cachorroLatiu: 'dog',
  passarPeloPortao: 'curtainDown',
  entrouNaRegiao: 'curtainUp',
};

/** A venda: uma moeda por queda, cada vez mais aguda, e a tampa no fim. */
function criarSomDaVenda(audio: MotorDoAudio): (evento: EventoDoJogo) => void {
  let ultimoEmMs = 0;
  return (evento) => {
    if (evento.type === 'vendido') {
      const { quedaEmSegundos } = DESENHO_DA_VENDA.tampa;
      const cheia = evento.carga !== 'part';
      audio.tocar('truck', cheia ? 1 : AUDIO.volumeDaTampa, quedaEmSegundos);
      if (cheia) audio.tocar('fullLoad', 1, quedaEmSegundos);
    }
    if (evento.type !== 'vendaCaiu') return;
    const agora = performance.now();
    if (agora - ultimoEmMs < AUDIO.vaoDaVendaEmSegundos * 1000) return;
    ultimoEmMs = agora;
    audio.tocar('coin', AUDIO.volumeDaVenda, 0, 1 + evento.parte * AUDIO.subidaDaInclinacaoDaVenda);
    const id = MATERIAIS[evento.area]?.id;
    if (id) audio.tocar(QUEDA_POR_MATERIAL[id].som);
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
    // Um instante de silêncio antes do baque: o rangido da corda já parou.
    audio.tocar('bigRelease', 1, AUDIO.silencioAntesDoBaqueEmSegundos);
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
  if (evento.type === 'trancoDoRalo') {
    const { volume, agudoPorPasso } = AUDIO.trancoDoRalo;
    audio.tocar('bigRelease', volume, 0, 1 + agudoPorPasso * evento.passo);
  }
  if (evento.type === 'monteCaiu') {
    const { volume, aumentoPorLeva, graveza, atrasoEmSegundos } = AUDIO.queda;
    const alto = volume + aumentoPorLeva * evento.leva;
    audio.tocar('bigRelease', alto, atrasoEmSegundos, 1 - graveza * (evento.leva - 1));
  }
  return false;
}

/** Liga cada evento das regras ao som dele. */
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
      tocarEstalo(audio, pegarTocado().ferramenta);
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
