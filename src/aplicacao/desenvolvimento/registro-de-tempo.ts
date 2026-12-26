// Anota em que a pessoa gastou o tempo. Só em desenvolvimento.
import type { Jogo } from '#aplicacao/ciclo/jogo';

/** Só em desenvolvimento: quanto tempo se passou em cada atividade, andando, vendendo e comprando. */
export interface RegistroDaPartida {
  /** Segundos usando cada tipo de alvo (solto, monte, grande, sujeira, ralo). */
  usoEmSegundos: Record<string, number>;
  /** Segundos sem usar nada, andando ou olhando. */
  paradoEmSegundos: number;
  metrosAndados: number;
  vendas: number;
  compras: number;
  /** Segundos com a ferramenta de chão tirando lodo. */
  limpoEmSegundos: number;
  /** Segundos de jogo, sem contar pausas e telas abertas. */
  totalEmSegundos: number;
  /** Em que segundo de jogo veio cada compra e cada área pronta. */
  compraEmSegundos: number[];
  areaEmSegundos: number[];
}

/** Soma o que a pessoa fez e guarda em `window.__registro`, para o relatório. */
export function criarRegistroDaPartida(jogo: Jogo) {
  const registro: RegistroDaPartida = {
    usoEmSegundos: {},
    paradoEmSegundos: 0,
    metrosAndados: 0,
    vendas: 0,
    compras: 0,
    limpoEmSegundos: 0,
    totalEmSegundos: 0,
    compraEmSegundos: [],
    areaEmSegundos: [],
  };
  let ultimoX = jogo.estado.jogador.x;
  let ultimoZ = jogo.estado.jogador.z;
  jogo.canal.escutar((evento) => {
    if (evento.type === 'vendido') registro.vendas += 1;
    if (evento.type === 'melhoriaComprada') {
      registro.compras += 1;
      registro.compraEmSegundos.push(Math.round(registro.totalEmSegundos));
    }
    if (evento.type === 'areaLimpa')
      registro.areaEmSegundos.push(Math.round(registro.totalEmSegundos));
  });
  Object.assign(window, { __registro: registro });
  return {
    /** A cada quadro desenhado. */
    acrescentar(quadroEmSegundos: number): void {
      const { jogador, alvos, alvoDaMira } = jogo.estado;
      registro.metrosAndados += Math.hypot(jogador.x - ultimoX, jogador.z - ultimoZ);
      ultimoX = jogador.x;
      ultimoZ = jogador.z;
      const usando = jogo.entrada.pull ? alvos[alvoDaMira]?.tipo : undefined;
      registro.totalEmSegundos += quadroEmSegundos;
      if (jogo.estado.ferramentaDoChao.tirado > 0) registro.limpoEmSegundos += quadroEmSegundos;
      else if (usando)
        registro.usoEmSegundos[usando] = (registro.usoEmSegundos[usando] ?? 0) + quadroEmSegundos;
      else registro.paradoEmSegundos += quadroEmSegundos;
    },
  };
}
