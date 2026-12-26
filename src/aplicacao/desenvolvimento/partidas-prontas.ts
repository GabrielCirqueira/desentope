// Só em desenvolvimento: F8 lista as quatro partidas prontas, jogadas pelo robô
// (`scripts/robo/partidas-prontas.ts`). Elas moram numa gaveta à parte: a partida da pessoa não muda.

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarPlataformaDoWeb } from '#plataforma/navegador';
import type { Plataforma } from '#plataforma/plataforma';
import { t } from '#textos/textos';
import '../../interface/estilos/desenvolvimento/partidas-prontas.css';

const PARTIDAS = {
  comeco: null,
  praca: () => import('./partidas/praca.json'),
  feira: () => import('./partidas/feira.json'),
  parque: () => import('./partidas/parque.json'),
} as const;
type JogoPronto = keyof typeof PARTIDAS;

const NOMES = Object.keys(PARTIDAS) as JogoPronto[];
const CHAVES_MANTIDAS = ['settings', 'quality.auto'] as const;

function irPara(nome: JogoPronto | null): void {
  window.location.search = nome ? `?partida=${nome}` : '';
}

function escutarPainel(): void {
  let painel: HTMLElement | null = null;
  window.addEventListener('keydown', ({ code: codigo }) => {
    if (codigo !== 'F8') return;
    if (painel) {
      painel.remove();
      painel = null;
      return;
    }
    document.exitPointerLock();
    painel = criarElemento(document.body, 'dev-games');
    criarElemento(painel, '', 'h2').textContent = t('dev.title');
    criarElemento(painel, '', 'p').textContent = t('dev.text');
    for (const nome of [...NOMES, null]) {
      const botao = criarElemento(painel, 'aba', 'button');
      botao.textContent = t(nome ? `dev.${nome}` : 'dev.minha');
      botao.addEventListener('click', () => irPara(nome));
    }
  });
}

/** `?partida=feira` abre a partida pronta do começo dela; sem isso, null e vale a da pessoa. */
export async function abrirJogoPronto(): Promise<Plataforma | null> {
  escutarPainel();
  const desejado = new URLSearchParams(window.location.search).get('partida');
  const nome = NOMES.find((item) => item === desejado);
  if (!nome) return null;
  const proprio = criarPlataformaDoWeb();
  const desenhista = criarPlataformaDoWeb(`pronta.${nome}.`);
  for (const chave of CHAVES_MANTIDAS) {
    const valor = await proprio.ler(chave);
    if (valor !== null) await desenhista.escrever(chave, valor);
  }
  const salvar = await PARTIDAS[nome]?.();
  if (salvar) await desenhista.escrever('save', JSON.stringify(salvar.default));
  else await desenhista.tirar('save');
  return desenhista;
}
