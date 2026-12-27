// A máscara fina da lama: a passada pintada com a largura exata do Escovão e o resto copiado da grade.
// Nada aqui conhece a placa de vídeo; quem manda o pedaço mexido é `enviar-mascara.ts`.
import { LODO } from '#configuracao/lodo/lodo';
import { CANAIS } from '#configuracao/lodo/mascara-da-lama';
import { criarCorretor } from '#desenho/lodo/mascara/corrigir-mascara';
import { criarPintor } from '#desenho/lodo/mascara/pintar-passada';
import { criarSuavizador } from '#desenho/lodo/mascara/suavizar-grade';

export type MascaraDaLama = ReturnType<typeof criarMascara>;

export function criarMascara(lado: number) {
  const dados = new Uint8Array(lado * lado * CANAIS);
  /** O retângulo que mudou desde o último envio, em pontos; vazio quando `x1 < x0`. */
  const mexido = { x0: lado, y0: lado, x1: -1, y1: -1 };
  const suavizador = criarSuavizador(lado);
  const mexeu = (x0: number, y0: number, x1: number, y1: number): void => {
    mexido.x0 = Math.min(mexido.x0, x0);
    mexido.y0 = Math.min(mexido.y0, y0);
    mexido.x1 = Math.max(mexido.x1, x1);
    mexido.y1 = Math.max(mexido.y1, y1);
  };
  const vezes = lado / LODO.tamanhoDaGrade;
  const corretor = criarCorretor({ dados, lado, vezes, suavizador, mexeu });
  return {
    dados,
    lado,
    mexido,
    mexeu,
    /** Partida aberta ou região trocada: a imagem inteira nasce da grade. */
    montar(casas: Uint8Array): void {
      dados.fill(0);
      suavizador.tudo(casas, dados, CANAIS);
      corretor.recomecar(casas);
      mexeu(0, 0, lado - 1, lado - 1);
    },
    /** A passada deste quadro. A grade já levou a dela; aqui é a mesma, com mais pontos. */
    pintar: criarPintor(dados, lado, suavizador, mexeu),
    /** O que mudou por outro motivo: mangueira, ralo, bloco fechado. */
    corrigir: corretor.corrigir,
    /** Depois de enviar. */
    enviado(): void {
      Object.assign(mexido, { x0: lado, y0: lado, x1: -1, y1: -1 });
    },
  };
}
