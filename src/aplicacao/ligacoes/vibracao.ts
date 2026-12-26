// Quando o controle vibra: fraco no lodo grosso e um toque em cada bloco que termina.
import type { Jogo } from '#aplicacao/ciclo/jogo';
import type { GuardadorDeOpcoes } from '#aplicacao/partida/opcoes-guardadas';
import { VIBRACAO } from '#configuracao/lodo/sensacao-de-limpar';
import { vibrar } from '#entrada/controle/vibracao';
import { ehLodoGrosso } from '#regras/lodo/escovao/cabeca-do-escovao';

export function criarVibracoes(jogo: Jogo, guardador: GuardadorDeOpcoes): () => void {
  const escala = () => guardador.get().shakePercent / 50;
  let proximaEmMs = 0;
  jogo.canal.escutar((evento) => {
    if (evento.type !== 'blocoLimpo') return;
    proximaEmMs = performance.now() + VIBRACAO.bloco.emMs;
    vibrar(VIBRACAO.bloco, escala());
  });
  return () => {
    const agora = performance.now();
    if (agora < proximaEmMs || !ehLodoGrosso(jogo.estado)) return;
    proximaEmMs = agora + VIBRACAO.lodo.emMs;
    vibrar(VIBRACAO.lodo, escala());
  };
}
