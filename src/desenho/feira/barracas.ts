// As barracas da feira (tópico 188): um retângulo pintado no chão onde falta montar; montada, ela
// cresce de baixo para cima. Fica no grupo da região, que se solta ao sair dela.

import {
  Box3,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  SphereGeometry,
  Vector3,
} from 'three';
import { MONTAGEM_DA_BARRACA } from '#configuracao/feira/montagem-da-barraca';
import { PLANTIO } from '#configuracao/parque/plantio';
import { REGA } from '#configuracao/parque/rega';
import { DESENHO_DA_BARRACA, GRAMADO } from '#configuracao/regioes/portoes-na-tela';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  criarMontagemDaBarraca,
  type MontagemDaBarraca,
} from '#desenho/feira/barraca-sendo-montada';
import { criarMontagemDaPlanta, type MontagemDaPlanta } from '#desenho/parque/planta-crescendo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

interface Barraca {
  model: Object3D;
  marca: Object3D;
  /** O gramado em volta das plantas: cresce quando elas ficam prontas. */
  gramado: Object3D | null;
  /** 0 (sem montar) a 1 (montada). */
  crescimento: number;
  /** A barraca é montada em etapas; a planta cresce. */
  montagem: MontagemDaBarraca | null;
  plant: MontagemDaPlanta | null;
  /** Quanto leva para ficar pronta. */
  segundos: number;
}

const tamanho = new Vector3();

/** Um disco verde com pontinhos de flor no chão, em volta de uma planta. */
function acrescentarGramado(grupo: Group, x: number, y: number, z: number): Object3D {
  const gramado = new Group();
  gramado.position.set(x, y + GRAMADO.elevacaoEmMetros, z);
  const disco = new Mesh(
    new CircleGeometry(GRAMADO.raioEmMetros, 20),
    new MeshBasicMaterial({
      color: GRAMADO.cor,
      transparent: true,
      opacity: GRAMADO.opacidade,
      depthWrite: false,
    }),
  );
  disco.rotation.x = -Math.PI / 2;
  gramado.add(disco);
  const broto = new SphereGeometry(GRAMADO.raioDaFlorEmMetros, 6, 4);
  for (let i = 0; i < GRAMADO.flores; i++) {
    const angulo = (i / GRAMADO.flores) * Math.PI * 2 + x;
    const flor = new Mesh(
      broto,
      new MeshBasicMaterial({
        color: GRAMADO.coresDaFlor[i % GRAMADO.coresDaFlor.length] ?? 0xffffff,
      }),
    );
    flor.position.set(
      Math.cos(angulo) * GRAMADO.raioEmMetros * 0.6,
      0.05,
      Math.sin(angulo) * GRAMADO.raioEmMetros * 0.6,
    );
    gramado.add(flor);
  }
  gramado.visible = false;
  grupo.add(gramado);
  return gramado;
}

/** O gramado nasce junto com a planta. */
function mostrarGramado(barraca: Barraca): void {
  if (!barraca.gramado) return;
  barraca.gramado.visible = barraca.crescimento > 0;
  barraca.gramado.scale.setScalar(Math.max(0.001, barraca.crescimento));
}

/** Plantas crescem da terra; barracas sobem em etapas. */
function mostrarCrescimento(barraca: Barraca, regado: boolean): void {
  barraca.montagem?.pose(barraca.crescimento * barraca.segundos);
  barraca.plant?.pose(
    barraca.crescimento * barraca.segundos,
    regado ? 1 + REGA.parteDoCrescimento : 1,
  );
}

export function criarDesenhoDasBarracas(
  grupo: Group,
  modelos: AcervoDeModelos,
  regiao: IdDaRegiao,
) {
  const regras = dadosDaRegiao(regiao).consertos.filter((conserto) => conserto.montar);
  const geometria = new PlaneGeometry(1, 1);
  const material = new MeshBasicMaterial({ color: DESENHO_DA_BARRACA.corDaMarca });
  const sujeira = new MeshBasicMaterial({ color: DESENHO_DA_BARRACA.corDaSujeira });
  const terreno = dadosDaRegiao(regiao).terreno;
  const barracas: Barraca[] = regras.map((regra) => {
    const modelo = modelos.pegarModeloDaLuz(regra.inteiro).clone();
    const y = terreno.alturaEm(regra.x, regra.z) ?? 0;
    modelo.position.set(regra.x, y, regra.z);
    modelo.rotation.y = regra.rotationY;
    modelo.visible = false;
    new Box3().setFromObject(modelo).getSize(tamanho);
    const marca = new Mesh(geometria, regra.plant ? sujeira : material);
    marca.rotation.x = -Math.PI / 2;
    marca.rotation.z = regra.rotationY;
    marca.scale.set(
      tamanho.x * DESENHO_DA_BARRACA.parteDaMarca,
      tamanho.z * DESENHO_DA_BARRACA.parteDaMarca,
      1,
    );
    marca.position.set(regra.x, y + DESENHO_DA_BARRACA.elevacaoDaMarcaEmMetros, regra.z);
    const montagem = regra.plant ? null : criarMontagemDaBarraca(modelo, regra.inteiro, y);
    const planta = regra.plant ? criarMontagemDaPlanta(grupo, modelo) : null;
    const segundos = regra.plant ? PLANTIO.crescimentoEmSegundos : MONTAGEM_DA_BARRACA.segundos;
    grupo.add(modelo, marca);
    const gramado = regra.plant ? acrescentarGramado(grupo, regra.x, y, regra.z) : null;
    return { model: modelo, marca, gramado, crescimento: 0, montagem, plant: planta, segundos };
  });
  // Cada partida aberta traz uma lista de alvos nova: o que já está montado não se monta de novo.
  let carregado: EstadoDoJogo['alvos'] | null = null;
  return {
    dispose(): void {
      for (const barraca of barracas) {
        barraca.montagem?.dispose();
        barraca.plant?.dispose();
      }
    },
    atualizar(estado: EstadoDoJogo, dt: number): void {
      const fresco = carregado !== estado.alvos;
      carregado = estado.alvos;
      for (const [indice, barraca] of barracas.entries()) {
        const pronto = estado.reabertura.consertado[indice] === true;
        const passo = ((pronto ? 1 : -1) * dt) / barraca.segundos;
        barraca.crescimento = fresco
          ? Number(pronto)
          : Math.min(1, Math.max(0, barraca.crescimento + passo));
        barraca.model.visible = barraca.crescimento > 0;
        barraca.plant?.atualizar(dt);
        mostrarGramado(barraca);
        mostrarCrescimento(barraca, estado.rega.regado[indice] === true);
        // A marca no chão some quando a barraca termina de crescer.
        barraca.marca.visible = barraca.crescimento < 1;
      }
    },
  };
}
