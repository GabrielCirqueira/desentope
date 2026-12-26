// O estouro de poeira, lascas e gotas a cada peça tirada.
import { Vector3 } from 'three';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { pegarMaterial } from '#configuracao/lixo/materiais';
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

  /** Uma leva do monte caindo; no desabamento, o dobro. */
  function caiuEm(estado: EstadoDoJogo, indice: number, desabou: boolean): void {
    const alvo = estado.alvos[indice];
    if (!alvo) return;
    const { particula, brilhos } = pegarMaterial(idDoMaterialDe(estado, alvo.area, alvo));
    ponto.set(alvo.x, alvo.y + ALTURA_DO_ESTOURO_EM_METROS, alvo.z);
    const quantia = desabou ? SENSACAO.pile.particulasDoEstouro : SENSACAO.pile.particulasDaQueda;
    (brilhos ? faiscas : particulas).avisar(ponto, quantia, particula);
    tremor.empurrar();
  }

  return { limpoEm, caiuEm };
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
