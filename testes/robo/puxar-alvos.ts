// O robô tira montes, objetos grandes, ralos, soltos e raros.

import { TRANCO } from '#configuracao/ferramentas/gancho/tranco';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { espacoDoCarrinho } from '#regras/feira/carga-do-carrinho';
import { ferramentaNecessaria, possuiFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import {
  espacoDoRastelo,
  quantidadeDeRastelos,
} from '#regras/ferramentas/rastelo/carga-do-rastelo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import { totalDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarItensDoRaroVisivel } from '#regras/raros/raros';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm, ficarNoAlvo } from '../apoio/parar-diante';
import { passo } from '../apoio/passo-vigiado';
import { andar, ehCheio, equiparEscovao, equiparPara, segurar, vender } from './andar-e-vender';
import { gastar, type Sessao } from './corrida';

/** Passo do robô: a ferramenta apaga em linha, então não precisa de 60 por segundo. */
const PASSO_EM_SEGUNDOS = 0.1;

/** Um alvo que não se resolve neste tempo fica para depois. */
const SEGUNDOS_ATE_DESISTIR = 90;

/** Objeto grande duro demais para a força de agora: a pessoa volta mais tarde. */
function duroDemais(estado: EstadoDoJogo, alvo: Alvo): boolean {
  if (alvo.tipo !== 'big') return false;
  // Por mais duro que seja, ele sai em `trancosMaximos` trancos normais.
  const { strength: forca, puxadasPorSegundo } = pegarNumeros(estado.niveis);
  const total = totalDoGrande(dadosDe(estado), alvo);
  const tranco = Math.max(forca * puxadasPorSegundo, total / TRANCO.trancosMaximos);
  const trancos = SEGUNDOS_ATE_DESISTIR / TRANCO.esticadaEmSegundos;
  return total - alvo.dano > tranco * trancos;
}

/** O alvo sai com o que a pessoa tem (o solto sai passando o Escovão). */
const podeTirar = (sessao: Sessao, alvo: Alvo): boolean =>
  !sessao.ordemDaFerramenta ||
  // O concreto ainda preso espera como o que pede ferramenta.
  (areasParaLiberar(sessao.estado, alvo) === 0 &&
    (alvo.tipo === 'loose' ||
      // Sem a mangueira, a mancha sai com o Escovão, mais devagar.
      (sessao.reabre && alvo.tipo === 'dirt') ||
      (possuiFerramenta(
        sessao.estado.ferramentas,
        ferramentaNecessaria(alvo, sessao.estado.ferramentas),
      ) &&
        !duroDemais(sessao.estado, alvo))));

/** Rastelo cheio, ou com o que a mochila ainda aguenta: solta o botão um instante. */
function descarregarRastelo(sessao: Sessao): void {
  const { estado } = sessao;
  const carga = quantidadeDeRastelos(estado);
  const livre =
    pegarEspacoLivre(estado, pegarNumeros(estado.niveis).capacidade) + espacoDoCarrinho(estado);
  if (carga === 0 || (espacoDoRastelo(estado) > 0 && carga < livre)) return;
  passo(estado, [], PASSO_EM_SEGUNDOS);
  gastar(sessao, 'pile', PASSO_EM_SEGUNDOS);
}

/** Puxa (ou arranca, ou desentope) um alvo mirado até ele acabar. */
export function puxar(sessao: Sessao, alvo: Alvo): void {
  const { estado } = sessao;
  andar(sessao, alvo.x, alvo.z);
  equiparPara(sessao, alvo);
  for (let t = 0; t < SEGUNDOS_ATE_DESISTIR && alvo.pecasRestantes > 0; t += PASSO_EM_SEGUNDOS) {
    if (alvo.tipo === 'pile' && ehCheio(estado)) vender(sessao);
    // Monte desabado: o resto se cata passando a ferramenta.
    if (alvo.tipo === 'pile' && alvo.pecasRestantes <= alvo.pecas / 4) return;
    ficarNoAlvo(estado, alvo);
    descarregarRastelo(sessao);
    // Gancho gasto e solto: a pessoa larga o botão antes de jogar de novo.
    if (estado.hook.gasto && estado.hook.etapa === 'idle') passo(estado, [], PASSO_EM_SEGUNDOS);
    segurar(sessao, alvo.tipo);
  }
}

/** O que se puxa nesta área agora. */
export function oQueSePuxa(sessao: Sessao, area: number): Alvo | undefined {
  const { estado } = sessao;
  return estado.alvos.find((t) => {
    if (t.area !== area || t.pecasRestantes === 0 || !podeTirar(sessao, t)) return false;
    if (t.tipo === 'pile') return t.pecasRestantes > t.pecas / 4;
    if (t.tipo === 'drain') return raloRestanteParaLimpo(estado, area) === 0;
    return t.tipo === 'big';
  });
}

/** Sobrou solto, mancha ou monte caído: passa em cima de cada um. */
export function esfregaoParaCima(sessao: Sessao, area: number): void {
  const { estado } = sessao;
  for (const alvo of estado.alvos) {
    if (alvo.area !== area || alvo.pecasRestantes === 0 || alvo.tipo === 'drain') continue;
    // O monte caído se cata passando o Escovão; o resto pede a ferramenta.
    if (alvo.tipo !== 'pile' && !podeTirar(sessao, alvo)) continue;
    if (ehCheio(estado)) vender(sessao);
    andar(sessao, alvo.x, alvo.z);
    equiparEscovao(sessao);
    for (let t = 0; t < 8 && alvo.pecasRestantes > 0; t += PASSO_EM_SEGUNDOS) {
      colocarEm(estado, alvo.x, alvo.z, 1);
      segurar(sessao, 'clean');
    }
  }
}

export function recolherRaros(sessao: Sessao, area: number): void {
  const { estado } = sessao;
  for (const item of pegarItensDoRaroVisivel(estado)) {
    const esconderijo = item.alvo;
    if (esconderijo.area !== area) continue;
    andar(sessao, esconderijo.x, esconderijo.z);
    ficarNoAlvo(estado, esconderijo);
    segurar(sessao, 'pile');
  }
}

/** Nesta área sobra o que pede ferramenta ainda não comprada: volta depois. */
export function esperandoParaFerramenta(sessao: Sessao, area: number): boolean {
  return sessao.estado.alvos.some(
    (t) => t.area === area && t.pecasRestantes > 0 && !podeTirar(sessao, t),
  );
}
