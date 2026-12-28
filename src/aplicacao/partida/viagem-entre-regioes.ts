// A ida de uma região a outra: a carga antes do portão e a troca atrás da cortina.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import { PORTAIS_DA_PRACA, PORTAL } from '#configuracao/regioes/portoes';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import type { Painel } from '#interface/painel/painel';
import { t } from '#textos/textos';

/** Perto do portão de uma região aberta (15 m), baixa os modelos dela: a troca já não espera. */
export function criarCarregarAntesDoPortao(desenho: DesenhoDaCena, jogo: Jogo): () => void {
  const pedido = new Set<IdDaRegiao>();
  return () => {
    const { estado } = jogo;
    if (estado.regiao !== 'plaza') return;
    for (const portal of PORTAIS_DA_PRACA) {
      if (pedido.has(portal.to) || !estado.regioesAbertas.includes(portal.to)) continue;
      if (
        Math.hypot(estado.jogador.x - portal.x, estado.jogador.z - portal.z) >
        PORTAL.metrosParaCarregarAntes
      )
        continue;
      pedido.add(portal.to);
      desenho.prepararRegiao(portal.to).catch((erro: unknown) => {
        pedido.delete(portal.to);
        console.warn(erro);
      });
    }
  };
}

/** A troca de região, atrás da cortina: o portão e o mapa da cidade chamam isto. */
export function irParaRegiao(
  painel: Painel,
  jogo: Jogo,
  desenho: DesenhoDaCena,
  regiao: IdDaRegiao,
  depois?: () => void,
): void {
  painel.cortina.tocar(t(`region.${regiao}`), async () => {
    await desenho.prepararRegiao(regiao);
    jogo.enviar({ type: 'entrarNaRegiao', regiao });
    depois?.();
  });
}

export function exporGanchoDaRegiao(painel: Painel, jogo: Jogo, desenho: DesenhoDaCena): void {
  jogo.canal.escutar((evento) => {
    if (evento.type === 'passarPeloPortao') irParaRegiao(painel, jogo, desenho, evento.regiao);
    // O final termina na praça, com todo mundo em volta da fonte.
    if (evento.type === 'cidadeLimpa' && jogo.estado.regiao !== 'plaza')
      irParaRegiao(painel, jogo, desenho, 'plaza');
  });
  if (!import.meta.env.DEV) return;
  Object.assign(window, {
    __irParaRegiao: (regiao: IdDaRegiao) => irParaRegiao(painel, jogo, desenho, regiao),
  });
}
