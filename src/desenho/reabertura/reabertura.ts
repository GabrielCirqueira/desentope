// Consertos e lojas na tela.
import { Group, Mesh, type Object3D, type Scene } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { CONSERTO, CONSERTOS } from '#configuracao/reabertura/consertos';
import { LOJA, LOJAS } from '#configuracao/reabertura/lojas';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { DESENHO_DA_REABERTURA as VIEW } from '#configuracao/regioes/portoes-na-tela';
import { criarLote, loteRepetido } from '#desenho/cena/instancias/pecas-em-lote';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarMoradores, pegarModelosDoMorador } from '#desenho/moradores/moradores';
import { criarVidaDaPraca } from '#desenho/praca/praca-viva';
import { criarLojasAbertas, type LojaAberta } from '#desenho/reabertura/loja-aberta';
import {
  atualizarPortaDaLoja,
  criarPortaDaLoja,
  type PortaDaLoja,
} from '#desenho/reabertura/porta-da-loja';
import { acrescentarMapa } from '#desenho/regioes/mapa';
import {
  criarPortais,
  itensEscondidosDoPortal,
  pegarModelosDoPortal,
} from '#desenho/regioes/portoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Estas peças só existem na praça. */
const TERRENO = dadosDaRegiao('plaza').terreno;

/** Os modelos que este desenho pede, para a carga da abertura. */
export function pegarModelosDaReabertura(): NomeDoModelo[] {
  return [
    'shop-closed',
    'fence-gate',
    'cone',
    'wheelbarrow',
    ...pegarModelosDoMorador(),
    ...CONSERTOS.flatMap((conserto) => [conserto.quebrado, conserto.inteiro]),
    'tree',
    'car',
    'man',
    'grandma',
    'kid',
    ...LOJAS.map((loja) => loja.aberto),
    ...pegarModelosDoPortal(),
  ];
}

/** As fachadas do mapa que viram peças soltas, para o mapa não as juntar nos blocos. */
export function itensDaFachadaDaLoja(): typeof BASE_DA_PRACA.items {
  return LOJAS.flatMap((loja) =>
    BASE_DA_PRACA.items.filter(
      (item) =>
        item.model.includes('building-shop') &&
        item.position[0] === loja.x &&
        item.position[2] === loja.z,
    ),
  );
}

interface Lugar {
  grupo: Object3D;
}

function por(objeto: Object3D, x: number, y: number, z: number, yDoGiro: number): Object3D {
  objeto.position.set(x, y, z);
  objeto.rotation.y = yDoGiro;
  return objeto;
}

const copiar = (modelos: AcervoDeModelos, nome: NomeDoModelo): Object3D =>
  modelos.pegarModeloDaLuz(nome).clone();

interface DesenhoDoConserto extends Lugar {
  quebrado: Object3D;
  inteiro: Object3D;
  /** Segundos da troca, de 0 a `swapSeconds`; -1 = ainda não começou. */
  troca: number;
  done: boolean;
}

interface DesenhoDaLoja extends Lugar {
  fachada: Object3D;
  aberto: Object3D;
  porta: PortaDaLoja;
  vida: LojaAberta;
}

function montarConsertos(cena: Scene, modelos: AcervoDeModelos): DesenhoDoConserto[] {
  return CONSERTOS.map((regras) => {
    const y = TERRENO.alturaEm(regras.x, regras.z) ?? 0;
    const grupo = por(new Group(), regras.x, y, regras.z, regras.rotationY);
    const quebrado = copiar(modelos, regras.quebrado);
    const inteiro = copiar(modelos, regras.inteiro);
    inteiro.visible = false;
    grupo.add(quebrado, inteiro);
    cena.add(grupo);
    return { grupo, quebrado, inteiro, troca: -1, done: false };
  });
}

