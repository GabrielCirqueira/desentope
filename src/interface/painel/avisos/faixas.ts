// Uma fila só para as faixas: área limpa, fim de capítulo e os quartos da praça, uma de cada vez.

import { REABERTURA } from '#configuracao/lixo/area-quase-limpa';
import { PAINEL } from '#configuracao/painel/painel';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { faixaDaBarraca } from '#interface/painel/avisos/faixa-da-barraca';
import { criarFimDoCapitulo } from '#interface/painel/missoes/fim-do-capitulo';
import { criarElemento, criarTexto } from '#interface/pecas/escrever-no-html';
import { formatarTempo } from '#interface/pecas/formatar';
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { pegarRarosDaArea } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

export interface Faixa {
  titulo: string;
  detalhe: string;
  /** Tempo na tela, quando não é o das outras. */
  segundos?: number;
  /** O desenho ao lado, como o da ferramenta que liberou. */
  imagem?: string;
}

function faixaDaArea(estado: EstadoDoJogo, area: number): Faixa {
  const raros = pegarRarosDaArea(area);
  const achado = raros.filter((id) => estado.rarosAchados.includes(id)).length;
  const segundos = estado.segundosJogados - (estado.numeros.fimDaAreaEmSegundos.at(-2) ?? 0);
  return {
    titulo: t('banner.area'),
    detalhe: t('banner.areaDetail', {
      material: nomeDaArea(estado.versaoDoMapa, estado.regiao, area),
      tempo: formatarTempo(segundos),
      achado,
      total: raros.length,
    }),
  };
}

export function criarMarco(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'faixa');
  const titulo = criarTexto(caixa, '', 'span');
  const detalhe = criarTexto(caixa, '', 'small');
  const desenho = criarElemento(caixa, 'faixa-desenho', 'img') as HTMLImageElement;
  desenho.alt = '';
  desenho.hidden = true;
  caixa.hidden = true;
  const fila: Faixa[] = [];
  const fimDoCapitulo = criarFimDoCapitulo();
  let restante = 0;
  let alcancado = -1;
  let regiao: IdDaRegiao | null = null;

  const vigiarParte = (estado: EstadoDoJogo): void => {
    // Cada região tem a sua conta: ao trocar, a primeira leitura só anota onde ela está.
    if (estado.regiao !== regiao) alcancado = -1;
    regiao = estado.regiao;
    const parte = pegarLimpoEmPorcentagem(estado) / 100;
    const quantidade = REABERTURA.marcos.filter((lugar) => parte >= lugar).length;
    // Jogo aberto já adiantado não repete a faixa: a primeira leitura só anota onde está.
    // No fim da praça quem avisa é a tela dela.
    const naCena = regiao === 'plaza' && ['draining', 'done'].includes(estado.finale.etapa);
    if (alcancado >= 0 && quantidade > alcancado && !naCena) {
      const porcentagem = Math.round((REABERTURA.marcos[quantidade - 1] ?? 1) * 100);
      fila.push({ titulo: t(`banner.milestone.${regiao}`, { porcentagem }), detalhe: '' });
    }
    alcancado = quantidade;
  };

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'capituloPronto')
        fila.push(...fimDoCapitulo(estado, evento.area, evento.dinheiro));
      if (evento.type === 'barracaComNovidade') fila.push(faixaDaBarraca(evento));
      if (evento.type !== 'areaEsvaziada') return;
      if (dadosDe(estado).areas[evento.indiceDaArea])
        fila.push(faixaDaArea(estado, evento.indiceDaArea));
    },
    /** `seconds`: o tempo que passou à vista; parado, a faixa espera. */
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      vigiarParte(estado);
      restante -= segundos;
      if (restante > 0) return;
      const proximo = segundos > 0 ? fila.shift() : undefined;
      if (!proximo) {
        if (segundos > 0) caixa.hidden = true;
        return;
      }
      const padrao = fila.length > 1 ? PAINEL.pressaDaFaixaEmSegundos : PAINEL.faixaEmSegundos;
      restante = proximo.segundos ?? padrao;
      titulo.set(proximo.titulo);
      detalhe.set(proximo.detalhe);
      if (proximo.imagem) desenho.src = proximo.imagem;
      desenho.hidden = !proximo.imagem;
      caixa.hidden = false;
    },
  };
}
