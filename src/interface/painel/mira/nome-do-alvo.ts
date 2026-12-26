// O texto embaixo da mira: o que é e o que falta para usar.
import {
  BARRA_DE_FERRAMENTAS,
  LUGARES_DA_BARRA_DE_FERRAMENTAS,
} from '#configuracao/ferramentas/comum/barra';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { PAINEL } from '#configuracao/painel/painel';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarChave } from '#interface/pecas/tecla';
import { conviteDoCarrinho } from '#regras/feira/carrinho';
import { espacoDoRastelo, quantidadeDeRastelos } from '#regras/ferramentas/rastelo/rastelo';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { pegarDicaDoAlvo } from '#regras/lixo/alvos/alvo-na-mira';
import { brinquedoProximoDaqui } from '#regras/parque/brinquedo-perto';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  type DicaDaReabertura,
  pegarDicaDaReabertura,
} from '#regras/reabertura/o-que-mostrar-na-mira';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

interface Acao {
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

/** O que dizer do alvo mirado; `undefined` sem alvo. */
function acaoDoAlvo(estado: EstadoDoJogo): Acao | null | undefined {
  const dica = pegarDicaDoAlvo(estado);
  if (dica.tipo === 'use') {
    const uso = t(`target.use.${dica.alvo}`);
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
    return { chave: null, texto: t('target.locked', { quantidade: dica.esquerda }) };
  // A mochila cheia já diz CHEIA na plaquinha dela.
  if (dica.tipo === 'full') return null;
  return undefined;
}

function escolherAcao(estado: EstadoDoJogo): Acao | null {
  const final = acaoDoFinal(estado);
  if (final !== undefined) return final;
  const rastelo = acaoDoRastelo(estado);
  if (rastelo) return rastelo;
  const alvo = acaoDoAlvo(estado);
  if (alvo !== undefined) return alvo;
  const reabertura = acaoDaReabertura(estado);
  if (reabertura) return reabertura;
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

/** Embaixo da mira: a tecla e o que ela faz. */
export function criarRotuloDoAlvo(pai: HTMLElement) {
  const caixa = criarElemento(pai, 'acao');
  const tecla = criarElemento(caixa, 'acao-tecla', 'span');
  const trava = criarElemento(caixa, 'acao-cadeado', 'img') as HTMLImageElement;
  trava.src = 'icons/ui-lock.svg';
  trava.alt = '';
  const icone = criarElemento(caixa, 'acao-icone', 'img') as HTMLImageElement;
  icone.alt = '';
  const rotulo = criarElemento(caixa, '', 'span');
  caixa.hidden = true;
  /** Escreve a faixa inteira: a tecla, o cadeado, o desenho e o texto. */
  function desenhar(acao: Acao): void {
    tecla.hidden = !acao.chave && !acao.chaveDoLugar;
    tecla.replaceChildren();
    if (acao.chave) criarChave(tecla, acao.chave);
    if (acao.chaveDoLugar) criarElemento(tecla, 'tecla', 'span').textContent = acao.chaveDoLugar;
    trava.hidden = !acao.preso;
    icone.hidden = !acao.icone;
    if (acao.icone) icone.src = `${BARRA_DE_FERRAMENTAS.pastaDoIcone}/${acao.icone}.webp`;
    rotulo.textContent = acao.texto;
    caixa.classList.toggle('aviso', !acao.chave && !acao.chaveDoLugar);
  }

  let mostrado = '';
  let desde = 0;
  return {
    atualizar(estado: EstadoDoJogo): void {
      const acao = escolherAcao(estado);
      const proximo = acao ? `${acao.chave}|${acao.icone}|${acao.texto}` : '';
      const agora = performance.now() / 1000;
      if (proximo !== mostrado) {
        mostrado = proximo;
        desde = agora;
        caixa.hidden = true;
        if (!acao) return;
        desenhar(acao);
      }
      // Só entra depois de um instante no mesmo alvo, para não piscar ao passar por cima.
      if (acao) caixa.hidden = !acao.vivo && agora - desde < PAINEL.atrasoDaAcaoEmSegundos;
    },
  };
}
