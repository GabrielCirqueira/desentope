// Os avisos de conserto, loja e região: a pilha na tela e a faixa da festa.
import { FESTA } from '#configuracao/moradores/moradores';
import { PAINEL_DA_REABERTURA } from '#configuracao/painel/avisos-da-reabertura';
import {
  avisoDeQuemSujou,
  avisoDoEvento,
  dinheiro,
  FALA_DA_CHEGADA,
  type TextoDoAviso,
} from '#interface/painel/avisos/texto-do-aviso';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { temPegadas } from '#regras/pedidos/sujeira-fresca';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { t } from '#textos/textos';

interface Aviso {
  /** O que está escrito: o mesmo texto não aparece duas vezes ao mesmo tempo. */
  escrito: string;
  elemento: HTMLElement;
  restante: number;
}

function linha(pai: HTMLElement, className: string, texto: string): void {
  criarElemento(pai, className, 'span').textContent = texto;
}

function criarPilha(avisos: HTMLElement) {
  const mostrado: Aviso[] = [];
  let aluguel: Aviso | null = null;
  let somaDoAluguel = 0;

  const empurrar = (texto: TextoDoAviso): Aviso => {
    const { titulo, detalhe, tipo } = texto;
    const restante =
      texto === FALA_DA_CHEGADA
        ? PAINEL_DA_REABERTURA.falaEmSegundos
        : PAINEL_DA_REABERTURA.avisoEmSegundos;
    const escrito = `${titulo}|${detalhe}`;
    const igual = mostrado.find((aviso) => aviso.escrito === escrito);
    if (igual) {
      igual.restante = restante;
      return igual;
    }
    const elemento = criarElemento(avisos, `aviso-vida ${tipo}`);
    if (texto.rosto) {
      const imagem = criarElemento(elemento, 'aviso-rosto', 'img') as HTMLImageElement;
      imagem.src = texto.rosto;
      imagem.alt = '';
    }
    linha(elemento, 'aviso-titulo', titulo);
    if (detalhe) linha(elemento, 'detalhe', detalhe);
    const aviso = { escrito, elemento, restante };
    mostrado.push(aviso);
    while (mostrado.length > PAINEL_DA_REABERTURA.avisosMostrados)
      mostrado.shift()?.elemento.remove();
    return aviso;
  };

  return {
    empurrar,
    /** Várias lojas em sequência: um aviso só, que soma enquanto está na tela. */
    somarAluguel(quantia: number): void {
      const naTela = aluguel !== null && mostrado.includes(aluguel);
      somaDoAluguel = naTela ? somaDoAluguel + quantia : quantia;
      const titulo = t('shop.rent', { dinheiro: dinheiro(somaDoAluguel) });
      if (!naTela || !aluguel) {
        aluguel = empurrar({ titulo, detalhe: '', tipo: 'aluguel' });
        return;
      }
      aluguel.escrito = `${titulo}|`;
      aluguel.elemento.replaceChildren();
      linha(aluguel.elemento, 'aviso-titulo', titulo);
      aluguel.restante = PAINEL_DA_REABERTURA.avisoEmSegundos;
    },
    envelhecer(segundos: number): void {
      for (const [indice, item] of [...mostrado.entries()].reverse()) {
        item.restante -= segundos;
        if (item.restante > 0) continue;
        item.elemento.remove();
        mostrado.splice(indice, 1);
      }
    },
  };
}

/** Faixas de loja aberta, aluguel e prêmio. */
export function criarPainelDaReabertura(pai: HTMLElement) {
  const avisos = criarElemento(pai, 'avisos-vida');
  avisos.setAttribute('role', 'status');
  const faixa = criarElemento(pai, 'faixa-festa');
  linha(faixa, 'faixa-titulo', t('party.title'));
  linha(faixa, 'detalhe', t('party.text'));
  faixa.hidden = true;
  const pilha = criarPilha(avisos);

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'aluguelPago' || evento.type === 'aluguelDaBarraca') {
        pilha.somarAluguel(evento.dinheiro);
        return;
      }
      const texto =
        evento.type === 'pedidoOferecido' && temPegadas(estado)
          ? avisoDeQuemSujou(estado)
          : avisoDoEvento(evento, dadosDe(estado));
      if (texto) pilha.empurrar(texto);
    },
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      pilha.envelhecer(segundos);
      // A faixa fica nos primeiros segundos da festa; a roda na fonte dura mais.
      const restante = estado.reabertura.festaEmSegundos ?? 0;
      faixa.hidden = restante <= FESTA.segundosParaJuntar - FESTA.faixaEmSegundos;
    },
  };
}
