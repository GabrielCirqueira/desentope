// Liga teclado, mouse e controle ao jogo e às telas.
import { CONTROLE } from '#configuracao/entrada/controle';
import { TRAVA_DO_MOUSE } from '#configuracao/entrada/prender-o-mouse';
import { criarGerenteDaEntrada, type GerenteDaEntrada } from '#entrada/gerente-da-entrada';
import { criarTravaDoPonteiro } from '#entrada/teclado/mouse-preso';
import { escutarMouseDoTeclado } from '#entrada/teclado/teclado-e-mouse';
import { criarCliqueParaPartida } from '#interface/telas/entrada/clique-para-jogar';

export interface Controles {
  entrada: GerenteDaEntrada;
  /** Com uma tela aberta, o mouse fica solto e o jogo ignora a entrada. */
  definirMenuAberto(aberto: boolean): void;
}

/**
 * Se o Esc está apertado agora. Com ele apertado, o navegador solta o mouse que acabou de prender,
 * e a pausa abriria sozinha.
 */
function vigiarEsc(): () => boolean {
  let apertado = false;
  const anotar = (evento: KeyboardEvent): void => {
    if (evento.code === 'Escape') apertado = evento.type === 'keydown';
  };
  window.addEventListener('keydown', anotar, { capture: true });
  window.addEventListener('keyup', anotar);
  window.addEventListener('blur', () => {
    apertado = false;
  });
  return () => apertado;
}

/** Liga entrada, mouse preso e o aviso "clique para jogar". */
export function criarControles(
  raiz: HTMLElement,
  canvas: HTMLElement,
  aoTrancarPerdido: () => void,
): Controles {
  const entrada = criarGerenteDaEntrada(CONTROLE);
  // `?nolock` deixa testar sem prender o mouse, só em desenvolvimento.
  const semTrava = import.meta.env.DEV && new URLSearchParams(window.location.search).has('nolock');
  const camada = criarCliqueParaPartida(raiz, () => trava.pedido());
  let menuAberto = true;
  // O aviso só aparece se o navegador recusar prender o mouse mesmo depois de um clique ou tecla.
  let recusado = false;
  let esperando = false;
  let perdidoEmMs = Number.NEGATIVE_INFINITY;
  let voltouEmMs = Number.NEGATIVE_INFINITY;
  const escApertado = vigiarEsc();
  const atualizar = () => {
    camada.definirVisivel(recusado && !semTrava && !menuAberto && !trava.ehPreso());
    raiz.toggleAttribute('data-jogando', !semTrava && !menuAberto && !recusado);
  };
  const trava = criarTravaDoPonteiro(
    canvas,
    (preso) => {
      esperando = false;
      if (preso) recusado = false;
      else entrada.soltarTudo();
      atualizar();
      if (preso || menuAberto) return;
      perdidoEmMs = performance.now();
      // O Esc que fechou a tela também solta o mouse: já valeu uma ação, não vale outra.
      if (escApertado() || perdidoEmMs - voltouEmMs < TRAVA_DO_MOUSE.escAindaValeEmMs) return;
      // O Esc que solta o mouse não chega como tecla: perder a trava é que avisa.
      aoTrancarPerdido();
    },
    () => {
      esperando = false;
      recusado = true;
      atualizar();
    },
  );
  /**
   * Prende o mouse assim que o navegador deixar. O Esc não conta como gesto: quem volta da pausa
   * por ele joga com o mouse solto até a primeira tecla ou clique.
   */
  const tentarTravar = () => {
    if (semTrava || escApertado() || menuAberto || recusado || esperando || trava.ehPreso()) return;
    if (!navigator.userActivation.isActive) return;
    if (performance.now() - perdidoEmMs < TRAVA_DO_MOUSE.novaTentativaEmMs) return;
    esperando = true;
    trava.pedido();
  };
  for (const type of ['keydown', 'mousedown', 'mousemove'] as const) {
    window.addEventListener(type, tentarTravar);
  }
  escutarMouseDoTeclado(entrada, () => !menuAberto && !recusado);
  atualizar();
  return {
    entrada,
    definirMenuAberto(aberto) {
      if (menuAberto && !aberto) voltouEmMs = performance.now();
      menuAberto = aberto;
      entrada.soltarTudo();
      recusado = false;
      if (aberto) trava.soltar();
      else tentarTravar();
      atualizar();
    },
  };
}
