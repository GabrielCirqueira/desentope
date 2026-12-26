// O que se mexe na praça consertada: fonte, pipoca, postes e vitrines.
import {
  BufferGeometry,
  Color,
  ConeGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  type Scene,
  SphereGeometry,
} from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import { LOJAS } from '#configuracao/reabertura/lojas';
import { PORTAIS_DA_PRACA } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarCenarioDaPraca } from '#desenho/praca/cenas-da-praca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Estas peças só existem na praça. */
const TERRENO = dadosDaRegiao('plaza').terreno;

const FONTE = 7;
const PIPOCA = 2;
const LAMPADA = 6;
const provisorio = new Object3D();
const tom = new Color();

const basic = (hex: number, opacidade = 1): MeshBasicMaterial =>
  new MeshBasicMaterial({
    color: hex,
    transparent: opacidade < 1,
    opacity: opacidade,
    side: DoubleSide,
    // Só o transparente deixa de gravar profundidade; senão o prédio de trás pinta por cima.
    depthWrite: opacidade >= 1,
  });

const yDoTerreno = (x: number, z: number): number => TERRENO.alturaEm(x, z) ?? 0;
const lugar = (indice: number): { x: number; z: number } => ({
  x: CONSERTOS[indice]?.x ?? 0,
  z: CONSERTOS[indice]?.z ?? 0,
});

interface Efeito {
  atualizar(estado: EstadoDoJogo, segundos: number): void;
}

function jatoDaFonte(cena: Scene): Efeito {
  const { x, z } = lugar(FONTE);
  const F = LIFE.fountain;
  const base = yDoTerreno(x, z) + F.alturaDaBaseEmMetros;
  const jato = new Mesh(
    new ConeGeometry(F.raioDoJatoEmMetros, F.alturaDoJatoEmMetros, 8, 1, true),
    basic(F.cor, 0.45),
  );
  jato.position.set(x, base + F.alturaDoJatoEmMetros / 2, z);
  const pingos = new InstancedMesh(
    new SphereGeometry(F.raioDaQuedaEmMetros, 6, 4),
    basic(F.cor),
    F.pingos,
  );
  pingos.frustumCulled = false;
  jato.visible = false;
  pingos.visible = false;
  cena.add(jato, pingos);
  let relogio = 0;
  return {
    atualizar(estado, segundos) {
      const em = estado.reabertura.consertado[FONTE] === true;
      jato.visible = em;
      pingos.visible = em;
      if (!em) return;
      relogio += segundos;
      const bamboleio = 1 + 0.08 * Math.sin(relogio * 9);
      jato.scale.set(bamboleio, 1, bamboleio);
      for (let i = 0; i < F.pingos; i++) {
        const t = (relogio / F.quedaEmSegundos + i / F.pingos) % 1;
        const raio = F.espalhamentoDaQuedaEmMetros * t;
        const y = base + F.alturaDoJatoEmMetros * 4 * t * (1 - t) + 0.2;
        provisorio.position.set(x + Math.cos(i * 2.4) * raio, y, z + Math.sin(i * 2.4) * raio);
        provisorio.updateMatrix();
        pingos.setMatrixAt(i, provisorio.matrix);
      }
      pingos.instanceMatrix.needsUpdate = true;
    },
  };
}

function carrinhoDaPipoca(cena: Scene): Efeito {
  const { x, z } = lugar(PIPOCA);
  const P = LIFE.pipoca;
  const pecas = new InstancedMesh(new SphereGeometry(P.sizeMeters, 5, 4), basic(P.cor), P.pecas);
  pecas.frustumCulled = false;
  pecas.visible = false;
  cena.add(pecas);
  let relogio = 0;
  return {
    atualizar(estado, segundos) {
      const em = estado.reabertura.consertado[PIPOCA] === true;
      pecas.visible = em;
      if (!em) return;
      relogio += segundos;
      const topo = yDoTerreno(x, z) + P.alturaEmMetros;
      for (let i = 0; i < P.pecas; i++) {
        const t = (relogio / P.pulinhoEmSegundos + i * 0.37) % 1;
        provisorio.position.set(
          x + Math.sin(i * 1.7) * 0.25,
          topo + P.pulinhoEmMetros * 4 * t * (1 - t),
          z + Math.cos(i * 1.7) * 0.25,
        );
        provisorio.updateMatrix();
        pecas.setMatrixAt(i, provisorio.matrix);
      }
      pecas.instanceMatrix.needsUpdate = true;
    },
  };
}

