// O objeto quebrado que vira inteiro.

import { Group, type Object3D, type Scene } from 'three';
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { CONSERTO, CONSERTOS } from '#configuracao/reabertura/consertos';
import { DESENHO_DA_REABERTURA as VIEW } from '#configuracao/regioes/portoes-na-tela';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

/** Estas peças só existem na praça. */
const TERRENO = dadosDaRegiao('plaza').terreno;

export interface Lugar {
  grupo: Object3D;
}

export function por(objeto: Object3D, x: number, y: number, z: number, yDoGiro: number): Object3D {
  objeto.position.set(x, y, z);
  objeto.rotation.y = yDoGiro;
  return objeto;
}

export const copiar = (modelos: AcervoDeModelos, nome: NomeDoModelo): Object3D =>
  modelos.pegarModeloDaLuz(nome).clone();

interface DesenhoDoConserto extends Lugar {
  quebrado: Object3D;
  inteiro: Object3D;
  /** Segundos da troca, de 0 até a duração dela; -1 = ainda não começou. */
  troca: number;
  done: boolean;
}

export function montarConsertos(cena: Scene, modelos: AcervoDeModelos): DesenhoDoConserto[] {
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

/** A peça nova desce sobre a quebrada, um tanto a cada batida, enquanto o E está segurado. */
function encaixar({ inteiro }: DesenhoDoConserto, seguradaEmSegundos: number): void {
  let descida = 0;
  for (const batida of CONSERTO.encaixeEmSegundos) {
    const parte = (seguradaEmSegundos - batida) / CONSERTO.descidaEmSegundos;
    descida += Math.max(0, Math.min(1, parte)) / CONSERTO.encaixeEmSegundos.length;
  }
  inteiro.visible = seguradaEmSegundos > 0;
  inteiro.position.y = (1 - descida) * CONSERTO.alturaDaPecaEmMetros;
}

export function mostrarConserto(
  desenho: DesenhoDoConserto,
  pronto: boolean,
  seguradaEmSegundos: number,
  dt: number,
): void {
  if (pronto && !desenho.done) {
    desenho.done = true;
    // Encaixada na mão, a peça já está no lugar: só a quebrada sai.
    const encaixada = desenho.inteiro.visible;
    desenho.inteiro.position.y = 0;
    desenho.quebrado.visible = !encaixada;
    desenho.troca = encaixada ? -2 : 0;
  }
  if (!desenho.done) encaixar(desenho, seguradaEmSegundos);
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

export function assentarConserto(desenho: DesenhoDoConserto, pronto: boolean): void {
  if (!pronto) return;
  // Partida aberta com o conserto já feito: sem animação.
  desenho.done = true;
  desenho.quebrado.visible = false;
  desenho.inteiro.visible = true;
  desenho.troca = -2;
}
