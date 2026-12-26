// As opções em cinco abas (art/design/telas/Opcoes.html).
import {
  ABAS_DA_OPCAO,
  type ChaveDaOpcao,
  OPCOES,
  type Opcoes,
} from '#configuracao/partida/opcoes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface TratadoresDasOpcoes {
  aoMudar(chave: ChaveDaOpcao, valor: number | boolean | string): void;
  /** Volta ao padrão só o que está na aba. */
  aoZerar(chaves: readonly ChaveDaOpcao[]): void;
  aoFundo(): void;
}

type Atualizar = (opcoes: Readonly<Opcoes>) => void;
type IdDaAba = (typeof ABAS_DA_OPCAO)[number]['id'];

const UNIDADES: Partial<Record<ChaveDaOpcao, ChaveDoTexto>> = {
  fovDegrees: 'options.unit.degrees',
  sensitivity: 'options.unit.plain',
};

function criarBotao(pai: HTMLElement, className: string, rotulo: string): HTMLButtonElement {
  const botao = criarElemento(pai, className, 'button') as HTMLButtonElement;
  botao.type = 'button';
  botao.textContent = rotulo;
  return botao;
}

/** Escolhas e liga/desliga viram botões lado a lado. */
function criarBotoes(
  linha: HTMLElement,
  chave: ChaveDaOpcao,
  valores: readonly (readonly [string | boolean, ChaveDoTexto])[],
  tratadores: TratadoresDasOpcoes,
): Atualizar {
  const grupo = criarElemento(linha, 'opcoes-grupo');
  const botoes = valores.map(([valor, rotulo]) => {
    const botao = criarBotao(grupo, 'opcao', t(rotulo));
    botao.addEventListener('click', () => tratadores.aoMudar(chave, valor));
    return { valor, button: botao };
  });
  return (opcoes) => {
    for (const { valor, button: botao } of botoes) {
      botao.setAttribute('aria-pressed', String(opcoes[chave] === valor));
    }
  };
}

/** A barra de arrastar é um rodo: o controle fica por cima, invisível. */
function criarDeslizante(
  linha: HTMLElement,
  chave: ChaveDaOpcao,
  tratadores: TratadoresDasOpcoes,
): Atualizar {
  const opcao = OPCOES[chave];
  if (opcao.tipo !== 'number') throw new Error(`Opção sem barra: ${chave}`);
  const faixa = criarElemento(linha, 'opcoes-deslizante');
  const enchimento = criarElemento(criarElemento(faixa, 'barra'), '', 'i');
  const entrada = criarElemento(faixa, '', 'input') as HTMLInputElement;
  Object.assign(entrada, {
    type: 'range',
    min: opcao.minimo,
    max: opcao.maximo,
    step: opcao.passo,
  });
  entrada.setAttribute('aria-label', t(`options.${chave}` as ChaveDoTexto));
  const valor = criarElemento(linha, 'opcoes-valor', 'output');
  entrada.addEventListener('input', () => tratadores.aoMudar(chave, Number(entrada.value)));
  return (opcoes) => {
    const atual = Number(opcoes[chave]);
    entrada.value = String(atual);
    const parte = (atual - opcao.minimo) / (opcao.maximo - opcao.minimo);
    enchimento.style.width = `${parte * 100}%`;
    valor.textContent = t(UNIDADES[chave] ?? 'hud.percent', { porcentagem: atual, valor: atual });
  };
}

function criarLinha(
  pai: HTMLElement,
  chave: ChaveDaOpcao,
  tratadores: TratadoresDasOpcoes,
): Atualizar {
  const linha = criarElemento(pai, 'opcoes-linha');
  criarElemento(linha, 'opcoes-nome', 'span').textContent = t(`options.${chave}` as ChaveDoTexto);
  const opcao = OPCOES[chave];
  if (opcao.tipo === 'number') return criarDeslizante(linha, chave, tratadores);
  if (opcao.tipo === 'choice') {
    const valores = opcao.opcoes.map(
      (opcao) => [opcao, `options.${chave}.${opcao}` as ChaveDoTexto] as const,
    );
    return criarBotoes(linha, chave, valores, tratadores);
  }
  const [em, desligado] = opcao.rotulos;
  return criarBotoes(
    linha,
    chave,
    [
      [opcao.primeiro, em as ChaveDoTexto],
      [!opcao.primeiro, desligado as ChaveDoTexto],
    ],
    tratadores,
  );
}

function criarCabecalho(tela: HTMLElement, aoFundo: () => void): HTMLButtonElement {
  criarElemento(tela, 'titulo tela-titulo', 'h1').textContent = t('menu.options');
  const fundo = criarBotao(tela, 'placa fixa centro tela-voltar', t('screen.back'));
  fundo.addEventListener('click', aoFundo);
  return fundo;
}

export function criarOpcoes(pai: HTMLElement, tratadores: TratadoresDasOpcoes) {
  const tela = criarElemento(pai, 'tela tela-de-opcoes');
  tela.hidden = true;
  criarCabecalho(tela, tratadores.aoFundo);
  const abas = criarElemento(tela, 'opcoes-abas');
  const corpo = criarElemento(tela, 'quadro com-abas opcoes-corpo');
  const atualizacoes: Atualizar[] = [];
  let aberto: IdDaAba = ABAS_DA_OPCAO[0].id;

  const paginas = ABAS_DA_OPCAO.map(({ id, chaves }) => {
    const aba = criarBotao(abas, 'aba', t(`options.tab.${id}`));
    const pagina = criarElemento(corpo, 'opcoes-pagina');
    for (const chave of chaves) atualizacoes.push(criarLinha(pagina, chave, tratadores));
    aba.addEventListener('click', () => escolher(id));
    return { id, chaves, aba, pagina };
  });

  const escolher = (id: IdDaAba): void => {
    aberto = id;
    for (const item of paginas) {
      item.pagina.hidden = item.id !== id;
      item.aba.setAttribute('aria-selected', String(item.id === id));
    }
  };

  const zerar = criarBotao(tela, 'placa fixa centro opcoes-restaurar', t('options.reset'));
  zerar.addEventListener('click', () => {
    tratadores.aoZerar(paginas.find((item) => item.id === aberto)?.chaves ?? []);
  });

  return {
    pick: escolher,
    mostrar(): void {
      escolher(ABAS_DA_OPCAO[0].id);
      tela.hidden = false;
      paginas[0]?.aba.focus();
    },
    esconder(): void {
      tela.hidden = true;
    },
    atualizar(opcoes: Readonly<Opcoes>): void {
      for (const atualizacao of atualizacoes) atualizacao(opcoes);
    },
  };
}
