// Os efeitos que duram enquanto o botão está apertado.
import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { JATO } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { criarCorrenteDaSuccao } from '#desenho/efeitos/fluxo-da-succao';
import { criarJatoDaAgua } from '#desenho/efeitos/jato-de-agua';
import type { Particulas } from '#desenho/efeitos/particulas';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';

const boca = new Vector3();
const queda = new Vector3();

/** O que as ferramentas de efeito contínuo mostram enquanto o botão está segurado. */
export function criarEfeitosContinuos(
  cena: Scene,
  camera: PerspectiveCamera,
  ferramenta: DesenhoDaFerramenta,
  particulas: Particulas,
) {
  const jato = criarJatoDaAgua(cena);
  const corrente = criarCorrenteDaSuccao(cena);
  let desdeGotas = 0;

  /** O bocal no mundo, a partir de onde ele aparece na tela. */
  const localizar = (desvio: readonly [number, number, number]): Vector3 => {
    camera.updateMatrixWorld();
    return camera.localToWorld(boca.set(...desvio));
  };

  /** Respingos em roda, a `metros` do ponto. */
  function espirrarEmRoda(alvo: Vector3, metros: number, pingos: number, porPonto: number): void {
    for (let i = 0; i < pingos; i++) {
      const angulo = ((i + Math.random()) / pingos) * Math.PI * 2;
      queda.set(Math.cos(angulo), 0, Math.sin(angulo)).multiplyScalar(metros);
      particulas.avisar(queda.add(alvo), porPonto, JATO.gotas);
    }
  }

  /** Onde o jato bate, a água abre em leque e a sujeira escorre. */
  function baterEm(alvo: Vector3): void {
    const { pontos, raioEmMetros, porPonto, escorrido } = JATO.batida;
    espirrarEmRoda(alvo, raioEmMetros, pontos, porPonto);
    particulas.avisar(alvo, escorrido, JATO.escorrido);
  }

  return {
    /** `target` é o ponto mirado, ou null. `water` diz o leque do jato e até onde ele espirra. */
    atualizar(
      dtEmSegundos: number,
      alvo: Vector3 | null,
      cor: number,
      agua: { lequeEmMetros: number; emVoltaEmMetros: number },
    ): void {
      const ativo = alvo ? ferramenta.pegarContinuo() : null;
      const lugar = ativo ? localizar(ativo.boca) : null;
      jato.atualizar(
        dtEmSegundos,
        ativo?.tipo === 'water' ? lugar : null,
        alvo ?? boca,
        agua.lequeEmMetros,
      );
      corrente.atualizar(dtEmSegundos, ativo?.tipo === 'air' ? lugar : null, alvo ?? boca, cor);
      desdeGotas += dtEmSegundos;
      if (ativo?.tipo !== 'water' || !alvo || desdeGotas < JATO.gotasEmSegundos) return;
      desdeGotas = 0;
      baterEm(alvo);
      // Nível 10: a água espirra em roda, e se vê até onde ela lava.
      if (agua.emVoltaEmMetros > 0)
        espirrarEmRoda(alvo, agua.emVoltaEmMetros, JATO.emVoltaPingos, JATO.porQueda);
    },
  };
}
