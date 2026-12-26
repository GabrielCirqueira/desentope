// O desenho da região no mapa: a sujeira que falta, as lojas, os consertos, quem pede e onde se
// está. Passar o mouse (ou o foco) numa loja diz o que falta e a vantagem dela.

import { LODO } from '#configuracao/lodo/lodo';
import { QUADRO_DO_MAPA } from '#configuracao/painel/mapa';
import { criarElemento } from '#interface/pecas/escrever-no-html';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarRarosDaArea } from '#regras/raros/raros';
import { type EtapaDaLoja, etapaDaLoja } from '#regras/reabertura/lojas';
import { temVantagem } from '#regras/reabertura/vantagens-das-lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { type ChaveDoTexto, t } from '#textos/textos';

const GRAUS = 180 / Math.PI;
const VAO = { from: xDaCelula(0), to: xDaCelula(LODO.tamanhoDaGrade - 1) };
const PROFUNDIDADE = { from: zDaCelula(0), to: zDaCelula(LODO.tamanhoDaGrade - 1) };
const xDaParte = (x: number): number => (x - VAO.from) / (VAO.to - VAO.from);
const zDaParte = (z: number): number =>
  (z - PROFUNDIDADE.from) / (PROFUNDIDADE.to - PROFUNDIDADE.from);
const dinheiro = (valor: number): string => `$${valor.toLocaleString('pt-BR')}`;

function colocar(elemento: HTMLElement, x: number, z: number): void {
  elemento.style.left = `${Math.min(97, Math.max(3, xDaParte(x) * 100))}%`;
  elemento.style.top = `${Math.min(97, Math.max(3, zDaParte(z) * 100))}%`;
}

/** O chão: limpo, com lodo ou fora da região; por cima, os alvos que ainda estão lá. */
function pintarTerreno(canvas: HTMLCanvasElement, estado: EstadoDoJogo): void {
  const tinta = canvas.getContext('2d');
  if (!tinta) return;
  const tamanho = LODO.tamanhoDaGrade;
  const celula = QUADRO_DO_MAPA.pixels / tamanho;
  const { casas, zonas } = estado.lodo;
  for (let k = 0; k < casas.length; k++) {
    const fora = (zonas[k] ?? -1) < 0 || (zonas[k] ?? 0) >= estado.areas.length;
    tinta.fillStyle = fora
      ? QUADRO_DO_MAPA.fora
      : (casas[k] ?? 0) > 0
        ? QUADRO_DO_MAPA.sujo
        : QUADRO_DO_MAPA.limpo;
    tinta.fillRect(
      (k % tamanho) * celula,
      Math.floor(k / tamanho) * celula,
      celula + 0.5,
      celula + 0.5,
    );
  }
  tinta.fillStyle = QUADRO_DO_MAPA.alvo;
  const meio = QUADRO_DO_MAPA.alvoEmPixels / 2;
  for (const alvo of estado.alvos) {
    if (alvo.pecasRestantes === 0 || alvo.tipo === 'loose') continue;
    const x = xDaParte(alvo.x) * QUADRO_DO_MAPA.pixels;
    const y = zDaParte(alvo.z) * QUADRO_DO_MAPA.pixels;
    tinta.fillRect(x - meio, y - meio, QUADRO_DO_MAPA.alvoEmPixels, QUADRO_DO_MAPA.alvoEmPixels);
  }
}

function nomeDaArea(estado: EstadoDoJogo, indice: number): string {
  return t(`layer.${dadosDe(estado).areas[indice]?.id}` as ChaveDoTexto);
}

function textoDaLoja(estado: EstadoDoJogo, indice: number, etapa: EtapaDaLoja): string {
  if (etapa === 'open') return t('map.shopOpen');
  if (etapa === 'closed') return t('map.shopClosed', { area: nomeDaArea(estado, indice) });
  if (estado.reabertura.lojaPaga[indice]) return t('map.shopPaid');
  const preco = dadosDe(estado).lojas[indice]?.precoEmDinheiro ?? 0;
  return t('map.shopFreed', { preco: dinheiro(preco) });
}

const ESTILO_DA_LOJA = { closed: 'fechada', freed: 'liberada', open: 'aberta' } as const;

