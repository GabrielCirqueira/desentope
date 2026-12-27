// O que o nome embaixo da mira diz: a ação possível agora.

import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { conviteDoCarrinho } from '#regras/feira/carrinho';
import { possuiFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import {
  espacoDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { pegarDicaDoAlvo, type TipoPuxado } from '#regras/lixo/alvos/alvo-na-mira';
import { esfregandoMancha, pegarManchaNaMira } from '#regras/lixo/alvos/mancha-na-mira';
import { aprendendoAArrancar } from '#regras/objetos-grandes/objetos-grandes';
import { brinquedoProximoDaqui } from '#regras/parque/brinquedo-perto';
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
  if (dica.etapa === 'dirty') return { chave: null, texto: t('target.repairDirty') };
  if (dica.etapa === 'need')
    return { chave: null, texto: t(`target.${tipo}Need`, { nome, preco }) };
  return { chave: 'key.interact', texto: t(`target.${tipo}Ready`, { nome, preco }) };
}

/** Conserto, porta de loja e pedido de morador. */
function acaoDaReabertura(estado: EstadoDoJogo): Acao | null {
  const dica = pegarDicaDaReabertura(estado);
  if (dica.tipo === 'accept') return { chave: 'key.interact', texto: t('target.accept') };
  if (dica.tipo === 'repair') return consertarAcao(estado, dica);
  if (dica.tipo === 'shop') {
    const nome = t(
      (dadosDe(estado).lojas[dica.indice]?.chaveDoNome ?? 'shop.bakery') as ChaveDoTexto,
    );
    const preco = dinheiro(dica.preco);
    if (dica.etapa === 'closed') return { chave: null, texto: t('target.shopClosed', { nome }) };
    if (dica.etapa === 'need') return { chave: null, texto: t('target.shopNeed', { nome, preco }) };
    return { chave: 'key.interact', texto: t('target.shopReady', { nome, preco }) };
  }
  if (dica.tipo === 'gate') return acaoDoPortao(dica, estado);
  return null;
}

/** O tampão e o ralo do final são só da praça: `undefined` quando o final não manda. */
function acaoDoFinal(estado: EstadoDoJogo): Acao | null | undefined {
  if (estado.regiao !== 'plaza') return undefined;
  if (estado.finale.etapa === 'plug') return { chave: 'key.click', texto: t('target.plug') };
  return estado.finale.etapa === 'draining' ? null : undefined;
}

/** Quantas folhas estão no rastelo, enquanto ele junta. */
function acaoDoRastelo(estado: EstadoDoJogo): Acao | null {
  const quantidade = quantidadeDeRastelos(estado);
  if (quantidade === 0) return null;
  const chave = espacoDoRastelo(estado) === 0 ? 'target.rakeFull' : 'target.rakeLoad';
  return { chave: null, texto: t(chave, { quantidade }), vivo: true };
}

/** Qual ferramenta tira o alvo: a tecla dela, se já é da pessoa, ou onde se compra. */
function acaoDaFerramenta(precisar: IdDaFerramentaDeGari, possuido: boolean): Acao {
  const lugar = LUGARES_DA_BARRA_DE_FERRAMENTAS.find(({ ferramenta }) => ferramenta === precisar);
  const icone = precisar === 'hands' ? BARRA_DE_FERRAMENTAS.iconeDasMaos : (lugar?.icone ?? null);
  if (!possuido) return { chave: null, texto: t('target.atShop'), icone, preso: true };
  const chaveDoLugar =
    precisar === 'hands' ? BARRA_DE_FERRAMENTAS.chaveDasMaos : (lugar?.chave ?? '');
  return { chave: null, chaveDoLugar, texto: t(`tool.${precisar}` as ChaveDoTexto), icone };
}

const verboDoAlvo = (estado: EstadoDoJogo, alvo: TipoPuxado): string =>
  alvo === 'big' && aprendendoAArrancar(estado)
    ? t('target.use.bigLesson')
    : t(`target.use.${alvo}`);

/** O que dizer do alvo mirado; `undefined` sem alvo. */
function acaoDoAlvo(estado: EstadoDoJogo): Acao | null | undefined {
  const dica = pegarDicaDoAlvo(estado);
  if (dica.tipo === 'use') {
    const uso = verboDoAlvo(estado, dica.alvo);
    const texto = dica.lavado ? `${uso} · ${t('target.washed')}` : uso;
    return { chave: 'key.click', texto };
  }
  if (dica.tipo === 'wash')
    return dica.done
      ? { chave: null, texto: t('target.washed') }
      : { chave: 'key.click', texto: t('target.wash') };
  if (dica.tipo === 'wrong') {
    return acaoDaFerramenta(dica.precisar, dica.possuido);
  }
  if (dica.tipo === 'far') return { chave: null, texto: t('target.far') };
  if (dica.tipo === 'areaLocked') {
    const texto = t(dica.faltando === 1 ? 'target.areaLockedOne' : 'target.areaLocked', {
      quantidade: dica.faltando,
    });
    return { chave: null, texto, preso: true };
  }
  if (dica.tipo === 'locked')
    return { chave: null, texto: t('target.locked'), parte: dica.parteLimpa };
  // A mochila cheia já diz CHEIA na plaquinha dela.
  if (dica.tipo === 'full') return null;
  return undefined;
}

/** Olhando uma mancha com a ferramenta errada: o nome dela e a tecla da que a tira. */
function acaoDaMancha(estado: EstadoDoJogo): Acao | null {
  const { segurado } = estado.ferramentas;
  if (segurado === 'hose' || segurado === 'scrubber' || !pegarManchaNaMira(estado)) return null;
  const precisar = possuiFerramenta(estado.ferramentas, 'hose') ? 'hose' : 'scrubber';
  const acao = acaoDaFerramenta(precisar, true);
  return { ...acao, texto: t('target.stain', { ferramenta: acao.texto }) };
}

export function escolherAcao(estado: EstadoDoJogo): Acao | null {
  const final = acaoDoFinal(estado);
  if (final !== undefined) return final;
  const rastelo = acaoDoRastelo(estado);
  if (rastelo) return rastelo;
  const alvo = acaoDoAlvo(estado);
  if (alvo !== undefined) return alvo;
  // Esfregando uma mancha, o conserto ao lado não reclama da sujeira que está saindo.
  if (esfregandoMancha(estado)) return null;
  const reabertura = acaoDaReabertura(estado);
  if (reabertura) return reabertura;
  const mancha = acaoDaMancha(estado);
  if (mancha) return mancha;
  const carrinho = conviteDoCarrinho(estado);
  if (carrinho) {
    const chave =
      carrinho === 'grab'
        ? 'target.cartGrab'
        : carrinho === 'drop'
          ? 'target.cartDrop'
          : 'target.cartRecall';
    return { chave: 'key.interact', texto: t(chave), vivo: carrinho === 'recall' };
  }
  const brinquedo = brinquedoProximoDaqui(estado);
  if (brinquedo)
    return { chave: 'key.interact', texto: t(`target.toy.${brinquedo}` as ChaveDoTexto) };
  const proximoDaqui = pegarInteracaoProximoDaqui(estado);
  if (proximoDaqui === 'shop') return { chave: 'key.interact', texto: t('target.shop') };
  if (proximoDaqui === 'shelf') return { chave: 'key.interact', texto: t('target.shelf') };
  return null;
}
