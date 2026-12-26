// O mapa da cidade (art/design/telas/Mapa.html): as três regiões, onde se está e como
// ir. "Ir para lá" vale de qualquer lugar; a região fechada diz o que falta para abrir.
import { type IdDaRegiao, pegarRegiao, REGIOES } from '#configuracao/regioes/regioes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarQuadroDoMapa } from '#interface/telas/mapa/desenho-do-mapa';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { areasFaltando, areasProntas, etapaDoPortao } from '#regras/regioes/regioes';
import { t } from '#textos/textos';

export interface TratadoresDoMapa {
  aoIr(regiao: IdDaRegiao): void;
  aoAreas(): void;
  aoFechar(): void;
}

function criarBotao(pai: HTMLElement, className: string, rotulo: string): HTMLButtonElement {
  const botao = criarElemento(pai, className, 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.textContent = rotulo;
  return botao;
}

const dinheiro = (valor: number): string => `$${valor.toLocaleString('pt-BR')}`;

/** Quantos consertos e lojas da região já voltaram (a região atual lê o estado vivo). */
function linhaDaReabertura(estado: EstadoDoJogo, id: IdDaRegiao): string {
  const reabertura =
    id === estado.regiao ? estado.reabertura : estado.lugaresDaRegiao[id]?.reabertura;
  const dados = dadosDaRegiao(id);
  const consertado = reabertura?.consertado.filter(Boolean).length ?? 0;
  const partes = [t('map.repairs', { done: consertado, total: dados.consertos.length })];
  if (dados.lojas.length > 0) {
    const aberto = reabertura?.shopOpen.filter(Boolean).length ?? 0;
    partes.push(t('map.shops', { done: aberto, total: dados.lojas.length }));
  }
  return partes.join(' · ');
}

function encherCartao(
  cartao: HTMLElement,
  estado: EstadoDoJogo,
  id: IdDaRegiao,
  tratadores: TratadoresDoMapa,
): void {
  const regras = pegarRegiao(id);
  const aqui = estado.regiao === id;
  const etapa = etapaDoPortao(estado, id);
  criarElemento(cartao, 'titulo', 'h2').textContent = t(`region.${id}`);
  if (aqui) criarElemento(cartao, 'mapa-aqui', 'span').textContent = t('map.here');
  const pronto = areasProntas(estado, id);
  const porcentagem = aqui
    ? Math.floor(pegarLimpoEmPorcentagem(estado))
    : Math.floor((pronto / regras.quantidadeDeAreas) * 100);
  const barra = criarElemento(criarElemento(cartao, 'barra'), '', 'i');
  barra.style.width = `${porcentagem}%`;
  criarElemento(cartao, 'mapa-numeros', 'span').textContent =
    `${pronto} / ${regras.quantidadeDeAreas}`;
  if (etapa === 'enter')
    criarElemento(cartao, 'mapa-aviso', 'p').textContent = linhaDaReabertura(estado, id);
  if (etapa !== 'enter') {
    const preco = dinheiro(regras.aberto?.precoEmDinheiro ?? 0);
    const faltando = areasFaltando(estado, id);
    const preso = faltando === 1 ? 'map.lockedOne' : 'map.locked';
    const texto =
      etapa === 'locked' ? t(preso, { quantidade: faltando, preco }) : t('map.openHere');
    criarElemento(cartao, 'mapa-aviso', 'p').textContent = texto;
    return;
  }
  const botaoDeIr = criarBotao(cartao, 'placa amarela', t(aqui ? 'map.areas' : 'map.go'));
  botaoDeIr.addEventListener('click', () => (aqui ? tratadores.aoAreas() : tratadores.aoIr(id)));
}

export function criarMapaDaPraca(pai: HTMLElement, tratadores: TratadoresDoMapa) {
  const tela = criarElemento(pai, 'screen mapa-screen');
  tela.hidden = true;
  criarElemento(tela, 'titulo', 'h1').textContent = t('map.title');
  const fechar = criarBotao(tela, 'placa fixa centro screen-back', t('map.close'));
  fechar.addEventListener('click', tratadores.aoFechar);
  const quadro = criarQuadroDoMapa(tela);
  const linha = criarElemento(tela, 'mapa-cartoes');
  return {
    mostrar(estado: EstadoDoJogo): void {
      quadro.mostrar(estado, Math.floor(pegarLimpoEmPorcentagem(estado)));
      linha.replaceChildren();
      for (const { id } of REGIOES)
        encherCartao(criarElemento(linha, 'mapa-cartao'), estado, id, tratadores);
      tela.hidden = false;
      fechar.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
