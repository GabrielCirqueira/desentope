// As gotas das pontas do Escovão: mais rápido anda, mais espirra; sem lodo, nenhuma.
import type { Scene } from 'three';
import { JOGADOR } from '#configuracao/jogador/corpo';
import { GOTAS_DO_ESCOVAO as GOTAS } from '#configuracao/lodo/sensacao-de-limpar';
import { criarGotas } from '#desenho/efeitos/gotas';
import { esfregandoMancha } from '#regras/lixo/alvos/mancha-na-mira';
import type { EstadoDoJogo } from '#regras/partida/estado';

function criarRitmoDasGotas() {
  let x = 0;
  let z = 0;
  let devidas = 0;
  return (estado: EstadoDoJogo, dtEmSegundos: number): number => {
    const { ferramentaDoChao, jogador } = estado;
    const velocidade = Math.hypot(jogador.x - x, jogador.z - z) / Math.max(dtEmSegundos, 1e-3);
    x = jogador.x;
    z = jogador.z;
    // Em cima de uma mancha a espuma também sai suja.
    if (ferramentaDoChao.tirado <= 0 && !(ferramentaDoChao.limpando && esfregandoMancha(estado))) {
      devidas = 0;
      return 0;
    }
    const parte = Math.min(1, velocidade / JOGADOR.corridaEmMetrosPorSegundo);
    devidas +=
      dtEmSegundos *
      (GOTAS.paradaPorSegundo + (GOTAS.correndoPorSegundo - GOTAS.paradaPorSegundo) * parte);
    const quantas = Math.floor(devidas);
    devidas -= quantas;
    return quantas;
  };
}

export function criarRespingos(cena: Scene) {
  const gotas = criarGotas(cena);
  const ritmo = criarRitmoDasGotas();
  return {
    atualizar: gotas.atualizar,
    espirrar(estado: EstadoDoJogo, larguraEmMetros: number, dtEmSegundos: number): void {
      const { x, y, z } = estado.ferramentaDoChao;
      const quantas = ritmo(estado, dtEmSegundos);
      for (let i = 0; i < quantas; i++) gotas.avisar(x, y, z, larguraEmMetros, estado.jogador.giro);
    },
  };
}
