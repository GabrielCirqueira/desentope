// Carrega os modelos e os entrega pelo nome.
import { Mesh, type Object3D, type Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODELOS, type NomeDoModelo } from '#configuracao/cena/modelos';
import type { DirecaoDosModelos } from '#configuracao/qualidade/niveis';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { carregarLuzGravada, definirOclusao, type LuzGravada } from '#desenho/ambiente/luz-gravada';
import { criarPaleta } from '#desenho/ambiente/materiais/paleta';
import { type Lugar, pegarLugares } from '#desenho/cena/modelos/pontos-de-encaixe';

/** O único lugar que junta a pasta do nível de qualidade com o caminho do modelo. */
export function urlDoModelo(direcaoDosModelos: DirecaoDosModelos, caminho: string): string {
  return `${direcaoDosModelos}/${caminho}`;
}

const DIRECAO_DA_LUZ: DirecaoDosModelos = 'models-light';

export class ErroDaCargaDoModelo extends Error {
  constructor(
    readonly arquivo: string,
    causa: unknown,
  ) {
    super(`Falha ao carregar ${arquivo}`, { cause: causa });
  }
}

export interface AcervoDeModelos {
  /** Se as peças pequenas fazem sombra (nível de qualidade). */
  readonly sombrasDoDetalhe: boolean;
  /** Só o que for pedido: cadastrar um modelo não faz o jogo carregar. */
  carregar(nomes: readonly NomeDoModelo[], aoProgresso: (proporcao: number) => void): Promise<void>;
  /** O original. Quem precisa de cópia usa `clone()`, que divide a geometria. */
  pegarModelo(nome: NomeDoModelo): Object3D;
  pegarLugares(nome: NomeDoModelo): Map<string, Lugar>;
  /**
   * Carrega também a versão leve de alguns modelos, para os níveis médio e alto usarem o leve
   * de longe. Nos níveis leves a pasta já é a leve e nada se carrega.
   */
  carregarLuz(
    nomes: readonly NomeDoModelo[],
    aoProgresso: (proporcao: number) => void,
  ): Promise<void>;
  /** A versão leve; se não foi carregada, a do nível. */
  pegarModeloDaLuz(nome: NomeDoModelo): Object3D;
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

/** Carrega de uma pasta e guarda no mapa dela. `aoProgresso` recebe de 0 a 1. */
const carregarDaPasta =
  (
    carregador: GLTFLoader,
    preparar: (raiz: Object3D, direcao: DirecaoDosModelos, caminho: string) => Promise<void>,
  ) =>
  async (
    nomes: readonly NomeDoModelo[],
    direcao: DirecaoDosModelos,
    guardados: Map<NomeDoModelo, Object3D>,
    aoProgresso: (parte: number) => void,
  ): Promise<void> => {
    const entradas = MODELOS.filter((entrada) => nomes.includes(entrada.nome));
    let pronto = 0;
    await Promise.all(
      entradas.map(async ({ nome, caminho }) => {
        const url = urlDoModelo(direcao, caminho);
        const gltf = await carregador.loadAsync(url).catch((erro: unknown) => {
          throw new ErroDaCargaDoModelo(url, erro);
        });
        await preparar(gltf.scene, direcao, caminho);
        guardados.set(nome, gltf.scene);
        pronto += 1;
        aoProgresso(pronto / entradas.length);
      }),
    );
  };

function exigirModelo(modelos: ReadonlyMap<NomeDoModelo, Object3D>, nome: NomeDoModelo): Object3D {
  const modelo = modelos.get(nome);
  if (!modelo) throw new Error(`Modelo não carregado: ${nome}`);
  return modelo;
}

/** Só uma pasta de modelos fica na memória: a do nível de qualidade. */
export function criarAcervoDeModelos(
  direcaoDosModelos: DirecaoDosModelos,
  sombrasDoDetalhe = true,
): AcervoDeModelos {
  const carregador = new GLTFLoader();
  const paleta = criarPaleta();
  const modelos = new Map<NomeDoModelo, Object3D>();
  const luzes = new Map<NomeDoModelo, Object3D>();

  let gravado: LuzGravada | null = null;
  const regiaoGravada = new Map<IdDaRegiao, LuzGravada>();
  let pendente: Promise<LuzGravada> | null = null;

  const luzDa = (regiao: IdDaRegiao) => (regiao === 'plaza' ? gravado : regiaoGravada.get(regiao));

  /** Põe no modelo o material comum e a sombra de contato gravada dele. */
  const preparar = async (
    raiz: Object3D,
    direcao: DirecaoDosModelos,
    caminho: string,
  ): Promise<void> => {
    pendente ??= carregarLuzGravada();
    gravado = await pendente;
    const luz = gravado.modelo(direcao, caminho.replace(/\.glb$/, ''));
    gravarOclusao(raiz, luz);
    paleta.aplicar(raiz, gravado);
  };

  const carregarLista = carregarDaPasta(carregador, preparar);
  const pegarModelo = (nome: NomeDoModelo): Object3D => exigirModelo(modelos, nome);

  return {
    sombrasDoDetalhe,
    pegarModelo,
    pegarLugares: (nome) => pegarLugares(pegarModelo(nome)),
    pegarModeloDaLuz: (nome) => luzes.get(nome) ?? pegarModelo(nome),
    pegarLuzDoItem: (indice, regiao = 'plaza') => luzDa(regiao)?.item(DIRECAO_DA_LUZ, indice) ?? [],
    async carregarRegiao(regiao, nomes) {
      if (regiao === 'plaza') return;
      // Nos níveis leves a pasta do nível já é a leve: carrega-se pelo caminho de sempre.
      const guardados = direcaoDosModelos === DIRECAO_DA_LUZ ? modelos : luzes;
      const faltando = nomes.filter((nome) => !guardados.has(nome));
      await carregarLista(faltando, DIRECAO_DA_LUZ, guardados, () => undefined);
      if (!regiaoGravada.has(regiao))
        regiaoGravada.set(regiao, await carregarLuzGravada(`light-${regiao}`));
    },
    usarChaoDaRegiao(regiao) {
      const chao = luzDa(regiao);
      if (chao) paleta.definirChao(chao);
    },
    atualizarSuperficies: paleta.atualizar,
    async carregarLuz(nomes, aoProgresso) {
      if (direcaoDosModelos !== DIRECAO_DA_LUZ)
        await carregarLista(nomes, DIRECAO_DA_LUZ, luzes, aoProgresso);
    },
    async carregar(nomes, aoProgresso) {
      await carregarLista(nomes, direcaoDosModelos, modelos, aoProgresso);
    },
    dispose() {
      for (const modelo of [...modelos.values(), ...luzes.values()]) soltarGeometrias(modelo);
      modelos.clear();
      luzes.clear();
      paleta.dispose();
      gravado?.floor.dispose();
      for (const luz of regiaoGravada.values()) luz.floor.dispose();
      regiaoGravada.clear();
    },
  };
}
