// Mais vida da praça (lote 9, tópico 165): o café, o cheiro da pipoca, a árvore e o carro.
import { InstancedMesh, MeshBasicMaterial, Object3D, type Scene, SphereGeometry } from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { CONSERTOS } from '#configuracao/reabertura/consertos';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const TERRENO = dadosDaRegiao('plaza').terreno;
const CAFE = 1;
const PIPOCA = 2;
const CANTEIRO = 3;
const PONTO_DE_ONIBUS = 5;
const provisorio = new Object3D();

const plano = (hex: number, opacidade = 1): MeshBasicMaterial =>
  new MeshBasicMaterial({
    color: hex,
    transparent: opacidade < 1,
    opacity: opacidade,
    depthWrite: false,
  });
const yDoTerreno = (x: number, z: number): number => TERRENO.alturaEm(x, z) ?? 0;
const ponto = (indice: number): { x: number; z: number } => ({
  x: CONSERTOS[indice]?.x ?? 0,
  z: CONSERTOS[indice]?.z ?? 0,
});

export interface Cenario {
  atualizar(estado: EstadoDoJogo, segundos: number): void;
}

type Baforada = typeof LIFE.cafe | typeof LIFE.cheiro;

/** Fumacinha que sobe: o vapor do café e o cheiro da pipoca. */
function vapor(cena: Scene, conserto: number, P: Baforada): Cenario {
  const { x, z } = ponto(conserto);
  const baforadas = new InstancedMesh(
    new SphereGeometry(P.sizeMeters, 6, 4),
    plano(P.cor, P.opacidade),
    P.baforadas,
  );
  baforadas.frustumCulled = false;
  baforadas.visible = false;
  cena.add(baforadas);
  let relogio = 0;
  return {
    atualizar(estado, segundos) {
      const em = estado.reabertura.consertado[conserto] === true;
      baforadas.visible = em;
      if (!em) return;
      relogio += segundos;
      const base = yDoTerreno(x, z) + P.alturaEmMetros;
      for (let i = 0; i < P.baforadas; i++) {
        const t = (relogio / P.subidaEmSegundos + i / P.baforadas) % 1;
        provisorio.position.set(
          x + Math.sin(i * 2.3 + relogio) * P.passeioEmMetros,
          base + P.subidaEmMetros * t,
          z + Math.cos(i * 1.9) * P.passeioEmMetros,
        );
        provisorio.scale.setScalar(1 + t);
        provisorio.updateMatrix();
        baforadas.setMatrixAt(i, provisorio.matrix);
      }
      baforadas.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A árvore do canteiro cresce logo depois do plantio, na frente da pessoa. */
function arvoreCrescendo(cena: Scene, modelos: AcervoDeModelos): Cenario {
  const { x, z } = ponto(CANTEIRO);
  const S = LIFE.muda;
  const arvore = modelos.pegarModeloDaLuz('tree').clone();
  arvore.position.set(x, yDoTerreno(x, z) + S.baseEmMetros, z);
  arvore.visible = false;
  cena.add(arvore);
  let crescido: number | null = null;
  return {
    atualizar(estado, segundos) {
      const em = estado.reabertura.consertado[CANTEIRO] === true;
      arvore.visible = em;
      // Numa partida carregada ela já está grande.
      if (crescido === null) crescido = em ? S.crescimentoEmSegundos : 0;
      else crescido = em ? Math.min(S.crescimentoEmSegundos, crescido + segundos) : 0;
      const t = crescido / S.crescimentoEmSegundos;
      arvore.scale.setScalar(S.escalaCheia * (S.parteInicial + (1 - S.parteInicial) * t * (2 - t)));
    },
  };
}

/** Um carro passa pelo ponto consertado logo depois do conserto e a cada poucos minutos. */
function carroPassando(cena: Scene, modelos: AcervoDeModelos): Cenario {
  const { z } = ponto(PONTO_DE_ONIBUS);
  const C = LIFE.carro;
  const carro = modelos.pegarModeloDaLuz('car').clone();
  // Passa na frente do ponto, andando para -x.
  carro.rotation.y = -Math.PI / 2;
  carro.visible = false;
  cena.add(carro);
  let relogio = 0;
  return {
    atualizar(estado, segundos) {
      if (estado.reabertura.consertado[PONTO_DE_ONIBUS] !== true) {
        carro.visible = false;
        relogio = 0;
        return;
      }
      relogio += segundos;
      const t = (relogio % C.intervaloEmSegundos) / C.direcaoEmSegundos;
      carro.visible = t < 1;
      const lugar = C.deX + (C.paraX - C.deX) * t;
      carro.position.set(lugar, yDoTerreno(lugar, z + C.pistaEmMetros), z + C.pistaEmMetros);
    },
  };
}

export function criarCenarioDaPraca(cena: Scene, modelos: AcervoDeModelos): Cenario[] {
  return [
    vapor(cena, CAFE, LIFE.cafe),
    vapor(cena, PIPOCA, LIFE.cheiro),
    arvoreCrescendo(cena, modelos),
    carroPassando(cena, modelos),
  ];
}
