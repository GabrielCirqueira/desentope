// Carrega os modelos e os entrega pelo nome.
import { Mesh, type Object3D, type Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { DirecaoDosModelos } from '#configuracao/qualidade/pastas-dos-modelos';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { carregarLuzGravada, definirOclusao, type LuzGravada } from '#desenho/ambiente/luz-gravada';
import { criarPaleta } from '#desenho/ambiente/materiais/paleta';
import { definirTipos } from '#desenho/ambiente/materiais/tipo-da-superficie';
import { carregarDaPasta } from '#desenho/cena/modelos/baixar-modelos';
import { type Lugar, pegarLugares } from '#desenho/cena/modelos/pontos-de-encaixe';

export interface AcervoDeModelos {
  /** Se as peças pequenas fazem sombra (nível de qualidade). */
  readonly sombrasDoDetalhe: boolean;
  /** Até onde o cenário usa o modelo de perto; zero, nunca. */
  readonly cenarioDePertoEmMetros: number;
  /** Só o que for pedido: cadastrar um modelo não faz o jogo carregar. */
  carregar(nomes: readonly NomeDoModelo[], aoProgresso: (proporcao: number) => void): Promise<void>;
  /** O original. Quem precisa de cópia usa `clone()`, que divide a geometria. */
  pegarModelo(nome: NomeDoModelo): Object3D;
  pegarLugares(nome: NomeDoModelo): Map<string, Lugar>;
  /** Carrega o cenário e a versão de longe dos alvos; do Normal para cima, também a de perto do cenário. */
  carregarLuz(
    nomes: readonly NomeDoModelo[],
    aoProgresso: (proporcao: number) => void,
  ): Promise<void>;
  /** O modelo do cenário, das pessoas e do que há um só: o de longe; do Normal para cima, o de perto. */
  pegarModeloDaLuz(nome: NomeDoModelo): Object3D;
  /** A versão de longe; se não foi carregada, a do nível. */
  pegarModeloDeLonge(nome: NomeDoModelo): Object3D;
  /** A sombra de contato gravada da peça do mapa (versão leve) nesta posição da lista. */
  pegarLuzDoItem(indice: number, regiao?: IdDaRegiao): Uint8Array[];
  /** Carrega os modelos leves e a luz gravada de uma região; sem nada para fazer se já veio. */
  carregarRegiao(regiao: IdDaRegiao, nomes: readonly NomeDoModelo[]): Promise<void>;
  /** Põe a sombra do chão da região no lugar; a luz da praça é a de sempre. */
  usarChaoDaRegiao(regiao: IdDaRegiao): void;
  /** Vento, molhado e sol nas superfícies, uma vez por quadro. */
  atualizarSuperficies(quadroEmSegundos: number, aguaEmMetros: number, direcaoDoSol: Vector3): void;
  dispose(): void;
}

/** A sombra de contato de cada malha, na ordem em que o modelo é percorrido. */
function gravarOclusao(raiz: Object3D, luz: readonly Uint8Array[]): void {
  let malha = 0;
  raiz.traverse((objeto) => {
    if (objeto instanceof Mesh) definirOclusao(objeto.geometry, luz[malha++]);
  });
}

function soltarGeometrias(modelo: Object3D): void {
  modelo.traverse((objeto) => {
    if (objeto instanceof Mesh) objeto.geometry.dispose();
  });
}

function exigirModelo(modelos: ReadonlyMap<NomeDoModelo, Object3D>, nome: NomeDoModelo): Object3D {
  const modelo = modelos.get(nome);
  if (!modelo) throw new Error(`Modelo não carregado: ${nome}`);
  return modelo;
}

/** A luz gravada da praça, que vem com o primeiro modelo, e a das regiões já abertas. */
function criarLuzDasRegioes() {
  const gravadas = new Map<IdDaRegiao, LuzGravada>();
  let pendente: Promise<LuzGravada> | null = null;
  return {
    da: (regiao: IdDaRegiao): LuzGravada | undefined => gravadas.get(regiao),
    async daPraca(): Promise<LuzGravada> {
      pendente ??= carregarLuzGravada();
      const gravada = await pendente;
      gravadas.set('plaza', gravada);
      return gravada;
    },
    async carregar(regiao: IdDaRegiao): Promise<void> {
      if (!gravadas.has(regiao)) gravadas.set(regiao, await carregarLuzGravada(`light-${regiao}`));
    },
    dispose(): void {
      for (const gravada of gravadas.values()) gravada.floor.dispose();
      gravadas.clear();
    },
  };
}

interface Destino {
  direcao: DirecaoDosModelos;
  guardados: Map<NomeDoModelo, Object3D>;
}

/** Baixa, em cada destino, só o que ainda não veio. `aoProgresso` vai de 0 a 1 no total. */
const carregarFaltando =
  (carregarLista: ReturnType<typeof carregarDaPasta>, destinos: readonly Destino[]) =>
  async (nomes: readonly NomeDoModelo[], aoProgresso: (parte: number) => void): Promise<void> => {
    for (const [indice, { direcao, guardados }] of destinos.entries()) {
      const faltando = nomes.filter((nome) => !guardados.has(nome));
      await carregarLista(faltando, direcao, guardados, (parte) =>
        aoProgresso((indice + parte) / destinos.length),
      );
    }
  };

/** Só um par de pastas fica na memória, de perto e de longe: o do nível de qualidade. */
export function criarAcervoDeModelos({
  direcaoDosModelos,
  direcaoDeLonge,
  cenarioDePertoEmMetros,
  sombrasDoDetalhe,
}: AjusteDaQualidade): AcervoDeModelos {
  const carregador = new GLTFLoader();
  const paleta = criarPaleta();
  const modelos = new Map<NomeDoModelo, Object3D>();
  const luzes = new Map<NomeDoModelo, Object3D>();

  const luz = criarLuzDasRegioes();

  /** Põe no modelo o material comum e a sombra de contato gravada dele. */
  const preparar = async (
    raiz: Object3D,
    direcao: DirecaoDosModelos,
    caminho: string,
  ): Promise<void> => {
    const gravado = await luz.daPraca();
    gravarOclusao(raiz, gravado.modelo(direcao, caminho.replace(/\.glb$/, '')));
    definirTipos(raiz, caminho);
    paleta.aplicar(raiz, gravado);
  };

  const carregarLista = carregarDaPasta(carregador, preparar);
  const pegarModelo = (nome: NomeDoModelo): Object3D => exigirModelo(modelos, nome);
  const pegarModeloDeLonge = (nome: NomeDoModelo): Object3D => luzes.get(nome) ?? pegarModelo(nome);
  const detalhado = cenarioDePertoEmMetros > 0;
  const longe: Destino = { direcao: direcaoDeLonge, guardados: luzes };
  const perto: Destino = { direcao: direcaoDosModelos, guardados: modelos };
  /** O cenário: a versão de longe e, do Normal para cima, também a de perto. */
  const carregarCenario = carregarFaltando(carregarLista, detalhado ? [longe, perto] : [longe]);

  return {
    sombrasDoDetalhe,
    cenarioDePertoEmMetros,
    pegarModelo,
    pegarLugares: (nome) => pegarLugares(pegarModelo(nome)),
    pegarModeloDaLuz: detalhado ? pegarModelo : pegarModeloDeLonge,
    pegarModeloDeLonge,
    pegarLuzDoItem: (indice, regiao = 'plaza') =>
      luz.da(regiao)?.item(direcaoDeLonge, indice) ?? [],
    async carregarRegiao(regiao, nomes) {
      if (regiao === 'plaza') return;
      await carregarCenario(nomes, () => undefined);
      await luz.carregar(regiao);
    },
    usarChaoDaRegiao(regiao) {
      const chao = luz.da(regiao);
      if (chao) paleta.definirChao(chao);
    },
    atualizarSuperficies: paleta.atualizar,
    carregarLuz: carregarCenario,
    async carregar(nomes, aoProgresso) {
      await carregarLista(nomes, direcaoDosModelos, modelos, aoProgresso);
    },
    dispose() {
      for (const modelo of [...modelos.values(), ...luzes.values()]) soltarGeometrias(modelo);
      modelos.clear();
      luzes.clear();
      paleta.dispose();
      luz.dispose();
    },
  };
}
