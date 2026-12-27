// O caderno de missões: tudo que há para fazer, por assunto, e qual delas a seta segue.

import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type AbaDoCaderno, escreverAba } from '#interface/telas/missoes/linhas-do-caderno';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

const ABAS: readonly AbaDoCaderno[] = ['chapters', 'repairs', 'shops', 'requests', 'rares', 'city'];

export interface TratadoresDoCaderno {
  aoMarcar(missao: string | null): void;
  aoRecusar(): void;
  aoFechar(): void;
}

/** Põe o foco de volta na mesma linha, depois que a lista é refeita. */
function focarMissao(corpo: HTMLElement, quem: string | undefined): void {
  for (const botao of corpo.querySelectorAll<HTMLElement>('[data-missao]'))
    if (botao.dataset.missao === quem) botao.focus();
}

function criarBotao(pai: HTMLElement, className: string, rotulo: string): HTMLButtonElement {
  const botao = criarElemento(pai, className, 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.textContent = rotulo;
  return botao;
}

export function criarCaderno(pai: HTMLElement, tratadores: TratadoresDoCaderno) {
  const tela = criarElemento(pai, 'tela tela-do-caderno');
  tela.hidden = true;
  criarElemento(tela, 'titulo tela-titulo', 'h1').textContent = t('mission.title');
  const fundo = criarBotao(tela, 'placa fixa centro tela-voltar', t('screen.back'));
  fundo.addEventListener('click', tratadores.aoFechar);
  const linhaDasAbas = criarElemento(tela, 'caderno-abas');
  const corpo = criarElemento(tela, 'quadro com-abas caderno-corpo');
  let mostrado: EstadoDoJogo | null = null;
  let daVez: AbaDoCaderno = 'chapters';
  /** Os grupos abertos. Cada vez que o caderno abre, volta a ser só o daqui e o da missão da vez. */
  const abertas = new Set<IdDaRegiao>();

  const abas = ABAS.map((aba) => {
    const botao = criarBotao(linhaDasAbas, 'aba', t(`mission.tab.${aba}`));
    botao.addEventListener('click', () => {
      escolher(aba);
      corpo.scrollTop = 0;
    });
    return { aba, botao };
  });

  const marcar = (missao: string | null): void => {
    const foco = document.activeElement;
    const quem = foco instanceof HTMLElement ? foco.dataset.missao : undefined;
    tratadores.aoMarcar(missao);
    escolher(daVez);
    focarMissao(corpo, quem);
  };

  const recusar = (): void => {
    tratadores.aoRecusar();
    escolher(daVez);
    abas.find(({ aba }) => aba === daVez)?.botao.focus();
  };

  const abrir = (regiao: IdDaRegiao): void => {
    if (!abertas.delete(regiao)) abertas.add(regiao);
    escolher(daVez);
    corpo.querySelector<HTMLElement>(`[data-grupo="${regiao}"]`)?.focus();
  };

  const escolher = (aba: AbaDoCaderno): void => {
    daVez = aba;
    if (mostrado)
      escreverAba(corpo, mostrado, aba, abertas, {
        aoMarcar: marcar,
        aoAbrir: abrir,
        aoRecusar: recusar,
      });
    for (const item of abas) item.botao.setAttribute('aria-selected', String(item.aba === aba));
  };

  return {
    pick: escolher,
    mostrar(estado: EstadoDoJogo): void {
      mostrado = estado;
      abertas.clear();
      abertas.add(estado.missoes.principal?.regiao ?? estado.regiao).add(estado.regiao);
      escolher(daVez);
      tela.hidden = false;
      corpo.querySelector('.atual')?.scrollIntoView({ block: 'nearest' });
      abas.find(({ aba }) => aba === daVez)?.botao.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
