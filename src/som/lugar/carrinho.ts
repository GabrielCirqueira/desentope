// O carrinho rodando: volume e tom seguem a velocidade; parou, some em 0,2 s.
import { JOGADOR } from '#configuracao/jogador/corpo';
import { VIDA_DO_SOM } from '#configuracao/som/volumes-e-canais';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

export function criarSomDoCarrinho(audio: MotorDoAudio) {
  let x = 0;
  let z = 0;
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    const { jogador } = estado;
    const velocidade = Math.hypot(jogador.x - x, jogador.z - z) / Math.max(dtEmSegundos, 1e-3);
    x = jogador.x;
    z = jogador.z;
    const rolando =
      estado.carrinho.segurado &&
      velocidade > VIDA_DO_SOM.paradaDoCarrinhoEmMetrosPorSegundo &&
      velocidade < 30;
    const parte = Math.min(1, velocidade / JOGADOR.corridaEmMetrosPorSegundo);
    const nivel =
      VIDA_DO_SOM.nivelMinimoDoCarrinho + (1 - VIDA_DO_SOM.nivelMinimoDoCarrinho) * parte;
    audio.somContinuo(
      'cartRoll',
      rolando,
      nivel,
      1 - VIDA_DO_SOM.vaoDaInclinacaoDoCarrinho / 2 + VIDA_DO_SOM.vaoDaInclinacaoDoCarrinho * parte,
    );
  };
}