function marcarLojas(quadro: HTMLElement, estado: EstadoDoJogo, ponta: HTMLElement): void {
  for (const [indice, loja] of dadosDe(estado).lojas.entries()) {
    const etapa = etapaDaLoja(estado, indice);
    const marca = criarElemento(
      quadro,
      `mapa-loja ${ESTILO_DA_LOJA[etapa]}`,
      'button',
    ) as HTMLButtonElement;
    marca.type = 'button';
    const nome = t(loja.chaveDoNome as ChaveDoTexto);
    marca.textContent = nome;
    colocar(marca, loja.x, loja.z);
    const mostrar = (): void => {
      ponta.replaceChildren();
      criarElemento(ponta, 'mapa-dica-nome', 'b').textContent = nome;
      criarElemento(ponta, '', 'span').textContent = textoDaLoja(estado, indice, etapa);
      criarElemento(ponta, 'mapa-dica-vantagem', 'span').textContent = t(
        `perk.${loja.vantagem}` as ChaveDoTexto,
      );
    };
    marca.addEventListener('mouseenter', mostrar);
    marca.addEventListener('focus', mostrar);
  }
}

function marcarConsertos(quadro: HTMLElement, estado: EstadoDoJogo): void {
  for (const [indice, conserto] of dadosDe(estado).consertos.entries()) {
    const pronto = estado.reabertura.consertado[indice] === true;
    const marca = criarElemento(quadro, pronto ? 'mapa-conserto feito' : 'mapa-conserto', 'span');
    marca.textContent = pronto ? '✓' : '+';
    marca.title = t(pronto ? 'map.repairDone' : 'map.repairMissing');
    colocar(marca, conserto.x, conserto.z);
  }
}

/** Com a Livraria, cada área diz quantos raros ainda faltam nela. */
function marcarRaros(quadro: HTMLElement, estado: EstadoDoJogo): void {
  if (!temVantagem(estado, 'rareMap')) return;
  for (const [indice, centro] of dadosDe(estado).centrosDaArea.entries()) {
    const achado = estado.rarosAchados as readonly string[];
    const faltando = pegarRarosDaArea(indice).filter((id) => !achado.includes(id)).length;
    if (faltando === 0) continue;
    const marca = criarElemento(quadro, 'mapa-raros', 'span');
    marca.textContent = t('map.raresLeft', { quantidade: faltando });
    colocar(marca, centro[0], centro[1]);
  }
}

function marcarPessoas(quadro: HTMLElement, estado: EstadoDoJogo): void {
  const { pedido } = estado.reabertura;
  const pose =
    pedido.etapa !== 'none' && pedido.mandante ? poseDoMorador(estado, pedido.mandante) : null;
  if (pose && pedido.mandante) {
    const marca = criarElemento(quadro, 'mapa-pede', 'span');
    marca.textContent = `! ${t(`resident.${pedido.mandante}` as ChaveDoTexto)}`;
    colocar(marca, pose.x, pose.z);
  }
  const you = criarElemento(quadro, 'mapa-voce', 'span');
  you.title = t('map.here');
  colocar(you, estado.jogador.x, estado.jogador.z);
  you.style.rotate = `${-estado.jogador.giro * GRAUS}deg`;
}

function contadores(pai: HTMLElement, estado: EstadoDoJogo, porcentagem: number): void {
  const dados = dadosDe(estado);
  const pronto = dados.consertos.filter((_, indice) => estado.reabertura.consertado[indice]).length;
  const aberto = dados.lojas.filter((_, indice) => estado.reabertura.shopOpen[indice]).length;
  const linhas: [ChaveDoTexto, string][] = [
    ['map.cleanLabel', `${porcentagem}%`],
    ['progress.repairs', t('find.count', { done: pronto, total: dados.consertos.length })],
  ];
  if (dados.lojas.length > 0) {
    linhas.push(['progress.shops', t('find.count', { done: aberto, total: dados.lojas.length })]);
  }
  linhas.push(['map.requestsDone', String(estado.reabertura.pedidosProntos)]);
  for (const [rotulo, valor] of linhas) {
    const caixa = criarElemento(pai, 'mapa-conta');
    criarElemento(caixa, '', 'b').textContent = valor;
    criarElemento(caixa, '', 'span').textContent = t(rotulo);
  }
}

export function criarQuadroDoMapa(pai: HTMLElement) {
  const darAVolta = criarElemento(pai, 'mapa-quadro');
  const quadro = criarElemento(darAVolta, 'mapa-desenho');
  const linha = criarElemento(darAVolta, 'mapa-contas');
  return {
    mostrar(estado: EstadoDoJogo, porcentagem: number): void {
      quadro.replaceChildren();
      linha.replaceChildren();
      const canvas = criarElemento(quadro, '', 'canvas') as HTMLCanvasElement;
      canvas.width = QUADRO_DO_MAPA.pixels;
      canvas.height = QUADRO_DO_MAPA.pixels;
      pintarTerreno(canvas, estado);
      const ponta = criarElemento(quadro, 'mapa-dica');
      marcarLojas(quadro, estado, ponta);
      marcarConsertos(quadro, estado);
      marcarRaros(quadro, estado);
      marcarPessoas(quadro, estado);
      contadores(linha, estado, porcentagem);
    },
  };
}
