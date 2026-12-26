// Só em desenvolvimento: F8 lista as quatro partidas prontas, jogadas pelo robô
// (`scripts/robo/partidas-prontas.ts`). Elas moram numa gaveta à parte: a partida da pessoa não muda.

import { criarElemento } from '#interface/pecas/escrever-no-html';
import { criarPlataformaDoWeb } from '#plataforma/navegador';
import type { Plataforma } from '#plataforma/plataforma';
import { t } from '#textos/textos';
import '../../interface/estilos/desenvolvimento/partidas-prontas.css';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { pularPara } from '#regras/desenvolvimento/pular-para';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';

const PARTIDAS = {
  comeco: null,
  praca: () => import('./partidas/praca.json'),
  feira: () => import('./partidas/feira.json'),
  parque: () => import('./partidas/parque.json'),
} as const;
type JogoPronto = keyof typeof PARTIDAS;

const NOMES = Object.keys(PARTIDAS) as JogoPronto[];
const CHAVES_MANTIDAS = ['settings', 'quality.auto'] as const;

function irPara(nome: JogoPronto | null): void {
  window.location.search = nome ? `?partida=${nome}` : '';
}

function escutarPainel(): void {
  let painel: HTMLElement | null = null;
  window.addEventListener('keydown', ({ code: codigo }) => {
    if (codigo !== 'F8') return;
    if (painel) {
      painel.remove();
      painel = null;
      return;
    }
    document.exitPointerLock();
    painel = criarElemento(document.body, 'partidas-prontas');
    criarElemento(painel, '', 'h2').textContent = t('dev.title');
    criarElemento(painel, '', 'p').textContent = t('dev.text');
    for (const nome of [...NOMES, null]) {
      const botao = criarElemento(painel, 'aba', 'button');
      botao.textContent = t(nome ? `dev.${nome}` : 'dev.minha');
      botao.addEventListener('click', () => irPara(nome));
    }
  });
}

/** `?partida=feira` abre a partida pronta do começo dela; sem isso, null e vale a da pessoa. */
export async function abrirJogoPronto(): Promise<Plataforma | null> {
  escutarPainel();
  const desejado = new URLSearchParams(window.location.search).get('partida');
  const nome = NOMES.find((item) => item === desejado);
  if (!nome) return null;
  const proprio = criarPlataformaDoWeb();
  const desenhista = criarPlataformaDoWeb(`pronta.${nome}.`);
  for (const chave of CHAVES_MANTIDAS) {
    const valor = await proprio.ler(chave);
    if (valor !== null) await desenhista.escrever(chave, valor);
  }
  const salvar = await PARTIDAS[nome]?.();
  if (salvar) await desenhista.escrever('save', JSON.stringify(salvar.default));
  else await desenhista.tirar('save');
  return desenhista;
}

/** Uma partida do meio: os números das fotos. */
export function corridaDoMeio(dinheiro = 1284, saco = 31, limpoEmPorcentagem = 34): EstadoDoJogo {
  const estado = criarEstadoInicial(1);
  pularPara(estado, {
    limpoEmPorcentagem,
    dinheiro,
    niveis: { size: 5, strength: 3, speed: 4, backpack: 3 },
  });
  estado.backpack[0] = saco;
  estado.segundosJogados = 42 * 60;
  for (const marca of Object.keys(estado.done) as (keyof EstadoDoJogo['done'])[])
    estado.done[marca] = true;
  estado.done.wipe = false;
  return estado;
}

/** As 4 partidas prontas: `?tela=PartidaComeco`, `PartidaPraca`, `PartidaFeira`, `PartidaParque`. */
export function corridaPronta(regiao: 'market' | 'park'): EstadoDoJogo {
  const estado = corridaDoMeio(40_000, 31, 80);
  estado.niveis = { size: 6, strength: 12, speed: 6, backpack: 8 };
  estado.regioesAbertas = regiao === 'park' ? ['market', 'park'] : ['market'];
  if (regiao === 'park') estado.progressoDaRegiao.market = 5;
  entrarRegiao(estado, regiao);
  return estado;
}

/** Tudo consertado, aberto e plantado: o pior caso de desenho de cada região. */
export function corridaCheia(regiao: 'plaza' | 'market' | 'park'): EstadoDoJogo {
  const todos = (quantidade: number) => Array.from({ length: quantidade }, (_, indice) => indice);
  return montarEstado({
    regiao: regiao,
    // Um resto de sujeira: a última região limpa abre a tela do fim por cima do jogo.
    limpo: regiao === 'plaza' ? 100 : 99,
    dinheiro: 40_000,
    consertos: todos(dadosDaRegiao(regiao).consertos.length),
    lojas: todos(dadosDaRegiao(regiao).lojas.length),
    // A festa leva a pessoa para a praça: só a partida dela pode ter terminado.
    ajuste: (estado) => {
      estado.finale = { etapa: 'done', segundos: 0 };
      estado.terminado = regiao === 'plaza';
    },
  });
}
