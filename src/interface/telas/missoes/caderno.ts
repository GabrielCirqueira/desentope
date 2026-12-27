// O caderno de missões: tudo que há para fazer, por assunto, e qual delas a seta segue.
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
    // A lista foi refeita: o foco volta para a mesma linha.
    for (const botao of corpo.querySelectorAll<HTMLElement>('[data-missao]'))
      if (botao.dataset.missao === quem) botao.focus();
  };

  const recusar = (): void => {
    tratadores.aoRecusar();
    escolher(daVez);
    abas.find(({ aba }) => aba === daVez)?.botao.focus();
  };

  const escolher = (aba: AbaDoCaderno): void => {
    daVez = aba;
    if (mostrado) escreverAba(corpo, mostrado, aba, marcar, recusar);
    for (const item of abas) item.botao.setAttribute('aria-selected', String(item.aba === aba));
  };

  return {
    pick: escolher,
    mostrar(estado: EstadoDoJogo): void {
      mostrado = estado;
      escolher(daVez);
      tela.hidden = false;
      abas.find(({ aba }) => aba === daVez)?.botao.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
  };
}
