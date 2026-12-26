// O final do bueiro na tela: tampão rachando e água descendo.
import { type Object3D, type Scene, Vector3 } from 'three';
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { lancarSombras } from '#desenho/cena/objeto-parado';
import type { EstadoDoJogo } from '#regras/partida/estado';

interface Parte {
  objeto: Object3D;
  casa: Vector3;
  /** Para onde o pedaço se abre e voa. */
  paraFora: Vector3;
}

function criarPartes(tampao: Object3D): Parte[] {
  return tampao.children.map((objeto, indice) => {
    const paraFora = new Vector3(objeto.position.x, 0, objeto.position.z);
    // O bloco do meio não tem lado: ganha um pela ordem.
    if (paraFora.lengthSq() < 0.01) paraFora.set(Math.cos(indice * 2.4), 0, Math.sin(indice * 2.4));
    return { objeto, casa: objeto.position.clone(), paraFora: paraFora.normalize() };
  });
}

/** Três estágios de rachadura: os pedaços se abrem um pouco mais a cada um. */
function rachar(tampao: Object3D, partes: Parte[], progresso: number, tempo: number): void {
  const etapa = Math.floor(progresso * DESENHO_DO_FINAL.etapasDaRachadura);
  tampao.position.x =
    DESENHO_DO_FINAL.center.x + Math.sin(tempo * 50) * DESENHO_DO_FINAL.tremorEmMetros * progresso;
  for (const { objeto, casa, paraFora } of partes) {
    objeto.position.copy(casa).addScaledVector(paraFora, etapa * DESENHO_DO_FINAL.divisaoEmMetros);
    const inclinacao = etapa * DESENHO_DO_FINAL.divisaoEmRadianos;
    objeto.rotation.set(paraFora.z * inclinacao, 0, -paraFora.x * inclinacao);
  }
}

/** Cada pedaço salta numa curva calculada, sem física. */
function estouro(partes: Parte[], progresso: number): void {
  const { estouroParaForaEmMetros, estouroParaCimaEmMetros, rodopioDoEstouroEmRadianos } =
    DESENHO_DO_FINAL;
  for (const { objeto, casa, paraFora } of partes) {
    objeto.position.copy(casa).addScaledVector(paraFora, progresso * estouroParaForaEmMetros);
    objeto.position.y += 4 * progresso * (1 - progresso) * estouroParaCimaEmMetros;
    objeto.rotation.set(
      paraFora.z * progresso * rodopioDoEstouroEmRadianos,
      0,
      -paraFora.x * progresso * rodopioDoEstouroEmRadianos,
    );
  }
}

export function criarDesenhoDoFinal(cena: Scene, modelos: AcervoDeModelos) {
  const tampao = modelos.pegarModelo('final-plug').clone();
  lancarSombras(tampao);
  tampao.visible = false;
  tampao.position.set(DESENHO_DO_FINAL.center.x, 0, DESENHO_DO_FINAL.center.z);
  cena.add(tampao);
  const partes = criarPartes(tampao);
  let tempo = 0;

  return {
    atualizar({ finale: final }: EstadoDoJogo, dtEmSegundos: number): void {
      tempo += dtEmSegundos;
      const { etapa, segundos } = final;
      const voando = etapa === 'draining' && segundos < DESENHO_DO_FINAL.estouroEmSegundos;
      tampao.visible = etapa === 'plug' || voando;
      if (etapa === 'plug') rachar(tampao, partes, segundos / FINAL.seguradaEmSegundos, tempo);
      else if (voando) estouro(partes, segundos / DESENHO_DO_FINAL.estouroEmSegundos);
    },
  };
}
