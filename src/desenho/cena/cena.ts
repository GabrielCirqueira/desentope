// A cena do jogo: cria cada parte do desenho e a atualiza a cada quadro.

import { type PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import type { EstiloDeLuz } from '#configuracao/ambiente/estilos-de-luz';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { ComparacaoDaRegiao } from '#desenho/cena/cena-das-regioes';
import { criarCeuEAgua, criarFotos } from '#desenho/cena/ceu-e-agua';
import { criarCamera } from '#desenho/cena/desenhista';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { criarLimpando } from '#desenho/cena/partes-da-cena';
import { aquecer } from '#desenho/cena/primeiro-desenho';
import { soltarCena } from '#desenho/cena/soltar-cena';
import { atualizarPartes, criarPartes, reagirPartes } from '#desenho/cena/tudo-que-se-ve';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import type { Comparacao } from '#desenho/final/antes-e-depois';
import type { criarImpactos } from '#desenho/lixo/montes/impactos';
import type { criarEfeitosDaPuxada } from '#desenho/lixo/pecas/efeitos-da-puxada';
import { definirBrilho } from '#desenho/qualidade/reduzir-brilhos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export interface DesenhoDaCena {
  readonly cena: Scene;
  readonly camera: PerspectiveCamera;
  desenhar(): void;
  /** Lê o estado e acerta o que se move. `trocaDaAgua` é o atalho de desenvolvimento. */
  atualizar(estado: EstadoDoJogo, quadroEmSegundos: number, trocaDaAgua?: number): void;
  /** Resposta visual a um evento das regras. */
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
  /** Depois de posicionar a câmera no quadro. */
  tremer(quadroEmSegundos: number): void;
  definirEscalaDoTremor(escala: number): void;
  /** 1 é o normal; menos, com "reduzir brilhos". */
  definirEscalaDoBrilho(escala: number): void;
  /** Realista ou Cartoon; vale na hora. */
  definirEstiloDeLuz(estilo: EstiloDeLuz): void;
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
  /** Solta a memória da placa: outra cena entrou no lugar. */
  dispose(): void;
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
      ferramenta.definirEscalaDoBrilho(escala);
    },
    definirEscalaDoTremor(escala: number) {
      efeitos.definirEscalaDoTremor(escala);
      impactos.definirEscalaDoTremor(escala);
      limpando.definirEscalaDoTremor(escala);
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
  const partes = criarPartes(cena, camera, desenhista, modelos, ajuste, ceu);
  const { efeitos, impactos, ferramenta, limpando, regioes } = partes;
  let visaoGeral = false; // câmera no alto: sem a ferramenta na mão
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
    definirEstiloDeLuz: ceu.definirEstiloDeLuz,
    atualizar(estado, quadroEmSegundos, trocaDaAgua) {
      if (!atualizarPartes(partes, estado, quadroEmSegundos, trocaDaAgua)) return;
      visaoGeral = estado.finale.etapa === 'draining';
    },
    reagir: (evento, estado) => reagirPartes(partes, evento, estado),
    tremer: efeitos.tremer,
    dispose() {
      partes.pararDeSeguir();
      ceu.dispose();
      ferramenta.dispose();
      soltarCena(cena);
    },
    ...criarControles(cena, desenhista, { efeitos, impactos, ferramenta, limpando }),
  };
}
