// O que se escreve sobre uma missão: nome, situação e preço. O cartão e o caderno usam os mesmos.
import { nomeDaArea } from '#interface/pecas/nome-da-area';
import type { EstadoDoResto } from '#regras/lixo/areas/onde-esta-o-resto';
import type { TipoDoResto } from '#regras/lixo/areas/ponto-do-resto';
import type { UltimoResto } from '#regras/lixo/areas/ultimos-da-regiao';
import type {
  Missao,
  PassoDoCapitulo,
  PrecoDaMissao,
  PrisaoDaMissao,
  SituacaoDaMissao,
} from '#regras/missoes/estado-das-missoes';
import { type ChaveDoTexto, t } from '#textos/textos';

export const textoDoPreco = ({ valor, emAdubo }: PrecoDaMissao): string =>
  emAdubo
    ? t('mission.compost', { valor })
    : valor === 0
      ? t('mission.free')
      : `$${valor.toLocaleString('pt-BR')}`;

function textoDaPrisao(prisao: PrisaoDaMissao | null): string {
  if (!prisao) return '';
  if (prisao.tipo === 'gate')
    return t('mission.lockedGate', { nome: t(`region.${prisao.regiao}`) });
  return prisao.faltando === 1
    ? t('mission.lockedArea')
    : t('mission.lockedAreas', { faltando: prisao.faltando });
}

export function nomeDaMissao(missao: Missao, versaoDoMapa: number): string {
  if (missao.tipo === 'chapter')
    return t('mission.chapter', {
      numero: missao.indice + 1,
      nome: nomeDaArea(versaoDoMapa, missao.regiao, missao.indice),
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

/** Na ordem em que se lê: do que é maior para o que é menor. */
const NOMES_DO_RESTO: readonly TipoDoResto[] = [
  'big',
  'pile',
  'dirt',
  'loose',
  'raro',
  'drain',
  'lama',
];

/** "Falta: 1 mancha e 6 peças" ou, de outra área, "Volte: falta 1 monte e o ralo". */
export function textoDoResto(faltam: EstadoDoResto['faltam'], longe = false): string {
  const partes = NOMES_DO_RESTO.filter((tipo) => faltam[tipo] > 0).map((tipo) =>
    t(`mission.left.${tipo}.${faltam[tipo] === 1 ? 'one' : 'many'}`, { quantidade: faltam[tipo] }),
  );
  const ultima = partes.pop() ?? '';
  const lista =
    partes.length > 0 ? t('mission.left.and', { lista: partes.join(', '), ultima }) : ultima;
  return t(longe ? 'mission.goBack' : 'mission.left', { lista });
}

/** "Última mancha: atrás do banco, a 12 m". Com duas ou três, a mais perto. */
export function textoDosUltimos(ultimos: readonly UltimoResto[], metros: number): string {
  const resto = ultimos[0];
  if (!resto) return '';
  const { tipo, referencia, atras } = resto;
  const lugar = referencia
    ? t(atras ? 'mission.last.behind' : 'mission.last.front', {
        objeto: t(`mission.landmark.${referencia}` as ChaveDoTexto),
      })
    : '';
  const nome =
    ultimos.length === 1
      ? t(`mission.last.${tipo}`)
      : t('mission.last.many', { quantidade: ultimos.length });
  return t('mission.last', { nome, lugar, metros: Math.round(metros) });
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
