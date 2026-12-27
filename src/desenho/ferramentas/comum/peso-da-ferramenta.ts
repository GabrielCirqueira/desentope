// O peso do Escovão: no lodo grosso ele treme, inclina e chega atrasado na curva; no limpo, desliza.
import type { Object3D } from 'three';
import { DESENHO_DA_FERRAMENTA_DO_CHAO as VIEW } from '#configuracao/lixo/sensacao-da-puxada';
import { PESO_DO_ESCOVAO as PESO } from '#configuracao/lodo/sensacao-de-limpar';
import { ehLodoGrosso } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { EstadoDoJogo } from '#regras/partida/estado';

const girar = (radianos: number) => Math.atan2(Math.sin(radianos), Math.cos(radianos));
const limitar = (valor: number, maximo: number) => Math.max(-maximo, Math.min(maximo, valor));

/** Quanto pesa agora, de 0 (chão limpo) a 1 (lodo grosso), sem salto de um quadro para o outro. */
function criarPeso() {
  let peso = 0;
  return (estado: EstadoDoJogo, dtEmSegundos: number): number => {
    const saindo = estado.ferramentaDoChao.tirado > 0;
    const pedido = ehLodoGrosso(estado) ? 1 : saindo ? PESO.pesoDoLodoFino : 0;
    peso += (pedido - peso) * Math.min(1, PESO.mudancaPorSegundo * dtEmSegundos);
    return peso;
  };
}

export function criarAtrasoDaFerramenta() {
  let giroMostrado: number | null = null;
  let escalaDoTremor = 1;
  const pesar = criarPeso();
  return {
    definirEscalaDoTremor(escala: number): void {
      escalaDoTremor = Math.min(1, escala);
    },
    /** Põe a cabeça no lugar dela; `rodopio` é o giro da troca de ferramenta. */
    colocar(cabeca: Object3D, estado: EstadoDoJogo, rodopio: number, dtEmSegundos: number): void {
      const { jogador, ferramentaDoChao: ferramenta } = estado;
      const peso = pesar(estado, dtEmSegundos);
      const acompanhamento =
        PESO.acompanhamentoDoLimpo +
        (PESO.acompanhamentoDoGrosso - PESO.acompanhamentoDoLimpo) * peso;
      giroMostrado ??= jogador.giro;
      giroMostrado +=
        girar(jogador.giro - giroMostrado) * Math.min(1, acompanhamento * dtEmSegundos);
      const atraso = girar(giroMostrado - jogador.giro);
      const x = ferramenta.x - jogador.x;
      const z = ferramenta.z - jogador.z;
      const { cheia } = ferramenta.onda;
      const tremor =
        (PESO.tremorEmMetros * peso + PESO.tremorDaOndaEmMetros * cheia) * escalaDoTremor;
      const tremer = () => (Math.random() * 2 - 1) * tremor;
      cabeca.position.x = jogador.x + x * Math.cos(atraso) + z * Math.sin(atraso) + tremer();
      cabeca.position.z = jogador.z - x * Math.sin(atraso) + z * Math.cos(atraso) + tremer();
      const rolagem = limitar(atraso * VIEW.inclinacaoPorRadian, VIEW.inclinacaoMaximaEmRadianos);
      const paraFrente =
        PESO.inclinacaoDaOndaEmRadianos * cheia -
        PESO.inclinacaoParaFrenteEmRadianos * peso * (1 - cheia);
      cabeca.rotation.set(
        paraFrente,
        jogador.giro + ferramenta.viradaEmRadianos + atraso + rodopio,
        rolagem,
        'YXZ',
      );
    },
  };
}
