// Liga o som ao jogo e aos botões das telas.
import type { Tela } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { AUDIO } from '#configuracao/som/volumes-e-canais';
import { pegarFerramenta } from '#regras/comercio/numeros-das-melhorias';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { criarSomDoEscovao } from '#som/lugar/escovao';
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

/** A cada 1% da praça, um prêmio baixinho. */
function criarPremioDoLimpo(audio: MotorDoAudio, jogo: Jogo) {
  let porcentagem = -1;
  let premiadoEm = Number.NEGATIVE_INFINITY;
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
  return (): void => {
    const agora = Math.floor(pegarLimpoEmPorcentagem(jogo.estado));
    premio(agora);
    porcentagem = agora;
  };
}

/** O que soa a cada quadro: o lugar, a ferramenta ligada e o abafado das telas. */
export function criarSonsDoQuadro(audio: MotorDoAudio, jogo: Jogo) {
  const ambiente = criarAmbiente(audio);
  const escovao = criarSomDoEscovao(audio);
  jogo.canal.escutar(escovao.reagir);
  const premiarLimpo = criarPremioDoLimpo(audio, jogo);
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
    escovao.atualizar(jogo.estado, em, dtEmSegundos);
    premiarLimpo();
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
