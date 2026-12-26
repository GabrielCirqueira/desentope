// As opções de quem joga: valida as gravadas e avisa quando mudam.
import { type ChaveDaOpcao, OPCOES, type Opcoes } from '#configuracao/partida/opcoes';

function sanearValor(chave: ChaveDaOpcao, valor: unknown): number | boolean | string {
  const opcao = OPCOES[chave];
  if (opcao.tipo === 'choice') {
    return typeof valor === 'string' && opcao.opcoes.includes(valor) ? valor : opcao.default;
  }
  if (opcao.tipo === 'switch') return typeof valor === 'boolean' ? valor : opcao.default;
  const valido =
    typeof valor === 'number' &&
    Number.isFinite(valor) &&
    valor >= opcao.minimo &&
    valor <= opcao.maximo;
  return valido ? valor : opcao.default;
}

/** O nível "Alto" saiu do jogo: quem o tinha escolhido vai para o Ultra. */
const nivelDeHoje = (valor: unknown): unknown => (valor === 'high' ? 'ultra' : valor);

/** Dado de fora entra como `unknown`: valor inválido volta ao padrão. */
export function sanearOpcoes(bruto: unknown): Opcoes {
  const origem =
    typeof bruto === 'object' && bruto !== null ? { ...(bruto as Record<string, unknown>) } : {};
  origem.quality = nivelDeHoje(origem.quality);
  const chaves = Object.keys(OPCOES) as ChaveDaOpcao[];
  const entradas = chaves.map((chave) => [chave, sanearValor(chave, origem[chave])]);
  return Object.fromEntries(entradas) as Opcoes;
}

export interface GuardadorDeOpcoes {
  get(): Readonly<Opcoes>;
  set(chave: ChaveDaOpcao, valor: number | boolean | string): void;
  /** Volta ao padrão as opções pedidas, ou todas. */
  zerar(chaves?: readonly ChaveDaOpcao[]): void;
  /** Chama na hora e a cada mudança. */
  escutar(ouvinte: (opcoes: Readonly<Opcoes>) => void): void;
}

export function criarGuardadorDeOpcoes(bruto: unknown = null): GuardadorDeOpcoes {
  let atual = sanearOpcoes(bruto);
  const ouvintes: Array<(opcoes: Readonly<Opcoes>) => void> = [];
  const publicar = () => {
    for (const ouvinte of ouvintes) ouvinte(atual);
  };
  return {
    get: () => atual,
    set(chave, valor) {
      atual = sanearOpcoes({ ...atual, [chave]: valor });
      publicar();
    },
    zerar(chaves) {
      const padroes = sanearOpcoes(null);
      atual = chaves
        ? { ...atual, ...Object.fromEntries(chaves.map((chave) => [chave, padroes[chave]])) }
        : padroes;
      publicar();
    },
    escutar(ouvinte) {
      ouvintes.push(ouvinte);
      ouvinte(atual);
    },
  };
}
