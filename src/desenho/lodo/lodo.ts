// O lodo no desenho: a cada quadro, a máscara fina acompanha a grade das regras.
import type { WebGLRenderer } from 'three';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import { criarAfinador } from '#desenho/lodo/lama/afinar-embaixo';
import { assarLama } from '#desenho/lodo/lama/assar-lama';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarBorrador } from '#desenho/lodo/mascara/borrar-mascara';
import { criarEnvio } from '#desenho/lodo/mascara/enviar-mascara';
import { criarMascara } from '#desenho/lodo/mascara/mascara-da-lama';
import { criarUmidade } from '#desenho/lodo/rastro-molhado';
import { esfregarLargura } from '#regras/lodo/escovao/cabeca-do-escovao';
import type { Pincelada } from '#regras/lodo/forma-da-passada';
import { pegarLodoLimpo } from '#regras/lodo/grade-do-lodo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Só para o antes e depois: cobre tudo de lodo, ou tira tudo, até chamar o retorno. */
export function lodoDaPrevia(sujo: boolean): () => void {
  const { uGrime, uLamaToda } = UNIFORMES_DO_LODO;
  const encardido = uGrime.value;
  uLamaToda.value = sujo ? 1 : 0;
  uGrime.value = sujo ? 1 : 0;
  return () => {
    uLamaToda.value = -1;
    uGrime.value = encardido;
  };
}

/** A passada deste quadro liga a cabeça de agora à do quadro anterior, se já estava limpando. */
function criarPassada() {
  const passada: Pincelada = { deX: 0, deZ: 0, paraX: 0, paraZ: 0, larguraEmMetros: 0, giro: 0 };
  let limpava = false;
  return (estado: EstadoDoJogo): Pincelada | null => {
    const { x, z, limpando } = estado.ferramentaDoChao;
    passada.deX = limpava ? passada.paraX : x;
    passada.deZ = limpava ? passada.paraZ : z;
    passada.paraX = x;
    passada.paraZ = z;
    passada.larguraEmMetros = esfregarLargura(estado);
    passada.giro = estado.jogador.giro + estado.ferramentaDoChao.viradaEmRadianos;
    limpava = limpando;
    return limpando ? passada : null;
  };
}

export function criarDesenhoDoLodo(desenhista: WebGLRenderer, ajuste: AjusteDaQualidade) {
  const mascara = criarMascara(ajuste.ladoDaMascaraDaLama);
  const envio = criarEnvio(desenhista, mascara);
  // Sem malha não há altura: o Leve não precisa da cópia borrada.
  const borrador = ajuste.malhaDaLamaEmMetros > 0 ? criarBorrador(desenhista, mascara) : null;
  if (borrador) UNIFORMES_DO_LODO.uLamaLarga.value = borrador.textura;
  const umidade = criarUmidade(UNIFORMES_DO_LODO.uWet.value);
  const afinador = criarAfinador(mascara);
  const passar = criarPassada();
  UNIFORMES_DO_LODO.uLamaAssada.value = assarLama(desenhista).texture;
  let mostrado: Uint8Array | null = null;
  let versao = -1;
  return {
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      const { lodo } = estado;
      umidade.secar(dtEmSegundos);
      const passada = passar(estado);
      if (mostrado !== lodo.casas) {
        umidade.zerar();
        mostrado = lodo.casas;
        mascara.montar(lodo.casas);
        UNIFORMES_DO_LODO.uLama.value.dispose();
        UNIFORMES_DO_LODO.uLama.value = envio.textura;
        // A rua da praça segue suja: ela faz parte da vista de antes.
        afinador.recomecar(estado.regiao === 'plaza' ? null : dadosDe(estado).terreno);
        versao = -1;
      }
      afinador.atualizar(estado.alvos);
      if (passada) mascara.pintar(passada, lodo, estado.alvos, estado.ferramentaDoChao.onda.cheia);
      mascara.corrigir(lodo.casas, lodo.version, dtEmSegundos, umidade.molhar);
      if (versao !== lodo.version) {
        versao = lodo.version;
        UNIFORMES_DO_LODO.uGrime.value = 1 - pegarLodoLimpo(lodo);
      }
      borrador?.anotar();
      envio.enviar();
      borrador?.refazer(envio.textura);
    },
  };
}
