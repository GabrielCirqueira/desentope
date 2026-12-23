// Onde dá para andar e o que atrapalha na calçada. Medidas tiradas dos modelos.
export const WALK_AREA = {
  /** Calçada: moldura quadrada em volta da praça. */
  sidewalkInnerMeters: 18,
  sidewalkOuterMeters: 24,
  /** Plataforma: anel em volta do entupimento. */
  platformInnerMeters: 4.75,
  platformOuterMeters: 6.9,
  /** A rampa sai da plataforma em direção a +Z. */
  rampHalfWidthMeters: 1.2,
  /** O piso da praça, até o muro da calçada. */
  floorHalfMeters: 18,
} as const;

export type Collider =
  | { kind: 'rect'; minX: number; maxX: number; minZ: number; maxZ: number }
  | { kind: 'circle'; x: number; z: number; radius: number };

const rect = (minX: number, maxX: number, minZ: number, maxZ: number): Collider => ({
  kind: 'rect',
  minX,
  maxX,
  minZ,
  maxZ,
});
const circle = (x: number, z: number, radius: number): Collider => ({
  kind: 'circle',
  x,
  z,
  radius,
});

export const SIDEWALK_COLLIDERS: readonly Collider[] = [
  rect(1.1, 4.55, 19.57, 22.37), // coleta
  rect(-7.55, -3.65, 20.08, 22.73), // loja
  rect(-2.8, 3.65, -22.68, -20.12), // caminhão
  rect(6.75, 10.45, 21.9, 22.55), // prateleira
  circle(-19.6, -8, 0.4), // lixeiras
  circle(19.6, 6, 0.4),
  circle(-5.2, -20.2, 0.25), // cones
  circle(4.6, -20.2, 0.25),
];

export const FLOOR_COLLIDERS: readonly Collider[] = [
  rect(-13.05, -10.35, -14.05, -11.65), // banca
  circle(11.7, -12.7, 1.5), // carro
  rect(-15.35, -14.65, -0.95, 0.95), // bancos
  rect(14.65, 15.35, -0.95, 0.95),
  circle(12.2, 12.2, 0.65), // bicicleta
  circle(-11.5, 11.5, 1.3), // canteiro
  circle(0, -15.5, 0.35), // poste
];
