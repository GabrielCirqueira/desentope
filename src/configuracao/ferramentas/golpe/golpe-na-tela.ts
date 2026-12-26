import type { PoseOffset } from '#configuracao/ferramentas/pa/pa-na-tela';

/** O machado e a marreta na mão, e a peça que eles quebram (F05). */
const POSES: Record<'axe' | 'sledgehammer', { raised: PoseOffset; struck: PoseOffset }> = {
  axe: {
    raised: { move: [0.05, 0.27, 0.02], tilt: [0.62, 0, -0.15] },
    // O cabo não passa da linha das mãos: a cabeça vai para a frente e para baixo.
    struck: { move: [-0.17, -0.03, -0.26], tilt: [0.06, 0, 0.1] },
  },
  sledgehammer: {
    raised: { move: [0.05, 0.28, 0.02], tilt: [0.65, 0, -0.1] },
    struck: { move: [-0.16, -0.05, -0.28], tilt: [0.06, 0, 0.05] },
  },
};

/** A rachadura da marreta 20: um zigue-zague escuro que corre pelo chão e some. */
export const CRACK_VIEW = {
  segments: 12,
  widthMeters: 0.34,
  zigzagMeters: 0.22,
  liftMeters: 0.12,
  runSeconds: 0.25,
  staySeconds: 1.6,
  color: 0x14100d,
} as const;

export const SWING_VIEW = {
  poses: POSES,
  /** O machado sobe até esta parte do golpe; depois desce até encostar. */
  raiseShare: 0.4,
  /** A marreta volta à mão depois de bater. */
  recoverSeconds: 0.25,
  /** Peças que se veem quebrar, em pé na frente do monte; `strikeMeters`: a altura da batida.
   * `cells`: em quantos pedaços abre, de lado, na altura e na profundidade. */
  pieces: {
    wood: { model: 'log', scale: 1.3, stance: 'log', cells: [2, 1, 1], strikeMeters: 0.6 },
    concrete: {
      model: 'concrete-block',
      scale: 2.5,
      stance: 'slab',
      cells: [2, 3, 1],
      strikeMeters: 0.7,
    },
  },
  /** Entre a pessoa e o centro do monte, esta parte do raio dele. */
  frontShare: 1.05,
  /** Parte da altura da água que cobre a peça. */
  sinkMeters: 0.12,
  /** Rachando, a madeira tomba até isto antes de abrir. */
  maxTiltRadians: 0.5,
  tiltSeconds: 0.08,
  /** Os pedaços: tempo no ar, até sumirem, e a força com que se separam. */
  breakSeconds: 1,
  shrinkFrom: 0.75,
  spreadMetersPerSecond: 1.3,
  liftMetersPerSecond: 1.4,
  gravityMetersPerSecond: 6.5,
  tumbleRadiansPerSecond: 2.6,
  /** Uma peça nova aparece depois deste tempo. */
  growSeconds: 0.2,
  /** Riscos do concreto: quantos, e a cor. */
  cracks: 6,
  crackColor: 0x2a2622,
  crackWidthMeters: 0.012,
  crackSteps: 4,
  crackZigzagRadians: 0.55,
  crackCenterShare: 0.62,
  /** À frente da face, para as saliências do bloco não esconderem os riscos. */
  crackLiftMeters: 0.012,
  /** Lascas por golpe, e o tremor da câmera. */
  chips: 8,
  shake: { axe: 0.5, sledgehammer: 1.1 },
} as const;
