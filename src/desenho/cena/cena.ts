// A cena do jogo: cria cada parte do desenho e a atualiza a cada quadro.
import { Color, type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { ILUMINACAO } from '#configuracao/ambiente/luz-fixa';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { CAMERA } from '#configuracao/jogador/camera';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { PLANTIO } from '#configuracao/parque/plantio';
import { CALOR_DO_PARQUE } from '#configuracao/parque/vida-do-parque';
import { DESENHO } from '#configuracao/qualidade/distancia-de-desenho';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { BASE_DA_PRACA, pegarAreaBaixa } from '#configuracao/regioes/mapa';
import { DESENHO_DA_REGIAO, IDS_DA_REGIAO, type IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarDesenhoDaAgua } from '#desenho/agua/agua';
import { acrescentarCeu } from '#desenho/ambiente/ceu/ceu';
import { acrescentarHorizonte } from '#desenho/ambiente/ceu/cidade-ao-longe';
import { criarDesenhoDoClima } from '#desenho/ambiente/clima';
import { acrescentarLuzes } from '#desenho/ambiente/luzes';
import { caberDesenhista } from '#desenho/cena/desenhista';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  criarDesenhoDoDinheiro,
  criarFinal,
  criarLimpando,
  criarObjetosGrandes,
  criarRaros,
  criarReabertura,
} from '#desenho/cena/partes-da-cena';
import { aquecer } from '#desenho/cena/primeiro-desenho';
import { pegarRedemoinho } from '#desenho/efeitos/redemoinho';
import { criarDesenhoDoCarrinho } from '#desenho/feira/carrinho';
import {
  criarDesenhoDaFerramenta,
  type DesenhoDaFerramenta,
} from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarFerramentaDaMao } from '#desenho/ferramentas/comum/modelo-na-mao';
import { type Comparacao, fotografarComparacao } from '#desenho/final/antes-e-depois';
import { criarAnfitriaoDosAlvos } from '#desenho/lixo/alvos/alvos-da-regiao';
import { criarImpactos } from '#desenho/lixo/montes/impactos';
import { criarEfeitosDaPuxada } from '#desenho/lixo/pecas/efeitos-da-puxada';
import { parteDaPlantaDoParque } from '#desenho/parque/vida-do-parque';
import { definirBrilho } from '#desenho/qualidade/reduzir-brilhos';
import { acrescentarPraca } from '#desenho/reabertura/reabertura';
import type { AnfitriaoDaRegiao } from '#desenho/regioes/regiao-atual';
import { criarAnfitriaoDaRegiao } from '#desenho/regioes/regiao-atual';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import {
  pegarLimpoEmPorcentagem,
  pegarPecasDaPartida,
  pegarPecasDoTotal,
} from '#regras/partida/progresso';
import { areaBaixaDaRegiao } from '#regras/regioes/dados-da-regiao';

export interface DesenhoDaCena {
  readonly cena: Scene;
  readonly camera: PerspectiveCamera;
  desenhar(): void;
  /** Lê o estado e acerta o que se move. `waterOverride` é o atalho de desenvolvimento. */
  atualizar(estado: EstadoDoJogo, quadroEmSegundos: number, trocaDaAgua?: number): void;
  /** Resposta visual a um evento das regras. */
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
  /** Depois de posicionar a câmera no quadro. */
  tremer(quadroEmSegundos: number): void;
  definirEscalaDoTremor(escala: number): void;
  /** 1 é o normal; menos, com "reduzir brilhos". */
  definirEscalaDoBrilho(escala: number): void;
  definirFerramentaVisivel(visivel: boolean): void;
  /** A mão se desloca do lugar de sempre, em metros, no espaço dos olhos. */
  definirGingadoDaMao(x: number, y: number, z: number): void;
  /** O botão de puxar está segurado. */
  definirPuxando(segurado: boolean): void;
  /** A sombra só é refeita quando algo grande muda. */
  invalidarSombras(): void;
  /** O texto do placar na fachada: quem chama traduz. */
  definirPlacar(texto: string): void;
  /** As duas imagens do antes e depois. */
  comparar(estado: EstadoDoJogo): Comparacao;
  /** O antes e depois das três regiões, para a tela final. */
  compararCidade(estado: EstadoDoJogo): Promise<ComparacaoDaRegiao[]>;
  /** Carrega o que a região pede, antes de a pessoa entrar nela. */
  prepararRegiao(regiao: IdDaRegiao): Promise<void>;
}