function brilhoDaLampada(cena: Scene): Efeito {
  const { x, z } = lugar(LAMPADA);
  const brilho = new Mesh(
    new SphereGeometry(LIFE.lampada.raioDoBrilhoEmMetros, 10, 8),
    basic(LIFE.lampada.cor, 0.7),
  );
  brilho.position.set(x, yDoTerreno(x, z) + LIFE.lampada.alturaDoBrilhoEmMetros, z);
  brilho.visible = false;
  cena.add(brilho);
  return {
    atualizar(estado) {
      brilho.visible = estado.reabertura.consertado[LAMPADA] === true;
    },
  };
}

function janelasDaLoja(cena: Scene): Efeito {
  const W = LIFE.janela;
  const paineis = LOJAS.map((loja) => {
    const painel = new Mesh(
      new PlaneGeometry(W.larguraEmMetros, W.alturaEmMetros),
      basic(W.cor, W.opacidade),
    );
    const paraFrente = LOJAS.length > 0 ? W.paraFrenteEmMetros : 0;
    painel.position.set(
      loja.x + Math.sin(loja.rotationY) * paraFrente,
      loja.y + W.alturaDoCentroEmMetros,
      loja.z + Math.cos(loja.rotationY) * paraFrente,
    );
    painel.rotation.y = loja.rotationY;
    painel.visible = false;
    cena.add(painel);
    return painel;
  });
  return {
    atualizar(estado) {
      for (const [indice, painel] of paineis.entries())
        painel.visible = estado.terminado || estado.reabertura.shopOpen[indice] === true;
    },
  };
}

interface Estouro {
  x: number;
  y: number;
  z: number;
  esquerda: number;
  segundos: number;
  pecas: number;
}

