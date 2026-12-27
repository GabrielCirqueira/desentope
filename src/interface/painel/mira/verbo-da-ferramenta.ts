// O verbo embaixo da mira: o que a ferramenta da mão faz com o alvo.
import type { TipoPuxado } from '#regras/lixo/alvos/alvo-na-mira';
import { aprendendoAArrancar } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { t } from '#textos/textos';

/** Cada ferramenta tira o monte de um jeito: a marreta bate, a pá enche. */
function verboDaFerramenta({ ferramentas: { segurado } }: EstadoDoJogo) {
  switch (segurado) {
    case 'hands':
    case 'rake':
    case 'grabber':
    case 'shovel':
    case 'axe':
    case 'sledgehammer':
      return `target.use.pile.${segurado}` as const;
    default:
      return 'target.use.pile' as const;
  }
}

export const verboDoAlvo = (estado: EstadoDoJogo, alvo: TipoPuxado): string =>
  alvo === 'big' && aprendendoAArrancar(estado)
    ? t('target.use.bigLesson')
    : t(alvo === 'pile' ? verboDaFerramenta(estado) : `target.use.${alvo}`);
