// A ferramenta que aparece na mão e a troca entre elas.

import { type Object3D, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import {
  DESENHO_DA_FERRAMENTA,
  type IdDoDesenhoDaFerramenta,
  SENSACAO_DA_FERRAMENTA,
  type SensacaoDaFerramenta,
} from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { CAMERA } from '#configuracao/jogador/camera';
import { acrescentarLuzes } from '#desenho/ambiente/luzes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { soltarCena } from '#desenho/cena/soltar-cena';
import { criarBrilhoDaCompra } from '#desenho/ferramentas/comum/brilho-da-compra';
import type {
  ComportamentoDaFerramenta,
  DesvioDaMao,
} from '#desenho/ferramentas/comum/comportamento';
import { criarMontador, moverNaTroca } from '#desenho/ferramentas/comum/trocar-ferramenta';

export interface DesenhoDaFerramenta {
  /** Nulo: a mão fica sem nada (o Escovão tem desenho próprio). */
  definirFerramenta(ferramenta: IdDoDesenhoDaFerramenta | null): void;
  /** O nível da ferramenta da mão: o anel do cabo mostra o marco. */
  definirNivel(nivel: number): void;
  /** Comprada agora: brilha no cabo no primeiro uso. */
  comprou(ferramenta: string): void;
  definirEscalaDoBrilho(escala: number): void;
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
  /** A ferramenta inteira que está na mão. */
  naMao(): Object3D | null;
  /** O que o gesto soma ao lugar da ferramenta; nulo sem ferramenta. */
  desvioDaMao(): DesvioDaMao | null;
  /** O efeito contínuo ligado agora, se houver. */
  pegarContinuo(): NonNullable<SensacaoDaFerramenta['continuo']> | null;
  /** Desenha por cima do mundo, para a ferramenta nunca entrar numa parede. */
  desenhar(desenhista: WebGLRenderer): void;
  dispose(): void;
}

/** A ferramenta na mão tem cena, luz e câmera próprias: nunca atravessa parede. */
function criarCenaDaMao() {
  const cena = new Scene();
  acrescentarLuzes(cena);
  const camera = new PerspectiveCamera(
    DESENHO_DA_FERRAMENTA.fovDegrees,
    1,
    CAMERA.pertoEmMetros,
    10,
  );
  const brilho = criarBrilhoDaCompra();
  return {
    cena,
    camera,
    brilho,
    comprou: brilho.comprou,
    definirEscalaDoBrilho: brilho.definirEscala,
    definirProporcao(proporcao: number): void {
      camera.aspect = proporcao;
      camera.updateProjectionMatrix();
    },
    dispose: () => soltarCena(cena),
  };
}

export function criarDesenhoDaFerramenta(modelos: AcervoDeModelos): DesenhoDaFerramenta {
  const { cena, camera, brilho, ...comum } = criarCenaDaMao();
  const ferramentas = new Map<IdDoDesenhoDaFerramenta, ComportamentoDaFerramenta>();
  const aneis = new Map<IdDoDesenhoDaFerramenta, (nivel: number) => void>();
  let mostrado: IdDoDesenhoDaFerramenta | null = null;
  let anterior: ComportamentoDaFerramenta | null = null;
  let atual: ComportamentoDaFerramenta | null = null;
  let trocaRestante = 0;
  let segurado = false;

  const montar = criarMontador(modelos, cena, ferramentas, aneis);

  const animarTroca = (dtEmSegundos: number): void => {
    trocaRestante = Math.max(0, trocaRestante - dtEmSegundos);
    moverNaTroca(anterior, atual, trocaRestante, dtEmSegundos);
    if (trocaRestante > 0 || !anterior) return;
    cena.remove(anterior.objeto);
    anterior = null;
  };

  return {
    ...comum,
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
    empurrar(puxadasPorSegundo) {
      atual?.puxar(puxadasPorSegundo);
      anterior?.puxar(puxadasPorSegundo);
    },
    atualizar(dtEmSegundos) {
      if (trocaRestante > 0) animarTroca(dtEmSegundos);
      else atual?.atualizar(dtEmSegundos, 0, segurado);
      if (atual) brilho.atualizar(mostrado, atual.objeto, segurado, dtEmSegundos);
    },
    definirPuxando(valor) {
      segurado = valor;
    },
    parte: (nome) => atual?.objeto.getObjectByName(nome) ?? null,
    naMao: () => atual?.objeto ?? null,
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
