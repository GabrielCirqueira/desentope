// Liga o E aos cartões e as teclas 1 a 8, X e a rodinha à barra de ferramentas.

import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { IDS_DA_MELHORIA } from '#configuracao/comercio/melhorias';
import { LUGARES_DA_BARRA_DE_FERRAMENTAS } from '#configuracao/ferramentas/comum/barra';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { criarLojaRapida } from '#interface/painel/bolso/compra-rapida';
import type { Painel } from '#interface/painel/painel';
import { podeComprar } from '#regras/comercio/melhorias';
import { finalOcupado } from '#regras/final/final-ocupado';

/** Teclas que escondem partes da tela, e a classe que cada uma liga. */
const CHAVES_DO_ESCONDERIJO: Record<string, string> = { KeyH: 'modo-foto', KeyJ: 'sem-pedido' };

/** A compra pelos cartões, que avisa quando falta dinheiro. */
function criarCompra(jogo: Jogo, painel: Painel, tocar: (som: 'noMoney' | 'cardKey') => void) {
  /** Compra a melhoria pedida (os cartões do E). */
  const comprar = (melhoria: (typeof IDS_DA_MELHORIA)[number]) => {
    if (podeComprar(jogo.estado, melhoria))
      return jogo.enviar({ type: 'comprarMelhoria', melhoria });
    painel.negar(melhoria);
    tocar('noMoney');
  };
  return comprar;
}

export function comecarLojaRapida(
  ui: HTMLElement,
  jogo: Jogo,
  estaTocando: () => boolean,
  painel: Painel,
  tocar: (som: 'noMoney' | 'cardKey') => void,
) {
  const comprar = criarCompra(jogo, painel, tocar);
  let ultimaFerramenta: IdDaFerramentaDeGari = 'scrubber';
  /** Passa a ferramenta para a mão e lembra a anterior, para o X voltar a ela. */
  const escolher = (ferramenta: IdDaFerramentaDeGari) => {
    const segurado = jogo.estado.ferramentas.segurado;
    if (segurado && segurado !== 'hands') ultimaFerramenta = segurado;
    jogo.enviar({ type: 'escolherFerramenta', ferramenta });
  };
  const loja = criarLojaRapida(ui, comprar);
  const alternarEscondido = (codigo: string, nome: string) => {
    ui.classList.toggle(nome);
    if (codigo === 'KeyJ') tocar('cardKey');
  };
  window.addEventListener('keydown', (evento) => {
    // H esconde a interface, para gravar vídeo; J esconde o cartão do pedido.
    const esconder = CHAVES_DO_ESCONDERIJO[evento.code];
    if (esconder && !evento.repeat && estaTocando()) alternarEscondido(evento.code, esconder);
    if (!estaTocando() || evento.repeat || finalOcupado(jogo.estado)) return;
    const escolhido = LUGARES_DA_BARRA_DE_FERRAMENTAS[Number(evento.key) - 1];
    if (escolhido) escolher(escolhido.ferramenta);
    if (evento.code === 'KeyX') alternarMaos();
  });
  /** Anda pelas ferramentas que a pessoa tem; as que faltam comprar ficam de fora. */
  const ciclo = (passo: number): void => {
    const possuido = LUGARES_DA_BARRA_DE_FERRAMENTAS.filter(
      (lugar) => (jogo.estado.ferramentas.niveis[lugar.ferramenta] ?? 0) > 0,
    );
    const lugar = possuido.findIndex(
      (lugar) => lugar.ferramenta === jogo.estado.ferramentas.segurado,
    );
    const proximo = possuido[(lugar + passo + possuido.length) % possuido.length];
    if (proximo) escolher(proximo.ferramenta);
  };
  const alternarMaos = (): void =>
    escolher(jogo.estado.ferramentas.segurado === 'hands' ? ultimaFerramenta : 'hands');
  window.addEventListener(
    'wheel',
    (evento) => {
      if (!estaTocando() || evento.deltaY === 0) return;
      ciclo(Math.sign(evento.deltaY));
    },
    { passive: true },
  );
  jogo.canal.escutar((evento) => {
    if (evento.type === 'melhoriaComprada') loja.comemorar(evento.melhoria);
  });
  return {
    /** Chamada depois de cada passo. */
    passo(): void {
      const { entrada } = jogo;
      const livre = estaTocando() && !finalOcupado(jogo.estado);
      if (livre && entrada.ferramenta !== 0) ciclo(Math.sign(entrada.ferramenta));
      // Com os cartões fechados, o botão de comprar alterna entre as mãos e a ferramenta.
      if (livre && entrada.confirmar && !loja.estaAberto()) alternarMaos();
      if (!loja.estaAberto()) return;
      if (jogo.entrada.escolher !== 0) loja.mover(Math.sign(jogo.entrada.escolher));
      if (jogo.entrada.confirmar) loja.comprarEscolhido();
    },
    quadro(): void {
      if (!estaTocando()) loja.definirAberto(false);
      loja.atualizar(jogo.estado);
      painel.definirCartoesAbertos(loja.estaAberto());
    },
  };
}