export interface ComparacaoDaRegiao {
  regiao: IdDaRegiao;
  images: Comparacao;
}

/** As fotos do antes e depois: da região em que se está, ou das três. */
function criarFotos(
  desenhista: WebGLRenderer,
  cena: Scene,
  ceu: ReturnType<typeof criarCeuEAgua>,
  regioes: AnfitriaoDaRegiao,
) {
  const comparar = (estado: EstadoDoJogo): Comparacao => {
    const definirAgua = (metros: number): void => ceu.atualizar(estado, 0, metros);
    return fotografarComparacao(desenhista, cena, definirAgua, ceu.refletir, estado.regiao);
  };
  return {
    comparar,
    async compararCidade(estado: EstadoDoJogo): Promise<ComparacaoDaRegiao[]> {
      // Carrega tudo antes: depois as fotos saem de uma vez, sem um quadro no meio.
      await Promise.all(IDS_DA_REGIAO.map((id) => regioes.preparar(id)));
      const fotos = IDS_DA_REGIAO.map((regiao) => {
        regioes.mostrar(regiao);
        const ali = { ...estado, ...estado.lugaresDaRegiao[regiao], regiao };
        regioes.atualizar(ali, 0);
        return { regiao, images: comparar(ali) };
      });
      regioes.mostrar(estado.regiao);
      return fotos;
    },
  };
}

/** Céu, luzes e água, que mudam juntos conforme a partida anda. */
function criarCeuEAgua(
  cena: Scene,
  desenhista: WebGLRenderer,
  ajuste: AjusteDaQualidade,
  atualizarSombras: () => void,
) {
  const ceu = acrescentarCeu(cena, desenhista);
  const { ambiente, sol } = acrescentarLuzes(cena, ajuste.tamanhoDoMapaDaSombra);
  const baseDoSol = sol.color.clone();
  const solQuente = new Color(CALOR_DO_PARQUE.corDoSol);
  let calor = 0;
  /** No parque, cada planta feita esquenta a luz do sol; fora dele a luz volta ao normal. */
  const aquecerParque = (estado: EstadoDoJogo, segundos: number): void => {
    const meta =
      estado.regiao === 'park' ? parteDaPlantaDoParque(estado) * CALOR_DO_PARQUE.parteMaxima : 0;
    const passo = CALOR_DO_PARQUE.acompanhamentoPorSegundo * segundos;
    calor += Math.max(-passo, Math.min(passo, meta - calor));
    sol.color.copy(baseDoSol).lerp(solQuente, calor);
  };
  const agua = criarDesenhoDaAgua(pegarAreaBaixa(BASE_DA_PRACA), ceu, desenhista, ajuste.reflexo);
  cena.add(agua.malha);
  const clima = criarDesenhoDoClima({
    cena,
    ceu,
    ambiente,
    sol,
    water: agua.cor,
    atualizarSombras,
  });
  let regiaoDaAgua: IdDaRegiao = 'plaza';
  return {
    malhaDaAgua: agua.malha,
    direcaoDoSol: ceu.direcaoDoSol,
    refletir: agua.refletir,
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number, aguaEmMetros: number): void {
      if (estado.regiao !== regiaoDaAgua) {
        regiaoDaAgua = estado.regiao;
        agua.definirArea(areaBaixaDaRegiao(regiaoDaAgua));
      }
      ceu.passo(dtEmSegundos);
      aquecerParque(estado, dtEmSegundos);
      agua.atualizar(aguaEmMetros, dtEmSegundos, ceu.direcaoDoSol);
      agua.definirRedemoinho(pegarRedemoinho(estado.finale));
      const total = pegarPecasDoTotal();
      const progresso =
        estado.regiao === 'plaza'
          ? 1 - pegarPecasDaPartida(estado) / total
          : pegarLimpoEmPorcentagem(estado) / 100;
      clima.atualizar(progresso, dtEmSegundos);
    },
  };
}

