// Toca as músicas e passa de uma para outra no compasso.
import { FAIXAS, MUSICA, type NomeDaFaixa } from '#configuracao/som/musicas';
import { tempoDaProximaBarra } from '#som/musica/escolha-da-musica';
import { carregarFaixa, fimDaVolta, pontoDeEntrada } from '#som/musica/volta-da-musica';

interface Voz {
  origem: AudioBufferSourceNode;
  ganho: GainNode;
}

function criarVoz(contexto: AudioContext, saida: AudioNode, memoria: AudioBuffer): Voz {
  const origem = contexto.createBufferSource();
  const ganho = contexto.createGain();
  origem.buffer = memoria;
  origem.connect(ganho).connect(saida);
  return { origem, ganho };
}

function esmaecer(voz: Voz, from: number, ate: number, comeco: number, segundos: number): void {
  voz.ganho.gain.setValueAtTime(from, comeco);
  voz.ganho.gain.linearRampToValueAtTime(ate, comeco + segundos);
}

/** Quando a troca começa e quanto dura: no compasso ou, mudando de região, na hora. */
function quandoTrocar(
  agora: number,
  comecadoEm: number,
  atual: NomeDaFaixa | undefined,
  nova: NomeDaFaixa | null,
) {
  if ([nova, atual].some((faixa) => MUSICA.faixasDaRegiao.includes(faixa ?? '')))
    return { lugar: agora, segundos: MUSICA.esmaecimentoDaRegiaoEmSegundos };
  const lugar = atual
    ? tempoDaProximaBarra(agora, comecadoEm, FAIXAS[atual].compassoEmSegundos)
    : agora;
  return { lugar, segundos: MUSICA.esmaecimentoEmSegundos };
}

/** Toca uma faixa por vez e passa de uma para outra no compasso, pelo relógio do áudio. */
export function criarJogadorDaMusica(contexto: AudioContext, saida: AudioNode) {
  const abaixada = contexto.createGain();
  abaixada.connect(saida);
  const memorias = new Map<NomeDaFaixa, AudioBuffer>();
  let atual: (Voz & { nome: NomeDaFaixa }) | null = null;
  let desejado: NomeDaFaixa | null = null;
  let comecadoEm = 0;

  const mudar = (nome: NomeDaFaixa | null): void => {
    const { lugar, segundos } = quandoTrocar(contexto.currentTime, comecadoEm, atual?.nome, nome);
    if (atual) {
      esmaecer(atual, FAIXAS[atual.nome].volume, 0, lugar, segundos);
      atual.origem.stop(lugar + segundos);
      atual = null;
    }
    const memoria = nome && memorias.get(nome);
    if (!nome || !memoria) return;
    const voz = criarVoz(contexto, abaixada, memoria);
    voz.origem.loop = FAIXAS[nome].ciclo;
    voz.origem.loopEnd = fimDaVolta(memoria, FAIXAS[nome].compassoEmSegundos);
    // As faixas do jogo entram no mesmo ponto da melodia em que a outra saiu.
    const desvio = comecadoEm ? pontoDeEntrada(memoria, FAIXAS[nome], lugar - comecadoEm) : 0;
    esmaecer(voz, 0, FAIXAS[nome].volume, lugar, segundos);
    voz.origem.start(lugar, desvio);
    comecadoEm = lugar - desvio;
    atual = { ...voz, nome };
  };

  return {
    async carregar() {
      await Promise.all(
        (Object.keys(FAIXAS) as NomeDaFaixa[]).map(async (nome) => {
          memorias.set(nome, await carregarFaixa(contexto, FAIXAS[nome]));
        }),
      );
      mudar(desejado);
    },
    tocar(nome: NomeDaFaixa | null): void {
      if (nome === desejado) return;
      desejado = nome;
      if (memorias.size > 0) mudar(nome);
    },
    /** Abaixa a música enquanto um prêmio toca e volta logo. */
    abaixar(segundos: number = MUSICA.abaixadaEmSegundos, atrasoEmSegundos = 0): void {
      const agora = contexto.currentTime + atrasoEmSegundos;
      const fundo = agora + segundos;
      abaixada.gain.cancelScheduledValues(agora);
      abaixada.gain.setTargetAtTime(MUSICA.volumeDaAbaixada, agora, 0.05);
      abaixada.gain.setValueAtTime(MUSICA.volumeDaAbaixada, fundo);
      abaixada.gain.linearRampToValueAtTime(1, fundo + MUSICA.voltaDaAbaixadaEmSegundos);
    },
  };
}
