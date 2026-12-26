// Toca os sons, com volume, tom e repetição.
import { AUDIO, FANFARRAS, type NomeDoSom, SONS, type Som } from '#configuracao/som/sons';
import { escolherVitima } from '#som/motor/canais';
import { decodificar } from '#som/motor/decodificar';
import { escolherVariacao } from '#som/motor/variacao';
import { criarFilaDaFanfarra } from '#som/musica/fila-de-fanfarras';
import { criarJogadorDaMusica } from '#som/musica/musica';

export interface Volumes {
  /** De 0 a 1. */
  geral: number;
  musica: number;
  efeitos: number;
  ambiente: number;
}

export interface MotorDoAudio {
  carregar(): Promise<void>;
  /** O navegador só libera o som depois de um clique. */
  liberar(): void;
  /** `pan`: de -1 (esquerda) a 1 (direita). */
  tocar(
    nome: NomeDoSom,
    escalaDoVolume?: number,
    atrasoEmSegundos?: number,
    inclinacao?: number,
    pan?: number,
  ): void;
  musica: ReturnType<typeof criarJogadorDaMusica>;
  /** Abafa o mundo, com uma tela aberta por cima. */
  definirAbafado(em: boolean): void;
  definirVolumes(volumes: Volumes): void;
  /** Liga ou desliga um som que se repete enquanto durar; `level` ajusta o volume. */
  somContinuo(nome: NomeDoSom, em: boolean, nivel?: number, taxa?: number): void;
  /** De 0 (ambiente abafado) a 1 (aberto). */
  definirAmbienteAberto(aberto: number): void;
}

function criarCanais(contexto: AudioContext) {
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

type Saidas = (nome: NomeDoSom) => AudioNode;
type Memorias = ReadonlyMap<NomeDoSom, AudioBuffer[]>;
type Tocando = Map<NomeDoSom, { origem: AudioBufferSourceNode; ganho: GainNode }>;

/** Sons que ligam, repetem e desligam, com passagem suave nas pontas. */
function criarSomContinuo(contexto: AudioContext, saida: Saidas, memorias: Memorias) {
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
function criarVozes(contexto: AudioContext) {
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

export function criarMotorDoAudio(): MotorDoAudio {
  const contexto = new AudioContext();
  const canais = criarCanais(contexto);
  const memorias = new Map<NomeDoSom, AudioBuffer[]>();
  const ultimo = new Map<NomeDoSom, number>();
  const comeco = criarVozes(contexto);
  const saida: Saidas = (nome) =>
    (SONS[nome] as Som).canal === 'ambience' ? canais.ambiente : canais.efeitos;

  const musica = criarJogadorDaMusica(contexto, canais.musica);
  const fila = criarFilaDaFanfarra();
  /** A fanfarra entra na fila e a música abaixa enquanto ela toca. */
  const fanfarra = (nome: NomeDoSom, atraso: number, segundos: number): number => {
    if (!FANFARRAS.includes(nome)) return atraso;
    const espera = fila(contexto.currentTime, atraso, segundos);
    musica.abaixar(segundos, espera);
    return espera;
  };

  return {
    async carregar() {
      const nomes = Object.keys(SONS) as NomeDoSom[];
      await Promise.all(
        nomes.map(async (nome) => {
          const arquivos = SONS[nome].arquivos;
          memorias.set(
            nome,
            await Promise.all(arquivos.map((arquivo) => decodificar(contexto, arquivo))),
          );
        }),
      );
    },
    liberar() {
      if (contexto.state !== 'suspended') return;
      contexto.resume().catch((erro: unknown) => console.warn(erro));
    },
    tocar(nome, escalaDoVolume = 1, atrasoEmSegundos = 0, inclinacao = 1, pan = 0) {
      const variacoes = memorias.get(nome);
      if (!variacoes || contexto.state !== 'running') return;
      const indice = escolherVariacao(variacoes.length, ultimo.get(nome) ?? -1, Math.random());
      ultimo.set(nome, indice);
      const memoria = variacoes[indice];
      const som: Som = SONS[nome];
      const ganho = som.volume * escalaDoVolume;
      if (memoria)
        comeco(
          saida(nome),
          memoria,
          ganho,
          fanfarra(nome, atrasoEmSegundos, memoria.duration),
          inclinacao,
          som.prioridade,
          pan,
          som.espalhamentoDaInclinacao,
        );
    },
    definirAbafado(em) {
      const alvo = em ? AUDIO.abafamentoEmHertz : AUDIO.abertoEmHertz;
      canais.abafamento.frequency.setTargetAtTime(alvo, contexto.currentTime, 0.1);
    },
    musica,
    somContinuo: criarSomContinuo(contexto, saida, memorias),
    definirAmbienteAberto(aberto) {
      const hertz =
        AUDIO.ambienteFechadoEmHertz *
        (AUDIO.abertoEmHertz / AUDIO.ambienteFechadoEmHertz) ** aberto;
      canais.aberto.frequency.setTargetAtTime(hertz, contexto.currentTime, 0.5);
    },
    definirVolumes(volumes) {
      for (const [nome, valor] of Object.entries(volumes)) {
        canais[nome as keyof Volumes].gain.value = valor;
      }
    },
  };
}