function seguirTamanhoDaJanela(
  desenhista: WebGLRenderer,
  camera: PerspectiveCamera,
  ferramenta: DesenhoDaFerramenta,
  ajuste: AjusteDaQualidade,
): void {
  const pai = desenhista.domElement.parentElement;
  if (!pai) return;
  // Observa o elemento, não a janela: o evento da janela pode chegar antes de o tamanho novo valer.
  new ResizeObserver(() => {
    camera.aspect = pai.clientWidth / pai.clientHeight;
    camera.updateProjectionMatrix();
    ferramenta.definirProporcao(camera.aspect);
    caberDesenhista(desenhista, pai, ajuste);
  }).observe(pai);
}

function assumirDesenhista(
  desenhista: WebGLRenderer,
  ferramenta: DesenhoDaFerramenta,
  camera: PerspectiveCamera,
): void {
  ferramenta.definirProporcao(camera.aspect);
  // A sombra só é refeita quando algo grande muda.
  desenhista.shadowMap.autoUpdate = false;
  desenhista.shadowMap.needsUpdate = true;
  // O mundo e a ferramenta são dois desenhos: limpar e contar fica por nossa conta.
  desenhista.autoClear = false;
  desenhista.info.autoReset = false;
}

/** A câmera do jogo vê também a camada do que fica fora do reflexo. */
function criarCamera({ clientWidth, clientHeight }: HTMLCanvasElement): PerspectiveCamera {
  const proporcao = clientWidth / clientHeight;
  const { fovDegrees: campoDeVisaoEmGraus, pertoEmMetros, longeEmMetros } = CAMERA;
  const camera = new PerspectiveCamera(
    campoDeVisaoEmGraus,
    proporcao,
    pertoEmMetros,
    longeEmMetros,
  );
  camera.layers.enable(DESENHO.semReflexoArea);
  return camera;
}

/**
 * A sombra é parada: só se redesenha quando a água ou a área mudam.
 * No nível Leve só prédio e árvore fazem sombra: nada se mexe, e ela não se refaz limpando.
 */
function criarAtualizacaoDaSombra(desenhista: WebGLRenderer, segue: boolean) {
  let areaDaSombra = -1;
  let aguaDaSombra = 0;
  return (estado: EstadoDoJogo): void => {
    const afundou =
      Math.abs(aguaDaSombra - estado.aguaEmMetros) > ILUMINACAO.atualizacaoDaSombraEmMetros;
    if (!segue || (!afundou && areaDaSombra === estado.indiceDaArea)) return;
    aguaDaSombra = estado.aguaEmMetros;
    areaDaSombra = estado.indiceDaArea;
    desenhista.shadowMap.needsUpdate = true;
  };
}

/** Tudo que a praça pôs na cena some quando a pessoa está em outra região; a água serve à feira também. */
function hospedarRegioes(
  cena: Scene,
  modelos: AcervoDeModelos,
  fora: ReadonlySet<Object3D>,
  _agua: Object3D,
) {
  const praca = cena.children.filter((objeto) => !fora.has(objeto));
  return criarAnfitriaoDaRegiao(cena, modelos, praca);
}

/** O que acompanha quem limpa não é da praça: continua visível na feira e no parque. */
function acrescentarTodoLugar(cena: Scene, fora: Set<Object3D>): Scene {
  const todoLugar = new Scene();
  cena.add(todoLugar);
  fora.add(todoLugar);
  return todoLugar;
}

/** Os ajustes que as opções e as telas fazem na cena; nada aqui lê o estado. */
function criarControles(
  cena: Scene,
  desenhista: WebGLRenderer,
  partes: {
    efeitos: ReturnType<typeof criarEfeitosDaPuxada>;
    impactos: ReturnType<typeof criarImpactos>;
    ferramenta: DesenhoDaFerramenta;
    limpando: ReturnType<typeof criarLimpando>;
  },
) {
  const { efeitos, impactos, ferramenta, limpando } = partes;
  return {
    definirEscalaDoBrilho(escala: number) {
      definirBrilho(cena, escala);
    },
    definirEscalaDoTremor(escala: number) {
      efeitos.definirEscalaDoTremor(escala);
      impactos.definirEscalaDoTremor(escala);
    },
    definirFerramentaVisivel(visivel: boolean) {
      ferramenta.definirVisivel(visivel);
      limpando.definirFerramentaVisivel(visivel);
    },
    definirGingadoDaMao: ferramenta.definirGingado,
    definirPuxando: ferramenta.definirPuxando,
    definirPlacar: limpando.definirPlacar,
    invalidarSombras() {
      desenhista.shadowMap.needsUpdate = true;
    },
  };
}

