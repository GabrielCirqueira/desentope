// O gancho fora da mão: a garra voa até o alvo, a corda pende ou estica, e depois tudo volta.
import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { SENSACAO_DA_FERRAMENTA } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { DESENHO_DO_GANCHO } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarCorda } from '#desenho/ferramentas/gancho/corda';
import { dividirGancho } from '#desenho/ferramentas/gancho/partes-do-gancho';
import { criarParDoGancho } from '#desenho/ferramentas/gancho/segunda-corda';
import { alcanceDe, ehAndandoParaTras } from '#regras/ferramentas/comum/gestos';
import { nivelDe, pecasDoGancho } from '#regras/ferramentas/comum/marcos-de-nivel';
import { pegarCentroDoAlvo } from '#regras/lixo/alvos/alvo-na-mira';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const PARA_CIMA = new Vector3(0, 1, 0);
const from = new Vector3();
const fim = new Vector3();
const meta = new Vector3();
const deLado = new Vector3();
const fundo = new Vector3();

/** Onde a garra prende: a face do alvo virada para a pessoa. */
export function ancoraDe(
  estado: EstadoDoJogo,
  camera: PerspectiveCamera,
  paraFora: Vector3,
  indice: number,
): void {
  const alvo = estado.alvos[indice];
  if (!alvo) {
    camera.getWorldDirection(paraFora).multiplyScalar(alcanceDe(estado)).add(camera.position);
    paraFora.y = Math.max(
      paraFora.y,
      dadosDe(estado).terreno.alturaEm(paraFora.x, paraFora.z) ?? estado.jogador.y,
    );
    return;
  }
  pegarCentroDoAlvo(alvo, paraFora);
  fundo.set(camera.position.x - paraFora.x, 0, camera.position.z - paraFora.z).normalize();
  paraFora.addScaledVector(
    fundo,
    RAIO_DO_ALVO_EM_METROS[alvo.tipo] * DESENHO_DO_GANCHO.parteDoSuperficie,
  );
}

export function criarDesenhoDoGancho(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
) {
  const origem = dividirGancho(
    modelos.pegarModelo(SENSACAO_DA_FERRAMENTA.hook.model),
  ).getObjectByName('claw');
  // Uma garra por peça que o gancho prende.
  const garras = Array.from({ length: DESENHO_DO_GANCHO.garrasMaximas }, () => {
    const garra = (origem as Object3D).clone();
    garra.scale.setScalar(DESENHO_DO_GANCHO.escalaDaGarra);
    garra.visible = false;
    cena.add(garra);
    return garra;
  });
  const corda = criarCorda(cena);
  const par = criarParDoGancho(cena, camera, origem as Object3D);
  let folga = 1;
  let tempo = 0;

  /** Quanto falta para a corda esticar: solta no ar, meio frouxa parada, reta recuando. */
  function assentarFolga(estado: EstadoDoJogo, dtEmSegundos: number): void {
    const preso = estado.hook.etapa === 'stuck';
    const desejado = !preso ? 1 : ehAndandoParaTras(estado) ? 0 : DESENHO_DO_GANCHO.emPeFolga;
    folga += (desejado - folga) * (1 - Math.exp(-dtEmSegundos / DESENHO_DO_GANCHO.folgaEmSegundos));
  }

  function desenharCorda(): void {
    deLado.subVectors(fim, from).cross(PARA_CIMA).normalize();
    const ultimo = corda.pontos.length - 1;
    for (const [i, ponto] of corda.pontos.entries()) {
      const s = i / ultimo;
      const barriga = Math.sin(Math.PI * s);
      const onda = Math.sin(
        s * DESENHO_DO_GANCHO.ondas * 2 * Math.PI -
          tempo * DESENHO_DO_GANCHO.ondaEmRadianosPorSegundo,
      );
      const tremor =
        Math.sin(tempo * DESENHO_DO_GANCHO.tremorEmRadianosPorSegundo + s * 9) *
        DESENHO_DO_GANCHO.tremorEmMetros;
      ponto.lerpVectors(from, fim, s);
      ponto.y +=
        barriga * (tremor * (1 - folga) - DESENHO_DO_GANCHO.caimentoDaFolgaEmMetros * folga);
      ponto.addScaledVector(deLado, barriga * onda * DESENHO_DO_GANCHO.ondaDaFolgaEmMetros * folga);
    }
    corda.atualizar();
  }

  /** Lado a lado na ponta da corda, abrindo no voo. O cabo de cada uma aponta para a mão. */
  function colocarGarras(quantidade: number, espalhamento: number): void {
    const perto = corda.pontos[corda.pontos.length - 2] ?? from;
    fundo.subVectors(perto, fim);
    const mira = fundo.lengthSq() > 1e-6;
    if (mira) fundo.normalize();
    for (const [i, garra] of garras.entries()) {
      const lado = (i - (quantidade - 1) / 2) * DESENHO_DO_GANCHO.vaoDaGarraEmMetros * espalhamento;
      garra.position.copy(fim).addScaledVector(deLado, lado);
      if (mira) garra.quaternion.setFromUnitVectors(PARA_CIMA, fundo);
    }
  }

  function mostrarGarras(estado: EstadoDoJogo, paraFora: boolean): number {
    const quantidade = Math.min(garras.length, pecasDoGancho(nivelDe(estado, 'hook')));
    for (const [i, garra] of garras.entries()) garra.visible = paraFora && i < quantidade;
    return quantidade;
  }

  return {
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const { etapa, segundos } = estado.hook;
      const paraFora = etapa !== 'idle' && estado.ferramentas.segurado === 'hook';
      const quantidade = mostrarGarras(estado, paraFora);
      corda.definirVisivel(paraFora);
      const naMao = ferramenta.parte('claw');
      if (naMao) naMao.visible = !paraFora;
      if (!paraFora) {
        par.esconder();
        return;
      }
      tempo += dtEmSegundos;
      camera.updateMatrixWorld();
      const [x, y, z] = DESENHO_DO_GANCHO.pontaDaVara;
      camera.localToWorld(from.set(x, y, z));
      // Voltando, sai de onde estava preso, mesmo que o alvo já tenha ido embora.
      if (etapa !== 'returning') ancoraDe(estado, camera, meta, estado.hook.alvo);
      const t = Math.min(1, segundos / GESTOS.hook.vooEmSegundos);
      fim.lerpVectors(from, meta, etapa === 'flying' ? t : etapa === 'returning' ? 1 - t : 1);
      assentarFolga(estado, dtEmSegundos);
      desenharCorda();
      colocarGarras(quantidade, etapa === 'flying' ? t : 1);
      par.atualizar(estado, from);
    },
  };
}
