/** O som da praça voltando à vida (`public/audio/ambient/LEIA.md`). Áreas na ordem de `AREAS`. */
export const NATURE = {
  areas: { leaves: 0, bags: 1, bottles: 2, mud: 3, wood: 4, tires: 5, metal: 6, concrete: 7 },
  /** A área acabou de ficar limpa: o som dela toca uma vez, depois do de área limpa. */
  welcomeSeconds: 2,
  /** Um som com lugar some a esta distância. */
  hearMeters: 30,
  /** Volume conforme a parte limpa (n de 8). */
  wind: { from: 0.65, to: 1 },
  city: { from: 1, to: 0.65 },
  birdsong: { from: 0.45, to: 1, finale: 0.5 },
  /** De vez em quando: intervalo sorteado, em segundos. */
  life: {
    bird: { area: 1, everySeconds: [6, 14] },
    dog: { area: 3, everySeconds: [20, 45] },
    bike: { area: 5, everySeconds: [25, 50] },
    bell: { area: 6, everySeconds: [60, 120] },
  },
  /** Com as garrafas também limpas, os pássaros cantam mais. */
  busyBirdsSeconds: [3, 7],
  pitch: [0.96, 1.04],
  volume: [0.8, 1.1],
} as const;
