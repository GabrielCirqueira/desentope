// A fachada das lojas, fechada e aberta.

import { Group, Mesh, type Object3D, type Scene } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { LOJA, LOJAS } from '#configuracao/reabertura/lojas';
import { criarLote, loteRepetido } from '#desenho/cena/instancias/pecas-em-lote';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { copiar, type Lugar, por } from '#desenho/reabertura/consertos-na-cena';
import { itensDaFachadaDaLoja } from '#desenho/reabertura/itens-da-reabertura';
import type { criarLojasAbertas, LojaAberta } from '#desenho/reabertura/loja-aberta';
import {
  atualizarPortaDaLoja,
  criarPortaDaLoja,
  type PortaDaLoja,
} from '#desenho/reabertura/porta-da-loja';
import type { EstadoDoJogo } from '#regras/partida/estado';

interface DesenhoDaLoja extends Lugar {
  fachada: Object3D;
  aberto: Object3D;
  porta: PortaDaLoja;
  vida: LojaAberta;
}

export function montarLojas(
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

export function atualizarLoja(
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

/** Cada tipo de peça das portas fechadas vira uma chamada de desenho para as 8 lojas. */
export function portasDoLote(cena: Scene, lojas: readonly DesenhoDaLoja[]) {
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
