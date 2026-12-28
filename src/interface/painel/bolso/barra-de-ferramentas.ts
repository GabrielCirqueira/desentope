// A barra de ferramentas do painel.
import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type ChaveDoTexto, t } from '#textos/textos';

const temNaBarra = (estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari): boolean =>
  ferramenta === 'hands' || (estado.ferramentas.niveis[ferramenta] ?? 0) > 0;

/** O estado do espaço: na mão, pede (é a que rende mais no alvo mirado) ou só tem. */
function classeDoLugar(estado: EstadoDoJogo, ferramenta: IdDaFerramentaDeGari): string {
  if (estado.ferramentas.segurado === ferramenta) return 'espaco na-mao';
  return estado.sugestao.ferramenta === ferramenta ? 'espaco pede' : 'espaco';
}

/** Só muda o HTML quando há o que mudar. */
function vestirLugar(
  elemento: HTMLElement,
  estado: EstadoDoJogo,
  ferramenta: IdDaFerramentaDeGari,
  tremor: boolean,
): void {
  const classe = classeDoLugar(estado, ferramenta) + (tremor ? ' balanca' : '');
  if (elemento.className !== classe) elemento.className = classe;
  const esconder = !temNaBarra(estado, ferramenta);
  if (elemento.hidden !== esconder) elemento.hidden = esconder;
}

/** Embaixo, no centro: as mãos, uma divisória e os 8 espaços de ferramenta. */
export function criarBarraDeFerramentas(pai: HTMLElement) {
  const barra = criarElemento(pai, 'ferramentas');
  const nome = criarElemento(pai, 'nome-ferramenta');
  const lugares = new Map<IdDaFerramentaDeGari, HTMLElement>();
  const acrescentar = (
    ferramenta: IdDaFerramentaDeGari,
    chave: string,
    icone: string | null,
  ): void => {
    const lugar = criarElemento(barra, 'espaco vazio');
    const rotulo = document.createElement('u');
    rotulo.textContent = chave;
    lugar.append(rotulo);
    if (icone) {
      const imagem = document.createElement('img');
      imagem.src = `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${icone}.webp`;
      imagem.alt = '';
      lugar.append(imagem);
    }
    lugares.set(ferramenta, lugar);
  };
  acrescentar('hands', BARRA_DE_FERRAMENTAS.chaveDasMaos, BARRA_DE_FERRAMENTAS.iconeDasMaos);
  barra.append(document.createElement('hr'));
  for (const lugar of LUGARES_DA_BARRA_DE_FERRAMENTAS)
    acrescentar(lugar.ferramenta, lugar.chave, lugar.icone);
  for (const chave of ['pad.lb', 'pad.rb'] as const)
    criarElemento(
      barra,
      `tecla no-controle ${chave === 'pad.lb' ? 'antes' : 'depois'}`,
      'span',
    ).textContent = t(chave);
  let mostrado: IdDaFerramentaDeGari | null | undefined;
  let esconderijoEm = 0;
  let tremendo: IdDaFerramentaDeGari | null = null;
  let tremorAte = 0;
  return {
    /** Clicou com a ferramenta errada: o espaço da certa balança. */
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'ferramentaErrada') return;
      tremendo = evento.precisar;
      tremorAte = performance.now() + BARRA_DE_FERRAMENTAS.tremorEmSegundos * 1000;
    },
    atualizar(estado: EstadoDoJogo): void {
      for (const [ferramenta, elemento] of lugares) {
        const tremor = ferramenta === tremendo && performance.now() < tremorAte;
        vestirLugar(elemento, estado, ferramenta, tremor);
      }
      if (estado.ferramentas.segurado !== mostrado) {
        mostrado = estado.ferramentas.segurado;
        esconderijoEm = performance.now() + BARRA_DE_FERRAMENTAS.nomeEmSegundos * 1000;
        nome.textContent = mostrado ? t(`tool.${mostrado}` as ChaveDoTexto) : '';
      }
      nome.hidden = performance.now() > esconderijoEm;
    },
  };
}
