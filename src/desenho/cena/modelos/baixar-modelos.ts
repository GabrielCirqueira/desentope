// Baixa os modelos de uma pasta de `public/`.
import type { Object3D } from 'three';
import type { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODELOS, type NomeDoModelo } from '#configuracao/cena/modelos';
import { type DirecaoDosModelos, pastaDoModelo } from '#configuracao/qualidade/pastas-dos-modelos';

/** O único lugar que junta a pasta do nível de qualidade com o caminho do modelo. */
const urlDoModelo = (pasta: DirecaoDosModelos, caminho: string): string => `${pasta}/${caminho}`;

export class ErroDaCargaDoModelo extends Error {
  constructor(
    readonly arquivo: string,
    causa: unknown,
  ) {
    super(`Falha ao carregar ${arquivo}`, { cause: causa });
  }
}

/** Carrega de uma pasta e guarda no mapa dela. `aoProgresso` recebe de 0 a 1. */
export const carregarDaPasta =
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
        const pasta = pastaDoModelo(direcao, caminho);
        const url = urlDoModelo(pasta, caminho);
        const gltf = await carregador.loadAsync(url).catch((erro: unknown) => {
          throw new ErroDaCargaDoModelo(url, erro);
        });
        await preparar(gltf.scene, pasta, caminho);
        guardados.set(nome, gltf.scene);
        pronto += 1;
        aoProgresso(pronto / entradas.length);
      }),
    );
  };
