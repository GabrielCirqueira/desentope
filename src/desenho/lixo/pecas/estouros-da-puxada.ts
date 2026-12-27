// O estouro de poeira, lascas e gotas a cada peça tirada.
import { Vector3 } from 'three';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { pegarMaterial } from '#configuracao/lixo/materiais';
import { QUEDA_DO_MONTE } from '#configuracao/lixo/queda-do-monte';
import { type IdDoMaterial, MATERIAIS } from '#configuracao/lixo/resistencia';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { Particulas } from '#desenho/efeitos/particulas';
import type { criarTremorDaCamera } from '#desenho/jogador/tremor-da-camera';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O último ponto usado. É um só para as puxadas e os estouros. */
export const ponto = new Vector3();

/** O estouro sai da altura do meio do monte. */
const ALTURA_DO_ESTOURO_EM_METROS = 0.5;

/** Material real do alvo ou da área na região atual, convertido para o índice de `LAYERS`. */
export function idDoMaterialDe(estado: EstadoDoJogo, area: number, alvo?: Alvo): IdDoMaterial {
  return alvo?.material ?? dadosDe(estado).areas[area]?.id ?? AREAS[area]?.id ?? 'leaves';
}

export const indiceDaAreaDe = (id: IdDoMaterial): number =>
  Math.max(
    0,
    MATERIAIS.findIndex((area) => area.id === id),
  );

export function mirarCor(estado: EstadoDoJogo | null): number {
  const matId = estado
    ? idDoMaterialDe(estado, estado.indiceDaArea, estado.alvos[estado.alvoDaMira])
    : MATERIAIS[0]?.id;
  return pegarMaterial(matId).particula.cor;
}

/** Levas marcadas para cair ao mesmo tempo. */
const QUEDAS_NA_FILA = 8;

type Derrubar = (alvo: Alvo, material: IdDoMaterial, leva: number, desabou: boolean) => void;

/** As levas que esperam o tremor do monte acabar para cair. A reserva é fixa. */
function criarFilaDeQuedas(derrubar: Derrubar) {
  const fila = Array.from({ length: QUEDAS_NA_FILA }, () => ({
    segundos: 0,
    alvo: null as Alvo | null,
    material: 'leaves' as IdDoMaterial,
    leva: 0,
    desabou: false,
  }));
  let proximo = 0;
  return {
    marcar(alvo: Alvo, material: IdDoMaterial, leva: number, desabou: boolean): void {
      const queda = fila[proximo];
      proximo = (proximo + 1) % fila.length;
      if (!queda) return;
      queda.segundos = QUEDA_DO_MONTE.avisoDaQuedaEmSegundos;
      queda.alvo = alvo;
      queda.material = material;
      queda.leva = leva;
      queda.desabou = desabou;
    },
    atualizar(dtEmSegundos: number): void {
      for (const queda of fila) {
        if (!queda.alvo) continue;
        queda.segundos -= dtEmSegundos;
        if (queda.segundos > 0) continue;
        derrubar(queda.alvo, queda.material, queda.leva, queda.desabou);
        queda.alvo = null;
      }
    },
  };
}

