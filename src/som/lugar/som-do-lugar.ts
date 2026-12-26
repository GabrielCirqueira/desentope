// O som de fundo: cidade, água e passos.
import { DESENHO_DO_RALO } from '#configuracao/agua/ralo-na-tela';
import { DICA_DO_RARO } from '#configuracao/raros/raros';
import { AUDIO } from '#configuracao/som/volumes-e-canais';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarRaroEscondidoPerto } from '#regras/raros/pista-de-raro';
import { criarSomDoCarrinho } from '#som/lugar/carrinho';
import { criarNatureza } from '#som/lugar/natureza';
import { somDoPasso } from '#som/lugar/passos';
import { criarVendedor } from '#som/lugar/vendedor-da-feira';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

/** O som do lugar: cidade, água e passos. Só escuta o estado. */
export function criarAmbiente(audio: MotorDoAudio) {
  let ultimoX = 0;
  let ultimoZ = 0;
  let andou = 0;

  const passos = (estado: EstadoDoJogo): void => {
    const { jogador } = estado;
    const moveu = Math.hypot(jogador.x - ultimoX, jogador.z - ultimoZ);
    ultimoX = jogador.x;
    ultimoZ = jogador.z;
    // Um salto grande é partida trocada, não passo.
    andou += moveu < 1 ? moveu : 0;
    if (andou < AUDIO.passoEmMetros) return;
    andou = 0;
    const som = somDoPasso(estado);
    audio.tocar(som, 1, 0, som === 'stepSludge' ? AUDIO.inclinacaoDoPassoDoLodo : 1);
  };

  /** Perto de um ralo liberado se ouve a água presa, mais forte quanto mais perto. */
  const raloPronto = (estado: EstadoDoJogo): void => {
    const { alvos, jogador } = estado;
    let perto: number = DESENHO_DO_RALO.farol.escutaEmMetros;
    for (const alvo of alvos) {
      if (alvo.tipo !== 'drain' || alvo.pecasRestantes === 0) continue;
      if (raloRestanteParaLimpo(estado, alvo.area) > 0) continue;
      perto = Math.min(perto, Math.hypot(alvo.x - jogador.x, alvo.z - jogador.z));
    }
    const nivel = 1 - perto / DESENHO_DO_RALO.farol.escutaEmMetros;
    audio.somContinuo('drainReady', nivel > 0, nivel);
  };

  let sugerido = 0;
  /** Um raro escondido por perto dá um toque, do lado em que está. */
  const sugerir = (estado: EstadoDoJogo): void => {
    const agora = performance.now() / 1000;
    if (agora - sugerido < DICA_DO_RARO.intervaloEmSegundos) return;
    const raro = pegarRaroEscondidoPerto(estado, DICA_DO_RARO.metros);
    if (!raro) return;
    sugerido = agora;
    const perto = 1 - raro.distancia / DICA_DO_RARO.metros;
    const volume = DICA_DO_RARO.volumeLonge + (1 - DICA_DO_RARO.volumeLonge) * perto;
    audio.tocar(
      'rareHint',
      volume,
      0,
      DICA_DO_RARO.inclinacao,
      raro.lado * DICA_DO_RARO.forcaDoLado,
    );
  };

  const natureza = criarNatureza(audio);
  const vendedor = criarVendedor(audio);
  const carrinho = criarSomDoCarrinho(audio);
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    natureza(estado, dtEmSegundos);
    vendedor(estado, dtEmSegundos);
    carrinho(estado, dtEmSegundos);
    audio.somContinuo('waterWhirl', estado.finale.etapa === 'draining');
    raloPronto(estado);
    passos(estado);
    sugerir(estado);
  };
}
