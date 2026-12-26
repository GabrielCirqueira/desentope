// A câmera de quem joga e o placar na cena.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { OPCOES } from '#configuracao/partida/opcoes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import type { criarSensacaoDoJogador } from '#desenho/jogador/balanco-da-mao';
import { aplicarCameraDoFinal, aplicarCameraDoJogador } from '#desenho/jogador/camera';
import { aplicarPasseioDoParque } from '#desenho/parque/camera-no-brinquedo';
import { criarPasseioDoBrinquedo } from '#desenho/parque/passeio-no-brinquedo';
import { assentoDe } from '#regras/parque/brinquedo-perto';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { t } from '#textos/textos';

export function mostrarPlacar(desenho: DesenhoDaCena, jogo: Jogo): void {
  const valor = pegarLimpoEmPorcentagem(jogo.estado).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
  });
  desenho.definirPlacar(t('world.scoreboard', { valor }));
}

/** A câmera nos olhos, com o balanço do passo e o voo do final por cima. */
export function criarCameraDoJogador(
  desenho: DesenhoDaCena,
  jogo: Jogo,
  guardador: GuardadorDeOpcoes,
  sensacao: ReturnType<typeof criarSensacaoDoJogador>,
) {
  const passeio = criarPasseioDoBrinquedo();
  jogo.canal.escutar((evento) => {
    if (evento.type !== 'brinquedoUsado') return;
    passeio.comecar(evento.id, assentoDe(jogo.estado, evento.id), jogo.estado.jogador);
  });
  return (alpha: number, quadroEmSegundos: number): void => {
    aplicarCameraDoJogador(desenho.camera, jogo.estado, alpha);
    const { fovDegrees: campoDeVisaoEmGraus, shakePercent: tremorEmPorcentagem } = guardador.get();
    // 50% é o balanço padrão; 100% o dobro; 0 desliga tudo.
    const escala = tremorEmPorcentagem / OPCOES.shakePercent.default;
    const gingado = sensacao.atualizar(
      desenho.camera,
      jogo.estado,
      campoDeVisaoEmGraus,
      escala,
      quadroEmSegundos,
    );
    desenho.definirGingadoDaMao(gingado.x, gingado.y, gingado.z);
    passeio.aplicar(desenho.camera, quadroEmSegundos, escala, jogo.estado.jogador);
    aplicarPasseioDoParque(desenho.camera, jogo.estado, escala);
    aplicarCameraDoFinal(desenho.camera, jogo.estado);
  };
}
