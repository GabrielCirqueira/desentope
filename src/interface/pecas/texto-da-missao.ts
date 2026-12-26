// O que se escreve sobre uma missão: nome, situação e preço. O cartão e o caderno usam os mesmos.
import type {
  Missao,
  PassoDoCapitulo,
  PrecoDaMissao,
  PrisaoDaMissao,
  SituacaoDaMissao,
} from '#regras/missoes/estado-das-missoes';
import { type ChaveDoTexto, t } from '#textos/textos';

export const textoDoPreco = ({ valor, emAdubo }: PrecoDaMissao): string =>
  emAdubo ? t('mission.compost', { valor }) : `$${valor.toLocaleString('pt-BR')}`;

function textoDaPrisao(prisao: PrisaoDaMissao | null): string {
  if (!prisao) return '';
  if (prisao.tipo === 'gate')
    return t('mission.lockedGate', { nome: t(`region.${prisao.regiao}`) });
  return prisao.faltando === 1
    ? t('mission.lockedArea')
    : t('mission.lockedAreas', { faltando: prisao.faltando });
}

export function nomeDaMissao(missao: Missao): string {
  if (missao.tipo === 'chapter')
    return t('mission.chapter', {
      numero: missao.indice + 1,
      nome: t(missao.chaveDoNome as ChaveDoTexto),
    });
  if (missao.tipo === 'plug') return t('mission.plug');
  return t(`mission.${missao.chaveDoNome}` as ChaveDoTexto);
}

export function nomeDoPasso(passo: PassoDoCapitulo): string {
  if (passo.tipo === 'repair') return t(`mission.${passo.chaveDoNome}` as ChaveDoTexto);
  if (passo.tipo === 'drain') return t('mission.step.drain');
  const { falta } = passo;
  return falta > 0 ? t('mission.step.cleanLeft', { falta }) : t('mission.step.clean');
}

const SUJO = { shop: 'mission.dirtyShop', drain: 'mission.dirtyDrain' } as const;

/** Por que ainda não dá, ou quanto custa quando dá. Vazio: não há o que dizer. */
export function textoDaSituacao({
  tipo,
  situacao,
  preco,
  prisao,
}: {
  tipo: string;
  situacao: SituacaoDaMissao;
  preco: PrecoDaMissao | null;
  prisao: PrisaoDaMissao | null;
}): string {
  if (situacao === 'feita') return '';
  if (situacao === 'presa') return textoDaPrisao(prisao);
  if (situacao === 'sujo') return t(SUJO[tipo as keyof typeof SUJO] ?? 'mission.dirty');
  if (!preco) return '';
  if (situacao === 'semDinheiro') return t('mission.missing', { preco: textoDoPreco(preco) });
  return textoDoPreco(preco);
}