/** Os estouros de alvo: acabou, ou uma leva do monte caiu. */
export function criarEstouros(
  particulas: Particulas,
  faiscas: Particulas,
  tremor: ReturnType<typeof criarTremorDaCamera>,
) {
  /** O monte que acaba estoura (partículas do material e um tranco); a sujeira solta um brilho. */
  function limpoEm(estado: EstadoDoJogo, indice: number): void {
    const alvo = estado.alvos[indice];
    if (alvo?.tipo === 'pile') {
      const { particula, brilhos } = pegarMaterial(idDoMaterialDe(estado, alvo.area, alvo));
      ponto.set(alvo.x, alvo.y + ALTURA_DO_ESTOURO_EM_METROS, alvo.z);
      (brilhos ? faiscas : particulas).avisar(ponto, SENSACAO.pile.particulasDoEstouro, particula);
      tremor.empurrar();
    } else if (alvo?.tipo === 'drain') {
      ponto.set(alvo.x, alvo.y + SENSACAO.drain.alturaDoEstouroEmMetros, alvo.z);
      particulas.avisar(ponto, SENSACAO.drain.particulasDoEstouro, SENSACAO.lavagem.espuma);
      tremor.empurrar();
    } else if (alvo?.tipo === 'dirt') {
      ponto.set(alvo.x, alvo.y + SENSACAO.lavagem.alturaDoBrilhoEmMetros, alvo.z);
      faiscas.avisar(ponto, SENSACAO.lavagem.particulasDoBrilho, SENSACAO.lavagem.brilho);
    }
  }

  /** A sujeira que espirra em cada tranco do ralo. */
  function respingarRalo(estado: EstadoDoJogo, indice: number, passo: number): void {
    const alvo = estado.alvos[indice];
    const quantos = SENSACAO.drain.respingos[passo - 1];
    if (!alvo || !quantos) return;
    ponto.set(alvo.x, alvo.y + SENSACAO.drain.alturaDoEstouroEmMetros, alvo.z);
    particulas.avisar(ponto, quantos, pegarMaterial('mud').particula);
    tremor.empurrar();
  }

  /** Poeira rente ao chão, em roda, na base do monte. */
  function empoeirar(alvo: Alvo): void {
    const { pontos, porPonto, raioEmMetros, alturaEmMetros, tipo } = QUEDA_DO_MONTE.poeira;
    for (let i = 0; i < pontos; i++) {
      const angulo = (i / pontos) * Math.PI * 2;
      ponto.set(
        alvo.x + Math.cos(angulo) * raioEmMetros,
        alvo.y + alturaEmMetros,
        alvo.z + Math.sin(angulo) * raioEmMetros,
      );
      particulas.avisar(ponto, porPonto, tipo);
    }
  }

  /** Uma leva do monte caindo: cada uma maior que a anterior; no desabamento, o dobro. */
  function derrubar(alvo: Alvo, material: IdDoMaterial, leva: number, desabou: boolean): void {
    const { particula, brilhos } = pegarMaterial(material);
    const { particulasDoEstouro, particulasDaQueda } = SENSACAO.pile;
    const quantia = desabou ? particulasDoEstouro : particulasDaQueda;
    const maior = 1 + QUEDA_DO_MONTE.aumentoPorLeva * (leva - 1);
    empoeirar(alvo);
    ponto.set(alvo.x, alvo.y + ALTURA_DO_ESTOURO_EM_METROS, alvo.z);
    (brilhos ? faiscas : particulas).avisar(ponto, Math.round(quantia * maior), particula);
    tremor.empurrar(maior);
  }

  const quedas = criarFilaDeQuedas(derrubar);
  return {
    limpoEm,
    respingarRalo,
    /** A leva cai depois do tremor do monte. */
    caiuEm(estado: EstadoDoJogo, indice: number, leva: number, desabou: boolean): void {
      const alvo = estado.alvos[indice];
      if (alvo) quedas.marcar(alvo, idDoMaterialDe(estado, alvo.area, alvo), leva, desabou);
    },
    atualizar: quedas.atualizar,
  };
}

/** Pedaços do material da área; do que brilha, saem faíscas. */
export function soltarLascas(
  particulas: Particulas,
  faiscas: Particulas,
  material: Parameters<typeof pegarMaterial>[0],
  soBateu: boolean,
): void {
  const { particula, brilhos, parteDaParticula = 1 } = pegarMaterial(material);
  const base = soBateu ? SENSACAO.particulas.porBatida : SENSACAO.particulas.porPuxada;
  (brilhos ? faiscas : particulas).avisar(ponto, Math.ceil(base * parteDaParticula), particula);
}
