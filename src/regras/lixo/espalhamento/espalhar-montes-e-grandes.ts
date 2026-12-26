// Espalha objetos grandes e montes, os maiores primeiro.

import { MODELOS_DO_MONTE_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { COLOCACAO, MODELOS_DO_MONTE } from '#configuracao/lixo/espalhamento';
import type { AlvosDaArea, Contexto } from '#regras/lixo/espalhamento/contexto-da-area';
import { escolherGrande, escolherModelo } from '#regras/lixo/espalhamento/escolher-modelo';
import { cabe, pontoDoSorteio, separado } from '#regras/lixo/espalhamento/lugar-livre';
import type { Ponto } from '#regras/lixo/espalhamento/lugares';
import { definirAlvo } from '#regras/lixo/espalhamento/por-no-lugar';

/** Monte ou objeto grande: espaçado dos outros, e as distâncias encolhem se não couber. */
function colocarPesado(contexto: Contexto, tipo: 'pile' | 'big'): Ponto {
  for (let arredondar = 0; arredondar < 12; arredondar++) {
    for (let i = 0; i < COLOCACAO.tentativas; i++) {
      const p = pontoDoSorteio(contexto, tipo);
      const longeDeRalo =
        Math.hypot(p.x - contexto.drain.x, p.z - contexto.drain.z) >= contexto.espacamentoDoRalo;
      if (
        longeDeRalo &&
        separado(contexto.pesado, p, contexto.espacamento) &&
        cabe(contexto, p, tipo)
      )
        return p;
    }
    contexto.espacamento *= COLOCACAO.fatorDoEncolhimento;
    contexto.espacamentoDoRalo *= COLOCACAO.fatorDoEncolhimento;
  }
  // Sem lugar com a folga pedida: aceita o primeiro que não bate em nada.
  for (let i = 0; i < COLOCACAO.tentativas * 5; i++) {
    const p = pontoDoSorteio(contexto, tipo);
    if (cabe(contexto, p, tipo)) return p;
  }
  return { ...contexto.center };
}

/** Objetos grandes e depois montes: os maiores primeiro, para não faltar espaço. */
export function colocarPesados(contexto: Contexto, grupo: AlvosDaArea, area: number): void {
  for (const grande of grupo.big) {
    const p = colocarPesado(contexto, 'big');
    contexto.pesado.push(p);
    definirAlvo(contexto.dados, grande, p, escolherGrande(contexto, grande), contexto.sorteio);
  }
  for (const [i, monte] of grupo.pile.entries()) {
    const p = colocarPesado(contexto, 'pile');
    contexto.pesado.push(p);
    // O monte misto entra uma vez por área, a partir da terceira.
    const misturado = i === 0 && !contexto.dados.gate && area >= COLOCACAO.misturadoDeArea;
    const montes = contexto.dados.id === 'market' ? MODELOS_DO_MONTE_DA_FEIRA : MODELOS_DO_MONTE;
    const modelo = misturado ? 'mixed' : escolherModelo(montes, contexto, monte);
    definirAlvo(contexto.dados, monte, p, modelo, contexto.sorteio);
  }
}
