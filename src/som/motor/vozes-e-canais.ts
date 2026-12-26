// Os canais de volume, os sons contínuos e as vozes que tocam ao mesmo tempo.

import { type NomeDoSom, SONS } from '#configuracao/som/sons';
import { AUDIO } from '#configuracao/som/volumes-e-canais';
import { escolherVitima } from '#som/motor/canais';

export interface Volumes {
  /** De 0 a 1. */
  geral: number;
  musica: number;
  efeitos: number;
  ambiente: number;
}

export function criarCanais(contexto: AudioContext) {
  const geral = contexto.createGain();
  geral.connect(contexto.destination);
  // Efeitos e ambiente passam por um filtro, aberto quase sempre.
  const abafamento = contexto.createBiquadFilter();
  abafamento.type = 'lowpass';
  abafamento.frequency.value = AUDIO.abertoEmHertz;
  abafamento.connect(geral);
  const canal = (saida: AudioNode) => {
    const ganho = contexto.createGain();
    ganho.connect(saida);
    return ganho;
  };
  // O ambiente abre conforme a praça é limpa.
  const aberto = contexto.createBiquadFilter();
  aberto.type = 'lowpass';
  aberto.frequency.value = AUDIO.ambienteFechadoEmHertz;
  aberto.connect(abafamento);
  return {
    geral,
    abafamento,
    aberto,
    musica: canal(geral),
    efeitos: canal(abafamento),
    ambiente: canal(aberto),
  };
}

export type Saidas = (nome: NomeDoSom) => AudioNode;

type Memorias = ReadonlyMap<NomeDoSom, AudioBuffer[]>;

type Tocando = Map<NomeDoSom, { origem: AudioBufferSourceNode; ganho: GainNode }>;

/** Sons que ligam, repetem e desligam, com passagem suave nas pontas. */
export function criarSomContinuo(contexto: AudioContext, saida: Saidas, memorias: Memorias) {
  const tocando: Tocando = new Map();
  return (nome: NomeDoSom, em: boolean, nivel = 1, taxa = 1): void => {
    const atual = tocando.get(nome);
    const esmaecimento = em ? AUDIO.somContinuoEmEmSegundos : AUDIO.somContinuoParaForaEmSegundos;
    const fim = contexto.currentTime + esmaecimento;
    if (atual) {
      atual.origem.playbackRate.value = taxa;
      atual.ganho.gain.linearRampToValueAtTime(em ? SONS[nome].volume * nivel : 0, fim);
      if (em) return;
      atual.origem.stop(fim);
      tocando.delete(nome);
      return;
    }
    const memoria = memorias.get(nome)?.[0];
    if (!em || !memoria || contexto.state !== 'running') return;
    const origem = contexto.createBufferSource();
    const ganho = contexto.createGain();
    origem.buffer = memoria;
    origem.loop = true;
    ganho.gain.setValueAtTime(0, contexto.currentTime);
    ganho.gain.linearRampToValueAtTime(SONS[nome].volume * nivel, fim);
    origem.playbackRate.value = taxa;
    origem.connect(ganho).connect(saida(nome));
    origem.start();
    tocando.set(nome, { origem, ganho });
  };
}

/** Toques curtos, com o limite de canais e a prioridade de cada um. */
export function criarVozes(contexto: AudioContext) {
  const vozes: { origem: AudioBufferSourceNode; prioridade: number }[] = [];
  return (
    saida: AudioNode,
    memoria: AudioBuffer,
    volume: number,
    atraso: number,
    inclinacao: number,
    prioridade: number,
    pan = 0,
    espalhamento: number = AUDIO.inclinacaoMaxima - AUDIO.inclinacaoMinima,
  ) => {
    if (vozes.length >= AUDIO.vozesMaximas) {
      const vitima = escolherVitima(
        vozes.map((voz) => voz.prioridade),
        prioridade,
      );
      if (vitima < 0) return;
      vozes.splice(vitima, 1)[0]?.origem.stop();
    }
    const origem = contexto.createBufferSource();
    const ganho = contexto.createGain();
    origem.buffer = memoria;
    ganho.gain.value = volume;
    if (pan === 0) origem.connect(ganho).connect(saida);
    else origem.connect(ganho).connect(new StereoPannerNode(contexto, { pan })).connect(saida);
    origem.playbackRate.value = (1 - espalhamento / 2 + Math.random() * espalhamento) * inclinacao;
    const voz = { origem, prioridade };
    origem.onended = () => {
      const indice = vozes.indexOf(voz);
      if (indice >= 0) vozes.splice(indice, 1);
    };
    vozes.push(voz);
    origem.start(contexto.currentTime + atraso);
  };
}