export function criarDesenhoDaCena(
  desenhista: WebGLRenderer,
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
): DesenhoDaCena {
  const cena = new Scene();
  const camera = criarCamera(desenhista.domElement);
  const ceu = criarCeuEAgua(cena, desenhista, ajuste, () => {
    desenhista.shadowMap.needsUpdate = true;
  });
  const carrinho = criarDesenhoDoCarrinho(cena, modelos);
  const dinheiro = criarDesenhoDoDinheiro(cena, camera, modelos);
  const fora = new Set(cena.children);
  const lojasReabrindo = acrescentarPraca(cena, modelos);
  acrescentarHorizonte(cena);
  const alvos = criarAnfitriaoDosAlvos(cena, modelos, ajuste);
  const reabertura = criarReabertura(cena);
  const todoLugar = acrescentarTodoLugar(cena, fora);
  const limpando = criarLimpando(cena, todoLugar, camera, modelos);
  const ferramenta = criarDesenhoDaFerramenta(modelos);
  assumirDesenhista(desenhista, ferramenta, camera);
  let visaoGeral = false; // câmera no alto: sem a ferramenta na mão
  const atualizarSombra = criarAtualizacaoDaSombra(desenhista, ajuste.sombrasDoDetalhe);
  const impactos = criarImpactos(todoLugar, modelos);
  const efeitos = criarEfeitosDaPuxada(todoLugar, camera, modelos, ferramenta, MATERIAIS.length);
  const atualizarMao = criarFerramentaDaMao(ferramenta);
  const objetosGrandes = criarObjetosGrandes(todoLugar, modelos, impactos, efeitos);
  const raros = criarRaros(cena, camera, modelos);
  const final = criarFinal(cena, todoLugar, modelos);
  seguirTamanhoDaJanela(desenhista, camera, ferramenta, ajuste);
  const regioes = hospedarRegioes(cena, modelos, fora, ceu.malhaDaAgua);
  aquecer(desenhista, cena, camera);
  desenhista.shadowMap.needsUpdate = true;
  return {
    cena,
    camera,
    ...criarFotos(desenhista, cena, ceu, regioes),
    desenhar() {
      desenhista.info.reset();
      if (!visaoGeral) ceu.refletir(cena, camera);
      desenhista.clear();
      desenhista.render(cena, camera);
      if (!visaoGeral) ferramenta.desenhar(desenhista);
    },
    prepararRegiao: regioes.preparar,
    atualizar(estado, quadroEmSegundos, trocaDaAgua) {
      regioes.mostrar(estado.regiao);
      regioes.atualizar(estado, quadroEmSegundos);
      carrinho.atualizar(estado, quadroEmSegundos);
      if (impactos.seguradas(quadroEmSegundos)) return;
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
      visaoGeral = estado.finale.etapa === 'draining';
      efeitos.seguir(estado);
      efeitos.atualizar(quadroEmSegundos);
      objetosGrandes.atualizar(quadroEmSegundos);
      dinheiro.atualizar(estado, quadroEmSegundos);
      impactos.atualizar(estado, agua, quadroEmSegundos);
      atualizarSombra(estado);
    },
    reagir(evento, estado) {
      raros.reagir(evento, efeitos.estouro);
      reabertura.reagir(evento, estado);
      lojasReabrindo.reagir(evento, estado);
      alvos.reagir(evento, estado);
      objetosGrandes.reagir(evento, estado);
      efeitos.reagir(evento, estado);
      impactos.reagir(evento, estado);
      dinheiro.reagir(evento, estado);
      final.reagir(evento);
      // Cada batida da pá no plantio mexe a mão.
      if (evento.type === 'plantioBatida') ferramenta.empurrar(PLANTIO.batidasPorSegundo);
    },
    tremer: efeitos.tremer,
    ...criarControles(cena, desenhista, { efeitos, impactos, ferramenta, limpando }),
  };
}
