// As barracas da feira: transparentes onde falta montar (a cova da planta é um retângulo de terra); montada, ela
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
import type { RegrasDoConserto } from '#configuracao/reabertura/consertos';
import { DESENHO_DA_BARRACA, GRAMADO } from '#configuracao/regioes/portoes-na-tela';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import {
  criarMontagemDaBarraca,
  type MontagemDaBarraca,
} from '#desenho/feira/barraca-sendo-montada';
import {
  type BarracaTransparente,
  criarBarracaTransparente,
} from '#desenho/feira/barraca-transparente';
import { criarMontagemDaPlanta, type MontagemDaPlanta } from '#desenho/parque/planta-crescendo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { etapaDoConserto } from '#regras/reabertura/consertos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

interface Barraca {
  /** O lugar dela na lista de consertos da região. */
  indice: number;
  model: Object3D;
  /** O que se vê enquanto falta montar. */
  marca: Object3D;
  transparente: BarracaTransparente | null;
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

/** A cova da planta: um retângulo de terra no chão. */
function criarCova(regra: RegrasDoConserto, y: number, sujeira: MeshBasicMaterial): Object3D {
  const cova = new Mesh(new PlaneGeometry(1, 1), sujeira);
  const { parteDaMarca, elevacaoDaMarcaEmMetros } = DESENHO_DA_BARRACA;
  cova.rotation.x = -Math.PI / 2;
  cova.rotation.z = regra.rotationY;
  cova.scale.set(tamanho.x * parteDaMarca, tamanho.z * parteDaMarca, 1);
  cova.position.set(regra.x, y + elevacaoDaMarcaEmMetros, regra.z);
  return cova;
}

function criarUma(
  grupo: Group,
  modelos: AcervoDeModelos,
  regra: RegrasDoConserto,
  { y, indice, sujeira }: { y: number; indice: number; sujeira: MeshBasicMaterial },
): Barraca {
  const modelo = modelos.pegarModeloDaLuz(regra.inteiro).clone();
  modelo.position.set(regra.x, y, regra.z);
  modelo.rotation.y = regra.rotationY;
  modelo.visible = false;
  new Box3().setFromObject(modelo).getSize(tamanho);
  const transparente = regra.plant ? null : criarBarracaTransparente(modelo);
  const marca = transparente?.modelo ?? criarCova(regra, y, sujeira);
  const montagem = regra.plant ? null : criarMontagemDaBarraca(modelo, regra.inteiro, y);
  const planta = regra.plant ? criarMontagemDaPlanta(grupo, modelo) : null;
  const segundos = regra.plant ? PLANTIO.crescimentoEmSegundos : MONTAGEM_DA_BARRACA.segundos;
  grupo.add(modelo, marca);
  const gramado = regra.plant ? acrescentarGramado(grupo, regra.x, y, regra.z) : null;
  const vista = { model: modelo, marca, transparente, gramado, crescimento: 0 };
  return { ...vista, indice, montagem, plant: planta, segundos };
}

/** Cresce ou some, e mostra o que se vê enquanto não está pronta. */
function atualizarUma(barraca: Barraca, estado: EstadoDoJogo, dt: number, fresco: boolean): void {
  const pronto = estado.reabertura.consertado[barraca.indice] === true;
  const passo = ((pronto ? 1 : -1) * dt) / barraca.segundos;
  barraca.crescimento = fresco
    ? Number(pronto)
    : Math.min(1, Math.max(0, barraca.crescimento + passo));
  barraca.model.visible = barraca.crescimento > 0;
  barraca.plant?.atualizar(dt);
  mostrarGramado(barraca);
  mostrarCrescimento(barraca, estado.rega.regado[barraca.indice] === true);
  // A cova some quando a planta termina de crescer; a transparente, quando a montagem começa.
  barraca.marca.visible = barraca.transparente
    ? barraca.crescimento === 0
    : barraca.crescimento < 1;
}

export function criarDesenhoDasBarracas(
  grupo: Group,
  modelos: AcervoDeModelos,
  regiao: IdDaRegiao,
) {
  const { consertos, terreno } = dadosDaRegiao(regiao);
  const sujeira = new MeshBasicMaterial({ color: DESENHO_DA_BARRACA.corDaSujeira });
  const barracas: Barraca[] = [];
  for (const [indice, regra] of consertos.entries()) {
    if (!regra.montar) continue;
    const y = terreno.alturaEm(regra.x, regra.z) ?? 0;
    barracas.push(criarUma(grupo, modelos, regra, { y, indice, sujeira }));
  }
  // Cada partida aberta traz uma lista de alvos nova: o que já está montado não se monta de novo.
  let carregado: EstadoDoJogo['alvos'] | null = null;
  let conferirEm = 0;
  return {
    dispose(): void {
      for (const barraca of barracas) {
        barraca.montagem?.dispose();
        barraca.plant?.dispose();
        barraca.transparente?.dispose();
      }
    },
    atualizar(estado: EstadoDoJogo, dt: number): void {
      const fresco = carregado !== estado.alvos;
      carregado = estado.alvos;
      conferirEm -= dt;
      const conferir = fresco || conferirEm <= 0;
      if (conferir) conferirEm = DESENHO_DA_BARRACA.transparente.conferirEmSegundos;
      for (const barraca of barracas) {
        atualizarUma(barraca, estado, dt, fresco);
        if (conferir)
          barraca.transparente?.mostrar(etapaDoConserto(estado, barraca.indice) === 'ready');
      }
    },
  };
}
