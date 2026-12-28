// O que o nome embaixo da mira diz: a ação possível agora.

import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { type Acao, acaoDaReabertura } from '#interface/painel/mira/acao-da-reabertura';
import { verboDoAlvo } from '#interface/painel/mira/verbo-da-ferramenta';
import { formatarDinheiro } from '#interface/pecas/formatar';
import { conviteDoCarrinho } from '#regras/feira/carrinho';
import {
  faltaParaLiberar,
  pegarCustoDaFerramenta,
  possuiFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import {
  espacoDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { ehTampaoPerto, podePularFinal } from '#regras/final/final';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { pegarDicaDoAlvo } from '#regras/lixo/alvos/alvo-na-mira';
import { esfregandoMancha, pegarManchaNaMira } from '#regras/lixo/alvos/mancha-na-mira';
import { brinquedoProximoDaqui } from '#regras/parque/brinquedo-perto';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { type ChaveDoTexto, t } from '#textos/textos';

/** O tampão e o ralo do final são só da praça: `undefined` quando o final não manda. */
function acaoDoFinal(estado: EstadoDoJogo): Acao | null | undefined {
  if (estado.regiao !== 'plaza') return undefined;
  if (estado.finale.etapa === 'plug')
    return ehTampaoPerto(estado) ? { chave: 'key.hold', texto: t('target.plug') } : null;
  return podePularFinal(estado) ? null : undefined;
}

/** Quantas folhas estão no rastelo, enquanto ele junta. */
function acaoDoRastelo(estado: EstadoDoJogo): Acao | null {
  const quantidade = quantidadeDeRastelos(estado);
  if (quantidade === 0) return null;
  const chave = espacoDoRastelo(estado) === 0 ? 'target.rakeFull' : 'target.rakeLoad';
  return { chave: null, texto: t(chave, { quantidade }), vivo: true };
}

/** O que falta para ter a ferramenta: liberar ou comprar. */
function ondeArranjar(estado: EstadoDoJogo, precisar: IdDaFerramentaDeGari): string {
  const ferramenta = t(`tool.${precisar}` as ChaveDoTexto);
  const falta = faltaParaLiberar(estado, precisar);
  if (!falta) {
    const custo = pegarCustoDaFerramenta(estado, precisar);
    return custo === null
      ? t('target.atShop')
      : t('target.buyTool', { ferramenta, preco: formatarDinheiro(custo) });
  }
  if (falta.semRegiao) return t(`target.lockedRegion.${falta.regiao}`, { ferramenta });
  const chave = falta.faltam === 1 ? 'target.lockedToolOne' : 'target.lockedTool';
  return t(chave, { ferramenta, areas: falta.areas, faltam: falta.faltam });
}

/** Qual ferramenta tira o alvo: a tecla dela, se já é da pessoa, ou onde se compra. */
function acaoDaFerramenta(
  estado: EstadoDoJogo,
  precisar: IdDaFerramentaDeGari,
  possuido: boolean,
): Acao {
  const lugar = LUGARES_DA_BARRA_DE_FERRAMENTAS.find(({ ferramenta }) => ferramenta === precisar);
  const icone = precisar === 'hands' ? BARRA_DE_FERRAMENTAS.iconeDasMaos : (lugar?.icone ?? null);
  if (!possuido) return { chave: null, texto: ondeArranjar(estado, precisar), icone, preso: true };
  const chaveDoLugar =
    precisar === 'hands' ? BARRA_DE_FERRAMENTAS.chaveDasMaos : (lugar?.chave ?? '');
  return { chave: null, chaveDoLugar, texto: t(`tool.${precisar}` as ChaveDoTexto), icone };
}

/** Pegar, soltar ou chamar com o E. */
function acaoDoCarrinho(convite: 'grab' | 'drop' | 'recall'): Acao {
  const chave =
    convite === 'grab'
      ? 'target.cartGrab'
      : convite === 'drop'
        ? 'target.cartDrop'
        : 'target.cartRecall';
  return { chave: 'key.interact', texto: t(chave), vivo: convite === 'recall' };
}

/** O que dizer do alvo mirado; `undefined` sem alvo. */
function acaoDoAlvo(estado: EstadoDoJogo): Acao | null | undefined {
  const dica = pegarDicaDoAlvo(estado);
  if (dica.tipo === 'use') {
    const uso = verboDoAlvo(estado, dica.alvo);
    const texto = dica.lavado ? `${uso} · ${t('target.washed')}` : uso;
    return { chave: 'key.hold', texto };
  }
  if (dica.tipo === 'wash')
    return dica.done
      ? { chave: null, texto: t('target.washed') }
      : { chave: 'key.hold', texto: t('target.wash') };
  if (dica.tipo === 'wrong') {
    return acaoDaFerramenta(estado, dica.precisar, dica.possuido);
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
  const acao = acaoDaFerramenta(estado, precisar, true);
  return { ...acao, texto: t('target.stain', { ferramenta: acao.texto }) };
}

export function escolherAcao(estado: EstadoDoJogo): Acao | null {
  const final = acaoDoFinal(estado);
  if (final !== undefined) return final;
  const rastelo = acaoDoRastelo(estado);
  if (rastelo) return rastelo;
  const carrinho = conviteDoCarrinho(estado);
  // Vale mais que o alvo: com a mochila cheia, é o que destrava o trabalho.
  if (carrinho === 'call') return { chave: null, texto: t('target.cartCall'), vivo: true };
  const alvo = acaoDoAlvo(estado);
  if (alvo !== undefined) return alvo;
  // Esfregando uma mancha, o conserto ao lado não reclama da sujeira que está saindo.
  if (esfregandoMancha(estado)) return null;
  const reabertura = acaoDaReabertura(estado);
  if (reabertura) return reabertura;
  const mancha = acaoDaMancha(estado);
  if (mancha) return mancha;
  if (carrinho) return acaoDoCarrinho(carrinho);
  const brinquedo = brinquedoProximoDaqui(estado);
  if (brinquedo)
    return { chave: 'key.interact', texto: t(`target.toy.${brinquedo}` as ChaveDoTexto) };
  const proximoDaqui = pegarInteracaoProximoDaqui(estado);
  if (proximoDaqui === 'shop') return { chave: 'key.interact', texto: t('target.shop') };
  if (proximoDaqui === 'shelf') return { chave: 'key.interact', texto: t('target.shelf') };
  return null;
}
