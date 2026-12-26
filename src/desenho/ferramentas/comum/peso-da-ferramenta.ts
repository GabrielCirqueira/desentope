// O peso da ferramenta: ela chega atrasada na curva, inclina e, no lodo grosso, se arrasta.
import type { Object3D } from 'three';
import { DESENHO_DA_FERRAMENTA_DO_CHAO as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarEspessuraEm } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';

const girar = (radianos: number) => Math.atan2(Math.sin(radianos), Math.cos(radianos));

export function criarAtrasoDaFerramenta() {
  let giroMostrado: number | null = null;
  /** Põe a cabeça no lugar dela; `spin` é o giro da troca de ferramenta. */
  return (cabeca: Object3D, estado: EstadoDoJogo, rodopio: number, dtEmSegundos: number): void => {
    const { jogador, ferramentaDoChao: ferramenta } = estado;
    const grosso =
      ferramenta.limpando &&
      pegarEspessuraEm(estado.lodo, ferramenta.x, ferramenta.z) > pegarNumerosDe(estado).strength;
    const acompanhamento =
      VIEW.acompanhamentoDaViradaPorSegundo * (grosso ? VIEW.fatorDoAcompanhamentoGrosso : 1);
    giroMostrado ??= jogador.giro;
    giroMostrado += girar(jogador.giro - giroMostrado) * Math.min(1, acompanhamento * dtEmSegundos);
    const atraso = girar(giroMostrado - jogador.giro);
    const x = ferramenta.x - jogador.x;
    const z = ferramenta.z - jogador.z;
    const tremor = grosso ? (Math.random() - 0.5) * VIEW.tremorGrossoEmMetros : 0;
    cabeca.position.x = jogador.x + x * Math.cos(atraso) + z * Math.sin(atraso) + tremor;
    cabeca.position.z = jogador.z - x * Math.sin(atraso) + z * Math.cos(atraso) + tremor;
    const inclinacao = atraso * VIEW.inclinacaoPorRadian;
    const rolagem = Math.max(
      -VIEW.inclinacaoMaximaEmRadianos,
      Math.min(VIEW.inclinacaoMaximaEmRadianos, inclinacao),
    );
    cabeca.rotation.set(0, jogador.giro + atraso + rodopio, rolagem, 'YXZ');
  };
}
