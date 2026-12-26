// Liga o som ao jogo e aos botões das telas.
import type { Tela } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { JOGADOR } from '#configuracao/jogador/corpo';
import type { TipoDaFerramentaDoChao } from '#configuracao/lodo/escovoes';
import type { NomeDoSom } from '#configuracao/som/sons';
import { AUDIO } from '#configuracao/som/volumes-e-canais';
import { pegarFerramenta } from '#regras/comercio/numeros-das-melhorias';
import { pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { criarAmbiente } from '#som/lugar/som-do-lugar';
import { criarMotorDoAudio, type MotorDoAudio } from '#som/motor/motor-de-som';
import { escolherFaixa } from '#som/musica/escolha-da-musica';
import { criarReacoesDoSom } from '#som/reacoes/reacoes';
import type { Tocado } from '#som/reacoes/reagir-a-ferramentas';

export function comecarAudio(jogo: Jogo): MotorDoAudio {
  const audio = criarMotorDoAudio();
  for (const carregando of [audio.carregar(), audio.musica.carregar()]) {
    carregando.catch((erro: unknown) => console.warn(erro));
  }
  for (const type of ['mousedown', 'keydown']) {
    window.addEventListener(type, () => audio.liberar());
  }
  const tocado = (): Tocado => ({
    dano: jogo.estado.dano,
    ferramenta: pegarFerramenta(jogo.estado.niveis.strength),
    descrever(indice) {
      const alvo = jogo.estado.alvos[indice];
      if (!alvo) return null;
      return { tipo: alvo.tipo, model: alvo.model };
    },
  });
  jogo.canal.escutar(criarReacoesDoSom(audio, tocado));
  return audio;
}

const CICLOS_DO_CHAO: Record<TipoDaFerramentaDoChao, NomeDoSom> = {
  brush: 'floorScrub',
  broom: 'floorBroom',
  mop: 'floorScrub',
  squeegee: 'floorJet',
  washer: 'floorJet',
  machine: 'floorJet',
};

/** Correndo, a ferramenta soa um pouco mais aguda. */
function criarRitmo(jogo: Jogo) {
  let x = 0;
  let z = 0;
  return (dtEmSegundos: number): number => {
    const { jogador } = jogo.estado;
    const velocidade = Math.hypot(jogador.x - x, jogador.z - z) / Math.max(dtEmSegundos, 1e-3);
    x = jogador.x;
    z = jogador.z;
    const parte = Math.min(1, velocidade / JOGADOR.corridaEmMetrosPorSegundo);
    return 1 + AUDIO.inclinacaoDaVelocidade * parte;
  };
}

/** A ferramenta soa baixo no limpo e cheia no sujo; a cada 1% da praça, um prêmio baixinho. */
function criarSonsDoChao(audio: MotorDoAudio, jogo: Jogo) {
  let tocando: NomeDoSom = 'floorScrub';
  let porcentagem = -1;
  let premiadoEm = Number.NEGATIVE_INFINITY;
  const ritmo = criarRitmo(jogo);
  /** A cada quarto o prêmio é o especial; entre os de 1%, um intervalo mínimo. */
  const premio = (agora: number): void => {
    // Partida nova ou carregada só acerta o número, sem prêmio.
    if (porcentagem < 0 || agora !== porcentagem + 1) return;
    if (agora % 25 === 0) {
      audio.tocar('cleanQuarter');
      return;
    }
    const tempo = performance.now() / 1000;
    if (tempo - premiadoEm < AUDIO.vaoDoPassoLimpoEmSegundos) return;
    premiadoEm = tempo;
    audio.tocar('cleanStep');
  };
  return (segurado: boolean, dtEmSegundos: number): void => {
    const { estado } = jogo;
    const desejado = CICLOS_DO_CHAO[pegarFerramentaDoChao(estado).tipo];
    if (desejado !== tocando) audio.somContinuo(tocando, false);
    tocando = desejado;
    const nivel = estado.ferramentaDoChao.tirado > 0 ? 1 : AUDIO.volumeDaPassadaLimpa;
    audio.somContinuo(
      tocando,
      segurado && estado.ferramentaDoChao.limpando,
      nivel,
      ritmo(dtEmSegundos),
    );
    const agora = Math.floor(pegarLimpoEmPorcentagem(estado));
    premio(agora);
    porcentagem = agora;
  };
}

/** O que soa a cada quadro: o lugar, a ferramenta ligada e o abafado das telas. */
export function criarSonsDoQuadro(audio: MotorDoAudio, jogo: Jogo) {
  const ambiente = criarAmbiente(audio);
  const chao = criarSonsDoChao(audio, jogo);
  let mostrado: Tela | null = null;
  let ultimo = performance.now();
  return (segurado: boolean, tela: Tela, noMenu: boolean): void => {
    const agora = performance.now();
    const dtEmSegundos = Math.min(0.1, (agora - ultimo) / 1000);
    ultimo = agora;
    if (tela === 'shop' && mostrado !== 'shop') audio.tocar('shopOpen');
    mostrado = tela;
    audio.musica.tocar(escolherFaixa(jogo.estado, noMenu));
    const ferramenta = pegarFerramenta(jogo.estado.niveis.strength);
    const em = segurado && !jogo.estado.terminado;
    chao(em, dtEmSegundos);
    audio.somContinuo('suction', em && ferramenta === 'suction');
    const mirado = jogo.estado.alvos[jogo.estado.alvoDaMira] !== undefined;
    audio.somContinuo('rakeLoop', em && jogo.estado.ferramentas.segurado === 'rake' && mirado);
    audio.somContinuo('bigStrain', em && jogo.estado.alvos[jogo.estado.alvoDaMira]?.tipo === 'big');
    audio.definirAbafado(tela === 'shop' || tela === 'collection');
    ambiente(jogo.estado, dtEmSegundos);
  };
}

/** Clique em botão das telas; botão sem dinheiro avisa com outro som. */
export function escutarBotoes(ui: HTMLElement, audio: MotorDoAudio): void {
  ui.addEventListener('pointerdown', (evento) => {
    const botao = (evento.target as HTMLElement).closest('button');
    if (botao) audio.tocar(botao.disabled ? 'noMoney' : 'button');
  });
}
