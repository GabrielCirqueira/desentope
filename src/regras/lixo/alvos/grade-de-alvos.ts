// Uma grade para achar depressa os alvos por perto.
import type { Alvo } from '#regras/lixo/alvos/alvos';

// Os alvos por casa de 4 m, para a mira olhar só os vizinhos em vez da lista inteira.
const CELULA_EM_METROS = 4;
const grades = new WeakMap<readonly Alvo[], Map<number, number[]>>();

const chaveDaCelula = (coluna: number, linha: number): number =>
  (coluna + 1024) * 4096 + (linha + 1024);

function montar(alvos: readonly Alvo[]): Map<number, number[]> {
  const grade = new Map<number, number[]>();
  for (const alvo of alvos) {
    const chave = chaveDaCelula(
      Math.floor(alvo.x / CELULA_EM_METROS),
      Math.floor(alvo.z / CELULA_EM_METROS),
    );
    const celula = grade.get(chave);
    if (celula) celula.push(alvo.indice);
    else grade.set(chave, [alvo.indice]);
  }
  return grade;
}

/**
 * Junta em `out` os alvos das casas em volta do ponto, até onde o alcance pedir. Enquanto os alvos não mudam de lugar a grade vale; quem os mover refaz com `invalidate`.
 */
export function recolherProximoDaqui(
  alvos: readonly Alvo[],
  x: number,
  z: number,
  paraFora: number[],
  alcanceEmMetros: number = CELULA_EM_METROS,
): void {
  let grade = grades.get(alvos);
  if (!grade) {
    grade = montar(alvos);
    grades.set(alvos, grade);
  }
  paraFora.length = 0;
  const coluna = Math.floor(x / CELULA_EM_METROS);
  const linha = Math.floor(z / CELULA_EM_METROS);
  const casas = Math.ceil(alcanceEmMetros / CELULA_EM_METROS);
  for (let dc = -casas; dc <= casas; dc++) {
    for (let dr = -casas; dr <= casas; dr++) {
      const celula = grade.get(chaveDaCelula(coluna + dc, linha + dr));
      if (celula) for (const indice of celula) paraFora.push(indice);
    }
  }
}

/** Um solto andou: se mudou de casa, troca de lista. `fromX`/`fromZ` são a posição de antes. */
export function mudarDeLugar(alvos: readonly Alvo[], alvo: Alvo, deX: number, deZ: number): void {
  const grade = grades.get(alvos);
  if (!grade) return;
  const antes = chaveDaCelula(
    Math.floor(deX / CELULA_EM_METROS),
    Math.floor(deZ / CELULA_EM_METROS),
  );
  const depois = chaveDaCelula(
    Math.floor(alvo.x / CELULA_EM_METROS),
    Math.floor(alvo.z / CELULA_EM_METROS),
  );
  if (antes === depois) return;
  const from = grade.get(antes);
  const lugar = from?.indexOf(alvo.indice) ?? -1;
  if (from && lugar >= 0) from.splice(lugar, 1);
  const em = grade.get(depois);
  if (em) em.push(alvo.indice);
  else grade.set(depois, [alvo.indice]);
}

export function invalidar(alvos: readonly Alvo[]): void {
  grades.delete(alvos);
}
