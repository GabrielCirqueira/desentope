// Os brinquedos do parque (lote 10, tópico 193): E perto de um deles já montado o usa.
export const TOYS = {
  reachMeters: 2.6,
  /** O coreto fica no meio do parque, no mapa (`region-park.json`). */
  gazebo: { id: 'gazebo', x: 0, z: 0, reachMeters: 4 },
  /** Os lugares do mapa que viram brinquedo depois de montados. */
  slotIds: ['swing-1', 'slide-1', 'seesaw-1'],
} as const;

export const TOY_IDS = [...TOYS.slotIds, TOYS.gazebo.id] as const;
