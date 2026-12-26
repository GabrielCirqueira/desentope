// O tranco do gancho nos objetos grandes: quanto demora, quanto rende e como o objeto cede.
export const TRANCO = {
  /** Segurar estica a corda neste tempo; chegou ao fim, o tranco sai sozinho. */
  esticadaEmSegundos: 0.8,
  /** Soltar nesta faixa (parte da esticada) puxa o dobro. */
  bomDe: 0.7,
  bomPara: 0.9,
  fatorBom: 2,
  fatorDoErro: 0.5,
  fatorAutomatico: 1,
  /** Soltar antes disto não é tranco: foi só um toque. */
  cargaMinima: 0.1,
  /** Recuando durante o tranco. */
  recuandoFator: 1.3,
  /** Um tranco normal vale este tempo de puxada sem parar. */
  segundosDePuxada: 1,
  /** Por mais duro que seja, o objeto sai em até tantos trancos normais. */
  trancosMaximos: 14,
  /** Com o botão solto, o gancho espera preso este tempo pelo tranco seguinte. */
  esperaEmSegundos: 1.5,
  /** Nestas partes do caminho o objeto cede: arrasta-se para a pessoa. */
  cedeEm: [0.25, 0.5, 0.75],
  arrastoEmMetros: [0.15, 0.22, 0.3],
  /** Ele nunca chega mais perto da pessoa do que isto. */
  folgaDaPessoaEmMetros: 1.6,
  /** Em quanto tempo ele escorrega até o lugar novo. */
  escorregadaEmSegundos: 0.09,
  /** A mira ensina a faixa clara até tantos objetos arrancados. */
  objetosDaLicao: 3,
} as const;
