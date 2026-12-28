// A barra da área em que a pessoa está.

import { PAINEL } from '#configuracao/painel/painel';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import { areaNoPonto, pegarAreaEmPorcentagem } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

/**
 * A barra presa embaixo da placa: desce ao entrar numa área e sobe ao sair. Espera meio segundo
 * antes de trocar, para não piscar na divisa.
 */
export function criarBarraDaArea(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'area');
  caixa.hidden = true;
  const linha = criarElemento(caixa, '', 'p');
  const nome = criarTexto(linha, '', 'span');
  const textoDaPorcentagem = criarTexto(linha, '', 'span');
  const enchimento = criarElemento(criarElemento(caixa, 'barra'), '', 'i');
  let mostrado = -1;
  let pendente = -1;
  let pendenteDesde = 0;
  let ultimo = '';

  function escolherArea(estado: EstadoDoJogo): number {
    const aqui = areaNoPonto(dadosDe(estado), estado.jogador.x, estado.jogador.z);
    if (aqui === mostrado) {
      pendente = mostrado;
      return mostrado;
    }
    if (aqui !== pendente) {
      pendente = aqui;
      pendenteDesde = estado.segundosJogados;
    }
    // Partida carregada volta no tempo: aí troca na hora.
    const esperou = estado.segundosJogados - pendenteDesde;
    if (esperou >= PAINEL.trocaDaAreaEmSegundos || esperou < 0) mostrado = aqui;
    return mostrado;
  }

  return {
    /** Devolve a área mostrada: o número grande, fora da praça, fala da mesma. */
    atualizar(estado: EstadoDoJogo): number {
      const area = escolherArea(estado);
      const regras = dadosDe(estado).areas[area];
      caixa.hidden = !regras;
      // Ao sair, a barra sobe com o que tinha.
      if (!regras) return area;
      // Fora da praça o número grande já é o da área: a barra mostra o total da região.
      const daRegiao = estado.regiao !== 'plaza';
      const porcentagem = daRegiao
        ? pegarLimpoEmPorcentagem(estado)
        : pegarAreaEmPorcentagem(estado, area);
      const chave = `${estado.regiao}|${area}|${porcentagem}`;
      if (chave === ultimo) return area;
      ultimo = chave;
      nome.set(
        daRegiao ? t('hud.regionClean') : nomeDaArea(estado.versaoDoMapa, estado.regiao, area),
      );
      textoDaPorcentagem.set(t('hud.percent', { porcentagem }));
      enchimento.style.width = `${porcentagem}%`;
      return area;
    },
  };
}
