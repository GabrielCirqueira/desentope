// O que a mira diz diante de conserto, porta de loja, morador e portão.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { fichaDaLoja } from '#interface/pecas/ficha-da-loja';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  type DicaDaReabertura,
  pegarDicaDaReabertura,
} from '#regras/reabertura/o-que-mostrar-na-mira';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

export interface Acao {
  /** A tecla desenhada; sem ela, é um aviso. */
  chave: ChaveDoTexto | null;
  texto: string;
  /** A tecla escrita direto (a do espaço da ferramenta). */
  chaveDoLugar?: string;
  /** O desenho da ferramenta de que se fala. */
  icone?: string | null;
  /** Com cadeado: ainda não dá. */
  preso?: boolean;
  /** Muda a todo instante: aparece na hora, sem esperar a mira firmar. */
  vivo?: boolean;
  /** Quanto já foi feito do que falta, de 0 a 1: vira uma barra que enche. */
  parte?: number;
}

const dinheiro = (valor: number): string => `$${valor.toLocaleString('pt-BR')}`;

function acaoDoPortao(
  dica: {
    to: IdDaRegiao;
    etapa: 'locked' | 'need' | 'ready' | 'enter';
    preco: number;
    faltando: number;
  },
  estado: EstadoDoJogo,
): Acao {
  const nome = t(`region.${dica.to}`);
  if (dica.etapa === 'locked')
    return { chave: null, texto: t('target.gateLocked', { nome, quantidade: dica.faltando }) };
  if (dica.etapa === 'need') {
    return {
      chave: null,
      texto: t('target.gateNeed', { preco: dinheiro(Math.max(0, dica.preco - estado.dinheiro)) }),
    };
  }
  if (dica.etapa === 'ready' && dica.preco === 0)
    return { chave: 'key.interact', texto: t('target.gateFree') };
  if (dica.etapa === 'ready')
    return { chave: 'key.interact', texto: t('target.gateReady', { preco: dinheiro(dica.preco) }) };
  return { chave: 'key.interact', texto: t('target.gateEnter', { nome }) };
}

function consertarAcao(
  estado: EstadoDoJogo,
  dica: Extract<DicaDaReabertura, { tipo: 'repair' }>,
): Acao {
  const regras = dadosDe(estado).consertos[dica.indice];
  const nome = t((regras?.chaveDoNome ?? 'repair.bench') as ChaveDoTexto);
  const adubo = regras?.plant === true && estado.regiao === 'park';
  const preco = adubo ? t('target.compostUnits', { quantidade: dica.preco }) : dinheiro(dica.preco);
  const tipo = regras?.plant ? 'plant' : regras?.montar ? 'assemble' : 'repair';
  if (dica.etapa === 'dirty' && tipo === 'assemble') {
    const comMaiuscula = nome.charAt(0).toUpperCase() + nome.slice(1);
    return { chave: null, texto: t('target.assembleDirty', { nome: comMaiuscula, preco }) };
  }
  if (dica.etapa === 'dirty') return { chave: null, texto: t('target.repairDirty') };
  if (dica.etapa === 'need')
    return { chave: null, texto: t(`target.${tipo}Need`, { nome, preco }) };
  return { chave: 'key.interact', texto: t(`target.${tipo}Ready`, { nome, preco }) };
}

/** Conserto, porta de loja e pedido de morador. */
export function acaoDaReabertura(estado: EstadoDoJogo): Acao | null {
  const dica = pegarDicaDaReabertura(estado);
  if (dica.tipo === 'accept') return { chave: 'key.interact', texto: t('target.accept') };
  if (dica.tipo === 'repair') return consertarAcao(estado, dica);
  if (dica.tipo === 'shop') {
    const loja = dadosDe(estado).lojas[dica.indice];
    if (!loja) return null;
    const nome = t(loja.chaveDoNome as ChaveDoTexto);
    // Já paga, faltam só as tábuas: a ficha ajudou a decidir e sai.
    const pago = estado.reabertura.lojaPaga[dica.indice] === true;
    const ficha = pago ? '' : `\n${fichaDaLoja(loja)}`;
    const preco = dinheiro(dica.preco);
    if (dica.etapa === 'closed') return { chave: null, texto: t('target.shopClosed', { nome }) };
    if (dica.etapa === 'need')
      return { chave: null, texto: t('target.shopNeed', { nome, preco }) + ficha };
    return { chave: 'key.interact', texto: t('target.shopReady', { nome, preco }) + ficha };
  }
  if (dica.tipo === 'gate') return acaoDoPortao(dica, estado);
  return null;
}