function papelColorido(
  cena: Scene,
): Efeito & { estouro(x: number, y: number, z: number, festa: boolean): void } {
  const C = LIFE.papelColorido;
  const maximo = C.pecasDaFesta;
  const malha = new InstancedMesh(
    new PlaneGeometry(C.sizeMeters, C.sizeMeters),
    basic(0xffffff),
    maximo,
  );
  malha.frustumCulled = false;
  malha.visible = false;
  for (let i = 0; i < maximo; i++)
    malha.setColorAt(i, tom.setHex(C.cores[i % C.cores.length] ?? 0xffffff));
  cena.add(malha);
  const estouros: Estouro[] = [];
  return {
    estouro(x, y, z, festa) {
      estouros.push({
        x,
        y,
        z,
        esquerda: festa ? C.festaEmSegundos : C.segundos,
        segundos: festa ? C.festaEmSegundos : C.segundos,
        pecas: festa ? C.pecasDaFesta : C.pecas,
      });
    },
    atualizar(_estado, segundos) {
      for (const estouro of estouros) estouro.esquerda -= segundos;
      while (estouros[0] && estouros[0].esquerda <= 0) estouros.shift();
      malha.visible = estouros.length > 0;
      const estouro = estouros[estouros.length - 1];
      if (!estouro) return;
      const t = 1 - estouro.esquerda / estouro.segundos;
      malha.count = estouro.pecas;
      for (let i = 0; i < estouro.pecas; i++) {
        const volta = (t * 2 + i / estouro.pecas) % 1;
        provisorio.position.set(
          estouro.x + Math.sin(i * 1.3) * C.espalhamentoEmMetros,
          estouro.y + C.quedaEmMetros * (1 - volta),
          estouro.z + Math.cos(i * 2.1) * C.espalhamentoEmMetros,
        );
        provisorio.rotation.set(volta * 8 + i, volta * 6, i);
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}

function bandeirinhas(cena: Scene): Efeito {
  const B = LIFE.bandeirinhas;
  const geometria = new BufferGeometry();
  const meio = B.marcaEmMetros / 2;
  geometria.setAttribute(
    'position',
    new Float32BufferAttribute([-meio, 0, 0, meio, 0, 0, 0, -B.marcaEmMetros, 0], 3),
  );
  const total = B.marcas * B.linhas.length;
  const malha = new InstancedMesh(geometria, basic(0xffffff), total);
  malha.frustumCulled = false;
  const textos: number[] = [];
  const alturaEm = (parte: number): number =>
    B.alturaEmMetros - B.caimentoEmMetros * 4 * parte * (1 - parte);
  for (let i = 0; i < total; i++) {
    const linha = B.linhas[Math.floor(i / B.marcas)] ?? B.linhas[0];
    const parte = (i % B.marcas) / (B.marcas - 1);
    const x = linha.x + (parte - 0.5) * linha.vaoEmMetros;
    malha.setColorAt(i, tom.setHex(B.cores[i % B.cores.length] ?? 0xffffff));
    provisorio.position.set(x, alturaEm(parte), linha.z);
    provisorio.rotation.set(0, 0, 0);
    provisorio.updateMatrix();
    malha.setMatrixAt(i, provisorio.matrix);
    // O fio liga cada bandeirinha à seguinte.
    const proximo = (i % B.marcas) + 1;
    if (proximo >= B.marcas) continue;
    const proximaParte = proximo / (B.marcas - 1);
    textos.push(x, alturaEm(parte), linha.z);
    textos.push(
      linha.x + (proximaParte - 0.5) * linha.vaoEmMetros,
      alturaEm(proximaParte),
      linha.z,
    );
  }
  const fio = new BufferGeometry();
  fio.setAttribute('position', new Float32BufferAttribute(textos, 3));
  const fios = new LineSegments(fio, new LineBasicMaterial({ color: B.corDoCordao }));
  const todos = new Group();
  todos.add(malha, fios);
  todos.visible = false;
  cena.add(todos);
  return {
    atualizar(estado) {
      todos.visible = estado.terminado || estado.reabertura.shopOpen.every(Boolean);
    },
  };
}

export interface VidaDaPraca {
  atualizar(estado: EstadoDoJogo, segundos: number): void;
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
}

/** O que dá vida à praça depois de cada conserto e de cada loja aberta. */
export function criarVidaDaPraca(cena: Scene, modelos: AcervoDeModelos): VidaDaPraca {
  const papel = papelColorido(cena);
  const efeitos: Efeito[] = [
    jatoDaFonte(cena),
    carrinhoDaPipoca(cena),
    brilhoDaLampada(cena),
    janelasDaLoja(cena),
    bandeirinhas(cena),
    ...criarCenarioDaPraca(cena, modelos),
    papel,
  ];
  return {
    atualizar(estado, segundos) {
      for (const efeito of efeitos) efeito.atualizar(estado, segundos);
    },
    reagir(evento, estado) {
      if (evento.type === 'regiaoAberta') {
        // Papel colorido no portão que acabou de abrir.
        const portal = PORTAIS_DA_PRACA.find((item) => item.to === evento.regiao);
        if (portal) papel.estouro(portal.x, 2.5, portal.z, true);
        return;
      }
      if (evento.type !== 'lojaAberta') return;
      const loja = LOJAS[evento.indice];
      if (!loja) return;
      papel.estouro(loja.x, loja.y + 2.5, loja.z + 1, false);
      if (estado.reabertura.shopOpen.every(Boolean)) {
        const fonte = lugar(FONTE);
        // Cai do alto até a altura da borda da fonte.
        papel.estouro(fonte.x, 1.2, fonte.z, true);
      }
    },
  };
}
