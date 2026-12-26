// Salva a partida sozinho, sem a pessoa pedir.
import { criarIntervaloMinimo } from '#aplicacao/ciclo/intervalo-minimo';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import { SALVAMENTO } from '#configuracao/partida/salvamento';
import { salvarJogo } from '#plataforma/partida-salva/guardar-e-abrir';
import type { Plataforma } from '#plataforma/plataforma';
import { tirarRetrato } from '#regras/partida/partida-salva';

/** Salva depois de venda, compra e camada, e quando a página sai da frente. */
export function criarSalvamentoAutomatico(jogo: Jogo, plataforma: Plataforma) {
  const intervaloMinimo = criarIntervaloMinimo(() => {
    // Sem nada jogado, não há partida para guardar.
    if (jogo.estado.segundosJogados === 0) return;
    salvarJogo(plataforma, tirarRetrato(jogo.estado)).catch((erro: unknown) => console.warn(erro));
  }, SALVAMENTO.minimoEmSegundosEntreSalvamentos * 1000);

  jogo.canal.escutar(({ type }) => {
    if (type === 'vendido' || type === 'melhoriaComprada' || type === 'areaEsvaziada')
      intervaloMinimo.pedido();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) intervaloMinimo.agora();
  });
  window.addEventListener('pagehide', intervaloMinimo.agora);
  return {
    ...intervaloMinimo,
    /** Grava e espera, para o "Salvar e sair". */
    async descarregar(): Promise<void> {
      if (jogo.estado.segundosJogados === 0) return;
      await salvarJogo(plataforma, tirarRetrato(jogo.estado));
    },
  };
}
