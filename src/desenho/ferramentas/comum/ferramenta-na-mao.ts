// A ferramenta que aparece na mão e a troca entre elas.
import { Group, type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { ANEIS_DO_NIVEL } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import {
  DESENHO_DA_FERRAMENTA,
  type IdDoDesenhoDaFerramenta,
  SENSACAO_DA_FERRAMENTA,
  type SensacaoDaFerramenta,
} from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { CAMERA } from '#configuracao/jogador/camera';
import { acrescentarLuzes } from '#desenho/ambiente/luzes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { acrescentarAneisDoNivel } from '#desenho/ferramentas/comum/anel-de-nivel';
import {
  type ComportamentoDaFerramenta,
  type Curva,
  criarFerramenta,
  type DesvioDaMao,
} from '#desenho/ferramentas/comum/comportamento';
import { curvaDoGancho } from '#desenho/ferramentas/curvas/gancho';
import { curvaDoGolpe } from '#desenho/ferramentas/curvas/golpe';
import { curvaDaMangueira } from '#desenho/ferramentas/curvas/mangueira';
import { curvaDaMao } from '#desenho/ferramentas/curvas/mao';
import { curvaDaPa } from '#desenho/ferramentas/curvas/pa';
import { curvaDaAlavanca } from '#desenho/ferramentas/curvas/pe-de-cabra';
import { curvaDoPegador } from '#desenho/ferramentas/curvas/pegador';
import { curvaDoRastelo } from '#desenho/ferramentas/curvas/rastelo';
import { curvaDoSoprador } from '#desenho/ferramentas/curvas/soprador';
import { curvaDaSuccao } from '#desenho/ferramentas/curvas/succao';
import { curvaDaVassoura } from '#desenho/ferramentas/curvas/vassoura';
import { dividirGancho } from '#desenho/ferramentas/gancho/partes-do-gancho';
import { carregarPa } from '#desenho/ferramentas/pa/pa';

const CURVAS: Record<IdDoDesenhoDaFerramenta, Curva> = {
  broom: curvaDaVassoura,
  grabber: curvaDoPegador,
  rake: curvaDoRastelo,
  blower: curvaDoSoprador,
  hand: curvaDaMao,
  shovel: curvaDaPa,
  hook: curvaDoGancho,
  hose: curvaDaMangueira,
  suction: curvaDaSuccao,
  axe: curvaDoGolpe,
  sledgehammer: curvaDoGolpe,
  crowbar: curvaDaAlavanca,
};

export interface DesenhoDaFerramenta {
  /** Nulo: a mão fica sem nada (o Escovão tem desenho próprio). */
  definirFerramenta(ferramenta: IdDoDesenhoDaFerramenta | null): void;
  /** O nível da ferramenta da mão: o anel do cabo mostra o marco. */
  definirNivel(nivel: number): void;
  /** No menu a ferramenta não aparece. */
  definirVisivel(visivel: boolean): void;
  definirProporcao(proporcao: number): void;
  /** A mão acompanha o corpo: atrasa no olhar, balança no passo, recolhe na corrida. */
  definirGingado(x: number, y: number, z: number): void;
  /** A ferramenta se mexe a cada puxada. */
  empurrar(puxadasPorSegundo: number): void;
  atualizar(dtEmSegundos: number): void;
  definirPuxando(segurado: boolean): void;
  /** Uma parte da ferramenta da mão, pelo nome (a garra do gancho, o torrão da pá). */
  parte(nome: string): Object3D | null;
  /** O que o gesto soma ao lugar da ferramenta; nulo sem ferramenta. */
  desvioDaMao(): DesvioDaMao | null;
  /** O efeito contínuo ligado agora, se houver. */
  pegarContinuo(): NonNullable<SensacaoDaFerramenta['continuo']> | null;
  /** Desenha por cima do mundo, para a ferramenta nunca entrar numa parede. */
  desenhar(desenhista: WebGLRenderer): void;
}

/** O gancho se divide em cabo e garra, e a pá ganha o torrão; as outras são o modelo. */
function formaDe(
  id: IdDoDesenhoDaFerramenta,
  modelo: Object3D,
  modelos: AcervoDeModelos,
): Object3D {
  if (id === 'hook') return dividirGancho(modelo);
  return id === 'shovel' ? carregarPa(modelo, modelos) : modelo;
}

/** Gira o modelo em volta do cabo, por dentro: o gesto continua somando na ferramenta inteira. */
function rolado(modelo: Object3D, rolagemEmRadianos: number | undefined): Object3D {
  if (!rolagemEmRadianos) return modelo;
  modelo.rotation.y += rolagemEmRadianos;
  return new Group().add(modelo);
}

export function criarDesenhoDaFerramenta(modelos: AcervoDeModelos): DesenhoDaFerramenta {
  const cena = new Scene();
  acrescentarLuzes(cena);
  const camera = new PerspectiveCamera(
    DESENHO_DA_FERRAMENTA.fovDegrees,
    1,
    CAMERA.pertoEmMetros,
    10,
  );
  const ferramentas = new Map<IdDoDesenhoDaFerramenta, ComportamentoDaFerramenta>();
  const aneis = new Map<IdDoDesenhoDaFerramenta, (nivel: number) => void>();
  let mostrado: IdDoDesenhoDaFerramenta | null = null;
  let anterior: ComportamentoDaFerramenta | null = null;
  let atual: ComportamentoDaFerramenta | null = null;
  let trocaRestante = 0;
  let segurado = false;

  const montar = (id: IdDoDesenhoDaFerramenta): ComportamentoDaFerramenta => {
    const sensacao = SENSACAO_DA_FERRAMENTA[id];
    let ferramenta = ferramentas.get(id);
    if (!ferramenta) {
      const modelo = modelos.pegarModelo(sensacao.model);
      const parte = sensacao.parte ? modelo.getObjectByName(sensacao.parte) : undefined;
      const forma = rolado(formaDe(id, parte ?? modelo, modelos), sensacao.rolagemEmRadianos);
      ferramenta = criarFerramenta(forma, sensacao, CURVAS[id]);
      const altura = ANEIS_DO_NIVEL.alturaEmMetros[id];
      if (altura) aneis.set(id, acrescentarAneisDoNivel(ferramenta.objeto, altura));
    }
    ferramentas.set(id, ferramenta);
    cena.add(ferramenta.objeto);
    return ferramenta;
  };

  const animarTroca = (dtEmSegundos: number): void => {
    trocaRestante = Math.max(0, trocaRestante - dtEmSegundos);
    const progresso = 1 - trocaRestante / DESENHO_DA_FERRAMENTA.trocaEmSegundos;
    // Primeira metade: a antiga desce. Segunda: a nova sobe.
    const saindo = progresso < 0.5;
    if (anterior) anterior.objeto.visible = saindo;
    if (atual) atual.objeto.visible = !saindo;
    const baixo =
      Math.abs(saindo ? progresso : 1 - progresso) * 2 * DESENHO_DA_FERRAMENTA.quedaDaTrocaEmMetros;
    (saindo ? anterior : atual)?.atualizar(dtEmSegundos, baixo);
    if (trocaRestante > 0 || !anterior) return;
    cena.remove(anterior.objeto);
    anterior = null;
  };

  return {
    definirVisivel(visivel) {
      cena.visible = visivel;
    },
    definirFerramenta(id) {
      if (id === mostrado) return;
      // Se uma troca ainda estava no meio, a ferramenta de antes sai já.
      if (anterior) cena.remove(anterior.objeto);
      anterior = atual;
      atual = id ? montar(id) : null;
      mostrado = id;
      trocaRestante = DESENHO_DA_FERRAMENTA.trocaEmSegundos;
      if (atual) atual.objeto.visible = false;
    },
    definirNivel(nivel) {
      if (mostrado) aneis.get(mostrado)?.(nivel);
    },
    definirGingado(x, y, z) {
      camera.position.set(-x, -y, -z);
    },
    definirProporcao(proporcao) {
      camera.aspect = proporcao;
      camera.updateProjectionMatrix();
    },
    empurrar(puxadasPorSegundo) {
      atual?.puxar(puxadasPorSegundo);
      anterior?.puxar(puxadasPorSegundo);
    },
    atualizar(dtEmSegundos) {
      if (trocaRestante > 0) animarTroca(dtEmSegundos);
      else atual?.atualizar(dtEmSegundos, 0, segurado);
    },
    definirPuxando(valor) {
      segurado = valor;
    },
    parte: (nome) => atual?.objeto.getObjectByName(nome) ?? null,
    desvioDaMao: () => atual?.desvio ?? null,
    pegarContinuo() {
      const pronto = segurado && cena.visible && trocaRestante === 0 && mostrado !== null;
      return pronto && mostrado ? (SENSACAO_DA_FERRAMENTA[mostrado].continuo ?? null) : null;
    },
    desenhar(desenhista) {
      if (!atual && !anterior) return;
      desenhista.clearDepth();
      desenhista.render(cena, camera);
    },
  };
}
