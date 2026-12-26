// O movimento da feira: bandeirinhas e enfeites das barracas prontas.
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  type Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
} from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { PONTEIRO_DA_ESCALA } from '#configuracao/feira/montagem-da-barraca';
import { ENFEITES_DA_BARRACA, VIDA_DA_FEIRA as LIFE } from '#configuracao/feira/vida-da-feira';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const provisorio = new Object3D();
const tom = new Color();

/** Uma caixa ou a balança ao lado da barraca, escondida até ela ficar pronta. */
function colocarEnfeite(
  modelos: AcervoDeModelos,
  nome: NomeDoModelo,
  x: number,
  z: number,
  desvio: readonly [number, number],
  virado = 0,
): Object3D {
  const item = modelos.pegarModeloDaLuz(nome).clone();
  item.position.set(
    x + desvio[0],
    dadosDaRegiao('market').terreno.alturaEm(x + desvio[0], z + desvio[1]) ?? 0,
    z + desvio[1],
  );
  item.rotation.y = virado;
  item.visible = false;
  return item;
}

/** Uma fileira de bandeirinhas de ponta a ponta das barracas. */
function criarBandeirinhas(
  grupo: Group,
  barracas: readonly { repair: { x: number; z: number } }[],
) {
  const xs = barracas.map(({ repair: conserto }) => conserto.x);
  const zs = barracas.map(({ repair: conserto }) => conserto.z);
  const xMinimo = Math.min(...xs) - LIFE.beiralEmMetros;
  const xMaximo = Math.max(...xs) + LIFE.beiralEmMetros;
  const z =
    zs.reduce((soma, valor) => soma + valor, 0) / Math.max(1, zs.length) - LIFE.atrasEmMetros;
  const meio = LIFE.marcaEmMetros / 2;
  const geometria = new BufferGeometry();
  geometria.setAttribute(
    'position',
    new Float32BufferAttribute([-meio, 0, 0, meio, 0, 0, 0, -LIFE.marcaEmMetros, 0], 3),
  );
  const material = new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide });
  const malha = new InstancedMesh(geometria, material, LIFE.marcas);
  malha.frustumCulled = false;
  malha.visible = false;
  for (let i = 0; i < LIFE.marcas; i++) {
    malha.setColorAt(i, tom.setHex(LIFE.cores[i % LIFE.cores.length] ?? 0xffffff));
    const parte = i / (LIFE.marcas - 1);
    provisorio.position.set(
      xMinimo + (xMaximo - xMinimo) * parte,
      LIFE.alturaEmMetros - LIFE.caimentoEmMetros * 4 * parte * (1 - parte),
      z,
    );
    provisorio.updateMatrix();
    malha.setMatrixAt(i, provisorio.matrix);
  }
  grupo.add(malha);
  return { geometria, material, malha };
}

/** Bandeirinhas esticadas sobre as barracas: aparecem quando as 8 estão montadas. */
export function criarVidaDaFeira(grupo: Group, modelos: AcervoDeModelos) {
  const barracas = dadosDaRegiao('market')
    .consertos.map((conserto, indice) => ({ repair: conserto, indice }))
    .filter(({ repair: conserto }) => conserto.montar && !conserto.plant);
  const { geometria, material, malha } = criarBandeirinhas(grupo, barracas);
  const enfeites = barracas.map(({ repair: conserto, indice }) => {
    const itens = [
      colocarEnfeite(
        modelos,
        ENFEITES_DA_BARRACA.caixote,
        conserto.x,
        conserto.z,
        ENFEITES_DA_BARRACA.desvioDoCaixote,
      ),
      colocarEnfeite(
        modelos,
        ENFEITES_DA_BARRACA.escala,
        conserto.x,
        conserto.z,
        ENFEITES_DA_BARRACA.desvioDaEscala,
      ),
      colocarEnfeite(
        modelos,
        ENFEITES_DA_BARRACA.vendedores[indice % ENFEITES_DA_BARRACA.vendedores.length] ?? 'baker',
        conserto.x,
        conserto.z,
        ENFEITES_DA_BARRACA.desvioDoVendedor,
        Math.PI,
      ),
    ];
    grupo.add(...itens);
    const ponteiro = itens[1]?.getObjectByName('needle');
    return { indice, items: itens, ponteiro };
  });
  let relogio = 0;
  return {
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      relogio += segundos;
      // O ponteiro da balança treme.
      const onda = Math.sin(relogio * PONTEIRO_DA_ESCALA.hertz * Math.PI * 2);
      for (const [indice, { ponteiro }] of enfeites.entries()) {
        if (ponteiro)
          ponteiro.rotation.z = onda * PONTEIRO_DA_ESCALA.radianos * (indice % 2 ? 1 : -0.6);
      }
      malha.visible = barracas.every(({ indice }) => estado.reabertura.consertado[indice] === true);
      for (const { indice, items: itens } of enfeites) {
        for (const item of itens) item.visible = estado.reabertura.consertado[indice] === true;
      }
    },
    dispose(): void {
      geometria.dispose();
      material.dispose();
      malha.dispose();
    },
  };
}
