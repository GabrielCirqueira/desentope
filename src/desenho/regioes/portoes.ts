// Os dois portões da praça: esconde o prédio atrás de cada grade sem mexer no
// mapa gravado, monta a entrada de 6 m com paredes, chão, fachada ao fundo e 3 peças da região,
// e gira a grade na dobradiça com os cones saltando ao abrir.
import { Group, type Object3D, type Scene } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { LOJAS } from '#configuracao/reabertura/lojas';
import {
  CENA_DO_PORTAL,
  FIM_DA_RUA,
  type PecaDoPortal,
} from '#configuracao/regioes/cenario-do-portao';
import { BASE_DA_PRACA, type Mapa } from '#configuracao/regioes/mapa';
import { PORTAIS_DA_PRACA, type Portal } from '#configuracao/regioes/portoes';
import { DESENHO_DO_PORTAL as VIEW } from '#configuracao/regioes/portoes-na-tela';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarBrilhoDoPortao } from '#desenho/regioes/brilho-do-portao';
import { acrescentarJuntado } from '#desenho/regioes/juntar-pecas';
import { criarPlacaDoPortao } from '#desenho/regioes/placa-do-portao';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { etapaDoPortao } from '#regras/regioes/portoes';

const TERRENO = dadosDaRegiao('plaza').terreno;

interface EstadoDoPortal {
  dobradica: Object3D;
  cones: Object3D[];
  /** 0 fechada a 1 aberta. */
  aberto: number;
  /** Segundos desde que abriu; -1 = ainda fechada. */
  pulo: number;
}

const copiar = (modelos: AcervoDeModelos, nome: NomeDoModelo): Object3D =>
  modelos.pegarModeloDaLuz(nome).clone();

const aproximar = (valor: number, alvo: number, passo: number): number =>
  valor + Math.sign(alvo - valor) * Math.min(Math.abs(alvo - valor), passo);

export function coordenadaDaParede(portal: Portal): { x: number; z: number } {
  return {
    x: Math.round(portal.x + Math.sin(portal.rotationY) * CENA_DO_PORTAL.desvioDaParedeEmMetros),
    z: Math.round(portal.z + Math.cos(portal.rotationY) * CENA_DO_PORTAL.desvioDaParedeEmMetros),
  };
}

type Parede = { x: number; z: number };

/** A coluna de prédio comum (nunca uma loja) que sai do desenho para abrir o vão. */
export function itensNaParede(mapa: Mapa, parede: Parede): Mapa['items'] {
  return mapa.items.filter(
    (item) =>
      item.model.startsWith('building-') &&
      item.position[0] === parede.x &&
      item.position[2] === parede.z,
  );
}

/** Os módulos de fachada comum atrás de cada portão da praça. */
export function itensEscondidosDoPortal(): Mapa['items'] {
  return PORTAIS_DA_PRACA.flatMap((portal) => {
    const parede = coordenadaDaParede(portal);
    const ehLoja = LOJAS.some((loja) => loja.x === parede.x && loja.z === parede.z);
    return ehLoja ? [] : itensNaParede(BASE_DA_PRACA, parede);
  });
}

/** Todos os modelos leves usados pelos portões e pelos cenários de 6 m atrás deles. */
export function pegarModelosDoPortal(): NomeDoModelo[] {
  const nomes = new Set<NomeDoModelo>(['fence-gate', 'cone', 'building-a-blank', FIM_DA_RUA.model]);
  for (const regiao of Object.values(CENA_DO_PORTAL.regioes)) {
    if (!regiao) continue;
    for (const peca of [...regiao.chaos, ...regiao.fachadaDoFundo, ...regiao.pecas]) {
      nomes.add(peca.model);
    }
  }
  return [...nomes];
}

function acrescentarPeca(pai: Object3D, modelos: AcervoDeModelos, peca: PecaDoPortal): void {
  const objeto = copiar(modelos, peca.model);
  objeto.position.set(peca.x, peca.y, peca.z);
  objeto.rotation.y = peca.rotationY;
  pai.add(objeto);
}

