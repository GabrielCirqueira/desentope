// O que só existe no modo de desenvolvimento: endereço com pedidos, camada de números e telas prontas.

import type { WebGLRenderer } from 'three';
import type { Telas } from '#aplicacao/abertura/caminhos-entre-telas';
import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { DependenciasDoPalco } from '#aplicacao/desenvolvimento/palco';
import { AJUSTES_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import type { DesenhoDaCena } from '#desenho/cena/cena';
import { criarCamadaDaDepuracao } from '#desenho/qualidade/medidor-na-tela';
import type { criarTelaCarregando } from '#interface/telas/entrada/carregando';

/** Atalhos de endereço: `?camera=mid`, `?water=2`, `?nolock`. Só em desenvolvimento. */
export function lerParametrosDoDesenvolvimento() {
  const parametros = new URLSearchParams(import.meta.env.DEV ? window.location.search : '');
  const agua = parametros.get('water');
  return {
    camera: parametros.get('camera'),
    water: agua === null ? undefined : Number(agua),
    /** Fotos e medições: sem aviso de desempenho na frente. */
    quieto: parametros.has('soak'),
    /** O palco de provas: o relógio só anda quando o roteiro manda. */
    palco: parametros.has('palco'),
    // A foto da abertura para nela.
    pularMenu:
      parametros.get('tela') !== 'Abertura' &&
      (parametros.has('nolock') || parametros.has('camera') || parametros.has('water')),
  };
}

/** O medidor de desenvolvimento, que não entra nas fotos das telas (`?tela=`). */
export function camadaDoDesenvolvimento(...args: Parameters<typeof criarCamadaDaDepuracao>) {
  if (!import.meta.env.DEV || /tela=|palco/.test(window.location.search)) return null;
  return criarCamadaDaDepuracao(...args);
}

export function nivelDoDesenvolvimento(busca: string): keyof typeof AJUSTES_DA_QUALIDADE | null {
  const pedido = new URLSearchParams(busca).get('nivel');
  return pedido && pedido in AJUSTES_DA_QUALIDADE
    ? (pedido as keyof typeof AJUSTES_DA_QUALIDADE)
    : null;
}

/** A foto do carregamento, só em desenvolvimento. */
export function fotoCarregandoDasSeguradas(
  carregando: ReturnType<typeof criarTelaCarregando>,
): boolean {
  if (!import.meta.env.DEV || !window.location.search.includes('tela=Carregando')) return false;
  carregando.definirProgresso(0.67);
  Object.assign(window, { __pronto: true });
  return true;
}

/** Só em desenvolvimento: ganchos que as fotos e as medições usam. */
export function exporDepuracao(
  desenhista: WebGLRenderer,
  desenho: DesenhoDaCena,
  nivel: string,
  nomeDaPlaca: string | null | undefined,
): void {
  Object.assign(window, {
    __qualidade: { nivel, placa: nomeDaPlaca },
    __desenho: desenho,
    __programas: () => desenhista.info.programs?.length ?? 0,
    __memoria: () => ({ ...desenhista.info.memory }),
    // Ler um pixel obriga a placa a terminar o desenho: sem isto a medição conta só o pedido.
    __sync: () => {
      const gl = desenhista.getContext();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    },
  });
}

/** `?tela=<Nome>`; as `Partida*` já começam numa região de fora, que se carrega antes. */
async function abrirTelaPedida(
  tela: string,
  { desenho, jogo, telas }: { desenho: DesenhoDaCena; jogo: Jogo; telas: Telas },
): Promise<void> {
  if (tela.startsWith('Partida')) {
    await desenho.prepararRegiao('market');
    await desenho.prepararRegiao('park');
  }
  (await import('#aplicacao/desenvolvimento/telas-prontas')).abrirTelaDoDesenvolvimento(
    tela,
    jogo,
    telas,
  );
}

/** Só em desenvolvimento: os atalhos de endereço, as telas prontas e o palco de provas. */
export async function abrirGanchosDoDesenvolvimento(
  dependencias: DependenciasDoPalco,
  palco: boolean,
): Promise<void> {
  const { search: busca } = window.location;
  const { aplicarPuloDoDesenvolvimento } = await import(
    '#aplicacao/desenvolvimento/atalhos-de-endereco'
  );
  aplicarPuloDoDesenvolvimento(dependencias.jogo, busca);
  // `?tela=<Nome>`: a tela já no estado da foto do design.
  const tela = new URLSearchParams(busca).get('tela');
  if (tela) await abrirTelaPedida(tela, dependencias);
  if (palco) (await import('#aplicacao/desenvolvimento/palco')).abrirPalco(dependencias);
  // Só para a partida automática de `testes/horas`.
  if (busca.includes('soak')) Object.assign(window, { __jogo: dependencias.jogo });
}
