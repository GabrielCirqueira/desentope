// Cria tudo que se vê, na ordem certa, e atualiza cada parte a cada quadro.
import type { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { PLANTIO } from '#configuracao/parque/plantio';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { DESENHO_DA_REGIAO } from '#configuracao/regioes/aparencia-das-regioes';
import { acrescentarHorizonte } from '#desenho/ambiente/ceu/cidade-ao-longe';
import { acrescentarQuadras } from '#desenho/ambiente/ceu/quadras-em-volta';
import { acrescentarTodoLugar, hospedarRegioes } from '#desenho/cena/cena-das-regioes';
import type { criarCeuEAgua } from '#desenho/cena/ceu-e-agua';
import {
  assumirDesenhista,
  criarAtualizacaoDaSombra,
  seguirTamanhoDaJanela,
} from '#desenho/cena/desenhista';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  criarDesenhoDoDinheiro,
  criarFinal,
  criarLimpando,
  criarObjetosGrandes,
  criarRaros,
  criarReabertura,
} from '#desenho/cena/partes-da-cena';
import { criarDesenhoDoCarrinho } from '#desenho/feira/carrinho';
import { criarDesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarFerramentaDaMao } from '#desenho/ferramentas/comum/modelo-na-mao';
import { criarAnfitriaoDosAlvos } from '#desenho/lixo/alvos/alvos-da-regiao';
import { criarImpactos } from '#desenho/lixo/montes/impactos';
import { criarEfeitosDaPuxada } from '#desenho/lixo/pecas/efeitos-da-puxada';
import { acrescentarPraca } from '#desenho/reabertura/reabertura';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** Tudo que se vê na cena. A ordem de criação é a ordem em que o Three.js desenha: não troque. */
export function criarPartes(
  cena: Scene,
  camera: PerspectiveCamera,
  desenhista: WebGLRenderer,
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
  ceu: ReturnType<typeof criarCeuEAgua>,
) {
  const carrinho = criarDesenhoDoCarrinho(cena, modelos);
  const dinheiro = criarDesenhoDoDinheiro(cena, camera, modelos);
  const fora = new Set(cena.children);
  const lojasReabrindo = acrescentarPraca(cena, modelos);
  acrescentarHorizonte(cena);
  acrescentarQuadras(cena);
  const alvos = criarAnfitriaoDosAlvos(cena, modelos, ajuste);
  const reabertura = criarReabertura(cena);
  const todoLugar = acrescentarTodoLugar(cena, fora);
  const limpando = criarLimpando(cena, todoLugar, camera, modelos, desenhista, ajuste);
  const ferramenta = criarDesenhoDaFerramenta(modelos);
  assumirDesenhista(desenhista, ferramenta, camera);
  const atualizarSombra = criarAtualizacaoDaSombra(desenhista, ajuste.sombrasDoDetalhe);
  const impactos = criarImpactos(todoLugar, modelos);
  const efeitos = criarEfeitosDaPuxada(todoLugar, camera, modelos, ferramenta, MATERIAIS.length);
  const atualizarMao = criarFerramentaDaMao(ferramenta);
  const objetosGrandes = criarObjetosGrandes(todoLugar, camera, modelos, impactos, efeitos);
  const raros = criarRaros(cena, camera, modelos);
  const final = criarFinal(cena, todoLugar, modelos);
  const pararDeSeguir = seguirTamanhoDaJanela(desenhista, camera, ferramenta, ajuste);
  const regioes = hospedarRegioes(cena, modelos, fora);
  return {
    camera,
    ceu,
    modelos,
    carrinho,
    dinheiro,
    lojasReabrindo,
    alvos,
    reabertura,
    limpando,
    ferramenta,
    atualizarSombra,
    impactos,
    efeitos,
    atualizarMao,
    objetosGrandes,
    raros,
    final,
    regioes,
    pararDeSeguir,
  };
}

type Partes = ReturnType<typeof criarPartes>;

/** Um quadro de tudo. Falso quando o golpe segura a cena parada por um instante. */
export function atualizarPartes(
  partes: Partes,
  estado: EstadoDoJogo,
  quadroEmSegundos: number,
  trocaDaAgua?: number,
): boolean {
  const {
    camera,
    ceu,
    modelos,
    carrinho,
    dinheiro,
    lojasReabrindo,
    alvos,
    reabertura,
    limpando,
    ferramenta,
    atualizarSombra,
    impactos,
    efeitos,
    atualizarMao,
    objetosGrandes,
    raros,
    final,
    regioes,
  } = partes;
  regioes.mostrar(estado.regiao);
  regioes.atualizar(estado, quadroEmSegundos);
  carrinho.atualizar(estado, quadroEmSegundos);
  if (impactos.seguradas(quadroEmSegundos)) return false;
  const agua = impactos.aguaEmMetros(estado, quadroEmSegundos, trocaDaAgua);
  ceu.atualizar(estado, quadroEmSegundos, agua);
  const molhado =
    estado.regiao === 'park' || agua <= OLHAR.water.visivelAcimaEmMetros
      ? DESENHO_DA_REGIAO.aguaSecaEmMetros
      : agua;
  modelos.atualizarSuperficies(quadroEmSegundos, molhado, ceu.direcaoDoSol);
  atualizarMao(estado);
  ferramenta.atualizar(quadroEmSegundos);
  alvos.atualizar(estado, camera, agua, quadroEmSegundos);
  reabertura.atualizar(estado, quadroEmSegundos);
  lojasReabrindo.atualizar(estado, quadroEmSegundos);
  limpando.atualizar(estado, quadroEmSegundos);
  raros.atualizar(estado, quadroEmSegundos);
  final.atualizar(estado, quadroEmSegundos);
  efeitos.seguir(estado);
  efeitos.atualizar(quadroEmSegundos);
  objetosGrandes.atualizar(quadroEmSegundos);
  dinheiro.atualizar(estado, quadroEmSegundos);
  impactos.atualizar(estado, quadroEmSegundos);
  atualizarSombra(estado);
  return true;
}

/** Cada parte responde ao que aconteceu nas regras. */
export function reagirPartes(partes: Partes, evento: EventoDoJogo, estado: EstadoDoJogo): void {
  const {
    dinheiro,
    lojasReabrindo,
    alvos,
    reabertura,
    limpando,
    ferramenta,
    impactos,
    efeitos,
    objetosGrandes,
    raros,
    final,
  } = partes;
  raros.reagir(evento, efeitos.estouro);
  reabertura.reagir(evento, estado);
  limpando.reagir(evento, estado);
  lojasReabrindo.reagir(evento, estado);
  alvos.reagir(evento, estado);
  objetosGrandes.reagir(evento, estado);
  efeitos.reagir(evento, estado);
  impactos.reagir(evento, estado);
  dinheiro.reagir(evento, estado);
  final.reagir(evento);
  if (evento.type === 'ferramentaComprada') ferramenta.comprou(evento.ferramenta);
  // Cada batida da pá no plantio mexe a mão.
  if (evento.type === 'plantioBatida') ferramenta.empurrar(PLANTIO.batidasPorSegundo);
}