/** Monta a entrada de 6 m atrás do portão: chão, paredes dos dois lados, fachada e peças. */
export function montarFundo(
  cena: Object3D,
  modelos: AcervoDeModelos,
  portal: Portal,
  y: number,
): void {
  const regiao = CENA_DO_PORTAL.regioes[portal.to as keyof typeof CENA_DO_PORTAL.regioes];
  if (!regiao) return;
  const parede = coordenadaDaParede(portal);
  const entrada = new Group();
  entrada.position.set(parede.x, y, parede.z);
  entrada.rotation.y = portal.rotationY;
  // Na fachada em relevo dos detalhados, a ponta da parede do lado apareceria em manchas no vizinho.
  const recuo = modelos.cenarioDePertoEmMetros > 0 ? CENA_DO_PORTAL.recuoDaParedeEmMetros : 0;
  for (const lado of CENA_DO_PORTAL.paredesDoLado) {
    for (const altura of lado.alturas) {
      acrescentarPeca(entrada, modelos, {
        model: 'building-a-blank',
        x: lado.x,
        y: altura,
        z: lado.z + recuo,
        rotationY: lado.rotationY,
      });
    }
  }
  for (const peca of [...regiao.chaos, ...regiao.fachadaDoFundo, ...regiao.pecas]) {
    acrescentarPeca(entrada, modelos, peca);
  }
  acrescentarJuntado(cena, entrada);
}

/** A grade gira na dobradiça até abrir e, na hora em que abre, os cones saltam uma vez. */
function animar(
  portal: EstadoDoPortal,
  yDoGiro: number,
  aberto: boolean,
  assentado: boolean,
  dt: number,
): void {
  if (assentado && aberto) {
    portal.aberto = 1;
    portal.pulo = VIEW.puloDoConeEmSegundos;
  }
  if (aberto && portal.pulo < 0) portal.pulo = 0;
  portal.aberto = aproximar(portal.aberto, aberto ? 1 : 0, dt / VIEW.abertoEmSegundos);
  portal.dobradica.rotation.y = yDoGiro + portal.aberto * VIEW.anguloAberto;
  const pulando = portal.pulo >= 0 && portal.pulo < VIEW.puloDoConeEmSegundos;
  if (pulando) portal.pulo += dt;
  const arco = pulando ? Math.sin((portal.pulo / VIEW.puloDoConeEmSegundos) * Math.PI) : 0;
  const elevacao = arco * VIEW.puloDoConeEmMetros;
  for (const [indice, cone] of portal.cones.entries()) {
    const terreno = TERRENO.alturaEm(cone.position.x, cone.position.z) ?? 0;
    cone.position.y = terreno + elevacao;
    cone.rotation.z = (indice === 0 ? -1 : 1) * arco * CENA_DO_PORTAL.inclinacaoDoConeEmRadianos;
  }
}

export function criarPortais(cena: Scene, modelos: AcervoDeModelos) {
  const rua = new Group();
  acrescentarPeca(rua, modelos, FIM_DA_RUA);
  acrescentarJuntado(cena, rua);
  const brilhar = criarBrilhoDoPortao(cena);
  let primeiro = true;
  const portais = PORTAIS_DA_PRACA.map((portal) => {
    const y = TERRENO.alturaEm(portal.x, portal.z) ?? 0;
    montarFundo(cena, modelos, portal, y);
    criarPlacaDoPortao(cena, portal, y);
    const dobradica = new Group();
    const xDaDobradica = Math.cos(portal.rotationY) * -CENA_DO_PORTAL.dobradicaEmMetros;
    const zDaDobradica = -Math.sin(portal.rotationY) * -CENA_DO_PORTAL.dobradicaEmMetros;
    dobradica.position.set(portal.x + xDaDobradica, y, portal.z + zDaDobradica);
    dobradica.rotation.y = portal.rotationY;
    const portao = copiar(modelos, 'fence-gate');
    portao.position.x = CENA_DO_PORTAL.dobradicaEmMetros;
    dobradica.add(portao);
    cena.add(dobradica);
    const cones = [-1, 1].map((lado) => {
      const cone = copiar(modelos, 'cone');
      // Os cones ficam de cada lado da grade, do lado de dentro da praça.
      const xDoLado = Math.cos(portal.rotationY) * VIEW.ladoDoConeEmMetros * lado;
      const zDoLado = -Math.sin(portal.rotationY) * VIEW.ladoDoConeEmMetros * lado;
      const emX = -Math.sin(portal.rotationY) * VIEW.coneEmEmMetros;
      const emZ = -Math.cos(portal.rotationY) * VIEW.coneEmEmMetros;
      cone.position.set(portal.x + xDoLado + emX, y, portal.z + zDoLado + emZ);
      cena.add(cone);
      return cone;
    });
    return { dobradica, cones, aberto: 0, pulo: -1 } satisfies EstadoDoPortal;
  });
  return {
    atualizar(estado: EstadoDoJogo, dt: number): void {
      brilhar(estado, dt);
      for (const [indice, portal] of portais.entries()) {
        const regras = PORTAIS_DA_PRACA[indice];
        if (regras) {
          animar(
            portal,
            regras.rotationY,
            etapaDoPortao(estado, regras.to) === 'enter',
            primeiro,
            dt,
          );
        }
      }
      primeiro = false;
    },
  };
}