function montarLojas(
  cena: Scene,
  modelos: AcervoDeModelos,
  lojasAbertas: ReturnType<typeof criarLojasAbertas>,
): DesenhoDaLoja[] {
  const fachadas = itensDaFachadaDaLoja();
  return LOJAS.map((regras, indice) => {
    const grupo = por(new Group(), regras.x, regras.y, regras.z, regras.rotationY);
    const item = fachadas[indice];
    const fachada = copiar(
      modelos,
      (item?.model.replace(/^kit\//, '') ?? 'building-shop-blue') as NomeDoModelo,
    );
    const fechado = copiar(modelos, 'shop-closed');
    const aberto = copiar(modelos, regras.aberto);
    aberto.visible = false;
    grupo.add(fachada, fechado, aberto);
    cena.add(grupo);
    const vida = lojasAbertas.montar(grupo, indice);
    return { grupo, fachada, aberto, porta: criarPortaDaLoja(fechado), vida };
  });
}

function mostrarConserto(desenho: DesenhoDoConserto, pronto: boolean, dt: number): void {
  if (pronto && !desenho.done) {
    desenho.done = true;
    desenho.troca = 0;
  }
  if (desenho.troca < 0) return;
  desenho.troca += dt;
  const t = Math.min(1, desenho.troca / CONSERTO.trocaEmSegundos);
  const tremor = (1 - t) * Math.sin(desenho.troca * 90) * VIEW.tremorEmMetros;
  desenho.quebrado.position.x = tremor;
  desenho.quebrado.scale.setScalar(1 - (1 - VIEW.escalaDoFimQuebrado) * t);
  desenho.quebrado.visible = t < 1;
  desenho.inteiro.visible = t > 0.3;
  const k = Math.max(0, (t - 0.3) / 0.7);
  const escala =
    VIEW.escalaDoComecoInteiro +
    (VIEW.escalaDoPassarDoPontoInteiro - VIEW.escalaDoComecoInteiro) * Math.sin(k * Math.PI * 0.5);
  desenho.inteiro.scale.setScalar(k < 1 ? escala : 1);
  if (t >= 1) desenho.troca = -2;
}

function assentarConserto(desenho: DesenhoDoConserto, pronto: boolean): void {
  if (!pronto) return;
  // Partida aberta com o conserto já feito: sem animação.
  desenho.done = true;
  desenho.quebrado.visible = false;
  desenho.inteiro.visible = true;
  desenho.troca = -2;
}

function atualizarLoja(
  desenho: DesenhoDaLoja,
  estado: EstadoDoJogo,
  indice: number,
  assentado: boolean,
  dt: number,
): void {
  const reabertura = estado.reabertura;
  const aberto = reabertura.shopOpen[indice] === true;
  const tabuas = aberto ? LOJA.tabuas : (reabertura.tabuasDaLoja[indice] ?? 0);
  const segurando = reabertura.tipoDaSegurada === 'shop' && reabertura.indiceDaSegurada === indice;
  desenho.fachada.visible = !aberto && tabuas < LOJA.tabuas;
  desenho.aberto.visible = aberto || tabuas >= LOJA.tabuas;
  const subindo = tabuas >= LOJA.tabuas && segurando;
  const subida = aberto
    ? 1
    : subindo
      ? Math.min(1, reabertura.seguradaEmSegundos / LOJA.portaDeEnrolarEmSegundos)
      : 0;
  atualizarPortaDaLoja(desenho.porta, tabuas, subida, assentado, dt);
}

/** O mapa da praça, sem as 8 fachadas que viram loja, mais as peças soltas dos consertos e portas. */
export function acrescentarPraca(cena: Scene, modelos: AcervoDeModelos): DesenhoDaReabertura {
  acrescentarMapa(
    cena,
    modelos,
    BASE_DA_PRACA,
    new Set([...itensDaFachadaDaLoja(), ...itensEscondidosDoPortal()]),
  );
  const reabertura = criarReabertura(cena, modelos);
  const moradores = criarMoradores(cena, modelos);
  const vida = criarVidaDaPraca(cena, modelos);
  const portais = criarPortais(cena, modelos);
  return {
    atualizar(estado, dt) {
      reabertura.atualizar(estado, dt);
      moradores.atualizar(estado, dt);
      vida.atualizar(estado, dt);
      portais.atualizar(estado, dt);
    },
    reagir(evento, estado) {
      vida.reagir(evento, estado);
      moradores.reagir(evento);
    },
  };
}

export interface DesenhoDaReabertura {
  atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void;
  reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void;
}

/** Cada tipo de peça das portas fechadas vira uma chamada de desenho para as 8 lojas. */
function portasDoLote(cena: Scene, lojas: readonly DesenhoDaLoja[]) {
  const nomes = ['plank-1', 'plank-2', 'plank-3', 'poster', 'mud', 'shutter'];
  const solto = nomes.map((nome) => {
    const partes = lojas.map((loja) => loja.porta.fechado.getObjectByName(nome));
    return criarLote(
      cena,
      partes.filter((parte): parte is Mesh => parte instanceof Mesh),
    );
  });
  // Depois das soltas: o que se repete nas fachadas, nos batentes e nas lojas abertas.
  return [
    ...solto,
    ...loteRepetido(
      cena,
      lojas.map((loja) => loja.grupo),
    ),
  ];
}

/** Os 8 consertos e as 8 portas de loja: peças soltas, fora dos blocos juntados do mapa. */
export function criarReabertura(cena: Scene, modelos: AcervoDeModelos): DesenhoDaReabertura {
  const consertos = montarConsertos(cena, modelos);
  const lojasAbertas = criarLojasAbertas(modelos);
  const lojas = montarLojas(cena, modelos, lojasAbertas);
  const lotes = portasDoLote(cena, lojas);
  let primeiro = true;
  return {
    atualizar(estado, dt) {
      for (const [indice, desenho] of consertos.entries()) {
        const pronto = estado.reabertura.consertado[indice] === true;
        // Na primeira vez o que já estava feito aparece pronto, sem a animação.
        if (primeiro) assentarConserto(desenho, pronto);
        mostrarConserto(desenho, pronto, dt);
      }
      lojasAbertas.passo(dt);
      for (const [indice, desenho] of lojas.entries()) {
        atualizarLoja(desenho, estado, indice, primeiro, dt);
        const aluguel = estado.reabertura.aluguelEmSegundos[indice] ?? 0;
        lojasAbertas.atualizar(desenho.vida, estado.reabertura.shopOpen[indice] === true, aluguel);
      }
      primeiro = false;
      for (const lote of lotes) lote.atualizar();
    },
    reagir() {},
  };
}
