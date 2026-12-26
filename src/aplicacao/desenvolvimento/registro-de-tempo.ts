import type { Game } from '#aplicacao/ciclo/jogo';

/** Só em desenvolvimento: quanto tempo se passou em cada atividade, andando, vendendo e comprando. */
export interface PlayLog {
  /** Segundos usando cada tipo de alvo (solto, monte, grande, sujeira, ralo). */
  useSeconds: Record<string, number>;
  /** Segundos sem usar nada, andando ou olhando. */
  idleSeconds: number;
  walkedMeters: number;
  sales: number;
  purchases: number;
  /** Segundos com a ferramenta de chão tirando lodo. */
  cleanSeconds: number;
  /** Segundos de jogo, sem contar pausas e telas abertas. */
  totalSeconds: number;
  /** Em que segundo de jogo veio cada compra e cada área pronta. */
  purchaseAtSeconds: number[];
  areaAtSeconds: number[];
}

/** Soma o que a pessoa fez e guarda em `window.__playLog`, para o relatório do tópico 53. */
export function createPlayLog(game: Game) {
  const log: PlayLog = {
    useSeconds: {},
    idleSeconds: 0,
    walkedMeters: 0,
    sales: 0,
    purchases: 0,
    cleanSeconds: 0,
    totalSeconds: 0,
    purchaseAtSeconds: [],
    areaAtSeconds: [],
  };
  let lastX = game.state.player.x;
  let lastZ = game.state.player.z;
  game.bus.subscribe((event) => {
    if (event.type === 'sold') log.sales += 1;
    if (event.type === 'upgradeBought') {
      log.purchases += 1;
      log.purchaseAtSeconds.push(Math.round(log.totalSeconds));
    }
    if (event.type === 'areaCleared') log.areaAtSeconds.push(Math.round(log.totalSeconds));
  });
  Object.assign(window, { __playLog: log });
  return {
    /** A cada quadro desenhado. */
    add(frameSeconds: number): void {
      const { player, targets, aimTarget } = game.state;
      log.walkedMeters += Math.hypot(player.x - lastX, player.z - lastZ);
      lastX = player.x;
      lastZ = player.z;
      const using = game.input.pull ? targets[aimTarget]?.kind : undefined;
      log.totalSeconds += frameSeconds;
      if (game.state.floorTool.removed > 0) log.cleanSeconds += frameSeconds;
      else if (using) log.useSeconds[using] = (log.useSeconds[using] ?? 0) + frameSeconds;
      else log.idleSeconds += frameSeconds;
    },
  };
}
