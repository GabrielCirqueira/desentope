// Toca os sons, com volume, tom e repetição.
import { type NomeDoSom, SONS } from '#configuracao/som/sons';
import type { Som } from '#configuracao/som/tipos-de-som';
import { AUDIO, FANFARRAS } from '#configuracao/som/volumes-e-canais';
import { decodificar } from '#som/motor/decodificar';
import { escolherVariacao } from '#som/motor/variacao';
import {
  criarCanais,
  criarSomContinuo,
  criarVozes,
  type Saidas,
  type Volumes,
} from '#som/motor/vozes-e-canais';
import { criarFilaDaFanfarra } from '#som/musica/fila-de-fanfarras';
import { criarJogadorDaMusica } from '#som/musica/musica';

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
  /** Quanto dura a primeira gravação de um som; 0 enquanto não carregou. */
  duracaoEmSegundos(nome: NomeDoSom): number;
  musica: ReturnType<typeof criarJogadorDaMusica>;
  /** Abafa o mundo, com uma tela aberta por cima. */
  definirAbafado(em: boolean): void;
  definirVolumes(volumes: Volumes): void;
  /** Liga ou desliga um som que se repete enquanto durar; `level` ajusta o volume. */
  somContinuo(nome: NomeDoSom, em: boolean, nivel?: number, taxa?: number): void;
  /** De 0 (ambiente abafado) a 1 (aberto). */
  definirAmbienteAberto(aberto: number): void;
}

/** Uma fanfarra por vez: a seguinte espera a de antes acabar. */
function criarFanfarra(contexto: AudioContext, musica: ReturnType<typeof criarJogadorDaMusica>) {
  const fila = criarFilaDaFanfarra();
  /** A fanfarra entra na fila e a música abaixa enquanto ela toca. */
  const fanfarra = (nome: NomeDoSom, atraso: number, segundos: number): number => {
    if (!FANFARRAS.includes(nome)) return atraso;
    const espera = fila(contexto.currentTime, atraso, segundos);
    musica.abaixar(segundos, espera);
    return espera;
  };
  return fanfarra;
}

/** Lê todos os arquivos de som. */
async function carregarSons(
  contexto: AudioContext,
  memorias: Map<NomeDoSom, AudioBuffer[]>,
): Promise<void> {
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
  const fanfarra = criarFanfarra(contexto, musica);

  return {
    async carregar() {
      await carregarSons(contexto, memorias);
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
    duracaoEmSegundos: (nome) => memorias.get(nome)?.[0]?.duration ?? 0,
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
