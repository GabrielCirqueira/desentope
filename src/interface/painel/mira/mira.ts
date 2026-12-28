// A mira muda de forma: ponto, anel da força, mochila cheia ou cadeado.

import { FINAL } from '#configuracao/final/cena-final';
import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { LOJA } from '#configuracao/reabertura/lojas';
import { PORTAL } from '#configuracao/regioes/portoes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { progressoDoRalo } from '#regras/agua/abrir-ralo';
import { lavarProgresso } from '#regras/ferramentas/mangueira/lavar';
import {
  limiteDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { podePularFinal } from '#regras/final/final';
import { pegarDicaDoAlvo } from '#regras/lixo/alvos/alvo-na-mira';
import { pegarManchaNaMira } from '#regras/lixo/alvos/mancha-na-mira';
import { progressoDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { segurarSegundosDe } from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

// Muda só quando o anel anda este tanto (de 0 a 100): escrever a cada quadro custa caro.
const PASSO_DO_ANEL = 1;

// Desenhos de art/design/telas/HudPecas.html.
const FORMAS = `<svg viewBox="0 0 160 160" aria-hidden="true">
<g class="anel"><circle cx="80" cy="80" r="58" fill="none" stroke="#14264D" stroke-width="22"/>
<circle cx="80" cy="80" r="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="12"/>
<circle class="forca" cx="80" cy="80" r="58" fill="none" stroke-width="12" pathLength="100" transform="rotate(-90 80 80)"/></g>
<circle class="ponto" cx="80" cy="80" r="8" fill="#fff" stroke="#14264D" stroke-width="5"/>
<g class="cheia" transform="translate(46 40)"><rect x="12" y="16" width="48" height="50" rx="12" fill="#D32F2F" stroke="#14264D" stroke-width="6"/>
<path d="M25 16v-5a11 11 0 0 1 22 0v5" fill="none" stroke="#14264D" stroke-width="6"/>
<path d="M36 29v15" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="36" cy="55" r="4" fill="#fff"/></g>
<g class="cadeado" transform="translate(46 40)"><rect x="8" y="34" width="52" height="42" rx="9" fill="#fff" stroke="#14264D" stroke-width="6"/>
<path d="M19 34V23a15 15 0 0 1 30 0v11" fill="none" stroke="#14264D" stroke-width="7"/></g>
<g class="xis"><path d="M62 62l36 36M98 62l-36 36" stroke="#14264D" stroke-width="18" stroke-linecap="round"/>
<path d="M62 62l36 36M98 62l-36 36" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g></svg>`;

type Forma = 'ponto' | 'cheia' | 'cadeado' | 'xis' | 'nada';

function escolherForma(estado: EstadoDoJogo): Forma {
  if (podePularFinal(estado)) return 'nada';
  const dica = pegarDicaDoAlvo(estado);
  if (dica.tipo === 'full') return 'cheia';
  if (dica.tipo === 'far') return 'xis';
  const preso = dica.tipo === 'locked' || dica.tipo === 'areaLocked';
  return preso || (dica.tipo === 'wrong' && !dica.possuido) ? 'cadeado' : 'ponto';
}

/** Quanto o que se segura já cedeu, de 0 a 100. */
/** Segurar E para consertar, reabrir uma loja ou abrir um portão: o anel enche com o tempo. */
function segurarProgresso(estado: EstadoDoJogo): number {
  if (estado.carrinho.chamadaEmSegundos > 0) {
    return (estado.carrinho.chamadaEmSegundos / CARRINHO.chamadaEmSegundos) * 100;
  }
  const { tipoDaSegurada, seguradaEmSegundos, indiceDaSegurada, tabuasDaLoja } = estado.reabertura;
  if (seguradaEmSegundos <= 0) return 0;
  if (tipoDaSegurada === 'gate') return (seguradaEmSegundos / PORTAL.seguradaEmSegundos) * 100;
  if (tipoDaSegurada === 'repair')
    return (seguradaEmSegundos / segurarSegundosDe(estado, indiceDaSegurada)) * 100;
  if (tipoDaSegurada !== 'shop') return 0;
  const precisar =
    (tabuasDaLoja[indiceDaSegurada] ?? 0) < LOJA.tabuas
      ? LOJA.tabuaEmSegundos
      : LOJA.portaDeEnrolarEmSegundos;
  return (seguradaEmSegundos / precisar) * 100;
}

function escolherProgresso(estado: EstadoDoJogo): number {
  if (estado.finale.etapa === 'plug')
    return (estado.finale.segundos / FINAL.seguradaEmSegundos) * 100;
  const { segundos, pecas, total } = estado.venda;
  // Já segurando, um fio de anel aparece antes de a primeira peça cair.
  if (segundos > 0) return Math.max(PASSO_DO_ANEL, (pecas / total) * 100);
  const rastelado = quantidadeDeRastelos(estado);
  if (rastelado > 0) return (rastelado / limiteDoRastelo(estado)) * 100;
  const segurada = segurarProgresso(estado);
  if (segurada > 0) return segurada;
  const mancha =
    estado.jato.em || estado.ferramentaDoChao.limpando ? pegarManchaNaMira(estado) : null;
  if (mancha) return lavarProgresso(dadosDe(estado), mancha) * 100;
  if (pegarDicaDoAlvo(estado).tipo !== 'use') return 0;
  const alvo = estado.alvos[estado.alvoDaMira];
  if (!alvo) return 0;
  if (alvo.tipo === 'big') return progressoDoGrande(dadosDe(estado), alvo) * 100;
  if (alvo.tipo === 'drain') return progressoDoRalo(alvo) * 100;
  return (1 - alvo.pecasRestantes / alvo.pecas) * 100;
}

export function criarMira(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'mira');
  caixa.innerHTML = FORMAS;
  const anel = caixa.querySelector<SVGElement>('.forca');
  let forma: Forma | '' = '';
  let cheio = -1;
  return {
    atualizar(estado: EstadoDoJogo): void {
      const proximo = escolherForma(estado);
      if (proximo !== forma) {
        forma = proximo;
        caixa.dataset.forma = proximo;
      }
      const progresso = Math.min(100, Math.max(0, escolherProgresso(estado)));
      if (Math.abs(progresso - cheio) < PASSO_DO_ANEL && progresso > 0 === cheio > 0) return;
      cheio = progresso;
      caixa.classList.toggle('com-anel', progresso > 0);
      caixa.classList.toggle('ralo', estado.alvos[estado.alvoDaMira]?.tipo === 'drain');
      if (anel) anel.style.strokeDasharray = `${progresso} 100`;
    },
  };
}
