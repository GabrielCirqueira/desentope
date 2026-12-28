// Deixa a lama fina em volta de lixo solto, mancha e ralo: com 14 cm de lama eles ficariam enterrados.
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LAMA } from '#configuracao/lodo/aparencia-da-lama';
import { LODO } from '#configuracao/lodo/lodo';
import { CANAIS } from '#configuracao/lodo/mascara-da-lama';
import type { MascaraDaLama } from '#desenho/lodo/mascara/mascara-da-lama';
import { criarLamaDaRua } from '#desenho/lodo/regioes/lama-da-rua';
import type { Terreno } from '#regras/jogador/chao';
import type { Alvo } from '#regras/lixo/alvos/alvo';

const BAIXOS: readonly Alvo['tipo'][] = ['loose', 'dirt', 'drain'];
const TETO: Record<Alvo['tipo'], number> = {
  loose: 255 * (1 - LAMA.finaEmbaixo.parte),
  drain: 255 * (1 - LAMA.finaEmbaixo.parte),
  dirt: 255,
  pile: 255 * (1 - LAMA.parteEmbaixoDoMonte),
  big: 0,
};
const { folgaEmMetros, folgaDoSoltoEmMetros, passagemEmMetros } = LAMA.finaEmbaixo;
/** O monte deixa a lama fina para sempre: o que sobra quando ele sai não é um morro. */
const pedeLamaFina = (alvo: Alvo): boolean => alvo.tipo === 'pile' || ehBaixo(alvo);
const ehBaixo = (alvo: Alvo): boolean =>
  alvo.pecasRestantes > 0 && !alvo.emPe && BAIXOS.includes(alvo.tipo);

/** A distância ao meio, com a volta entrando e saindo um pouco: um círculo perfeito parece furo. */
function longeDoMeio(dx: number, dy: number, virado: number): number {
  const angulo = Math.atan2(dy, dx) + virado;
  return Math.hypot(dx, dy) * (1 + 0.1 * Math.sin(angulo * 3) + 0.07 * Math.sin(angulo * 7 + 2));
}

export function criarAfinador(mascara: MascaraDaLama) {
  const { dados, lado, mexeu } = mascara;
  const porMetro = lado / LODO.metros;
  let mostrados: readonly Alvo[] | null = null;
  let vivos: Uint8Array = new Uint8Array(0);
  const rua = criarLamaDaRua(mascara);

  /** Escreve o círculo de um alvo. `apagando` zera antes de os vizinhos se escreverem de novo. */
  function carimbar(alvo: Alvo, apagando: boolean): void {
    const folga = alvo.tipo === 'loose' ? folgaDoSoltoEmMetros : folgaEmMetros;
    const raio = RAIO_DO_ALVO_EM_METROS[alvo.tipo] + folga;
    const teto = TETO[alvo.tipo];
    const alcance = ((raio + passagemEmMetros) / 0.83) * porMetro;
    const cx = (alvo.x - LODO.xDaOrigem) * porMetro;
    const cy = (alvo.z - LODO.zDaOrigem) * porMetro;
    const x0 = Math.max(0, Math.floor(cx - alcance));
    const x1 = Math.min(lado - 1, Math.ceil(cx + alcance));
    const y0 = Math.max(0, Math.floor(cy - alcance));
    const y1 = Math.min(lado - 1, Math.ceil(cy + alcance));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const longe = longeDoMeio(x + 0.5 - cx, y + 0.5 - cy, alvo.indice) / porMetro;
        const t = Math.max(0, Math.min(1, 1 - (longe - raio) / passagemEmMetros));
        const k = (y * lado + x) * CANAIS + 3;
        if (apagando) dados[k] = rua.ler(x, y);
        else dados[k] = Math.max(dados[k] ?? 0, teto * t * t * (3 - 2 * t));
      }
    if (x1 >= x0 && y1 >= y0) mexeu(x0, y0, x1, y1);
  }

  /** O alvo saiu: a lama volta à grossura do resto, menos onde o vizinho ainda pede. */
  function tirar(alvos: readonly Alvo[], saiu: Alvo): void {
    carimbar(saiu, true);
    for (const alvo of alvos) {
      const perto = Math.abs(alvo.x - saiu.x) < 3 && Math.abs(alvo.z - saiu.z) < 3;
      if (perto && pedeLamaFina(alvo)) carimbar(alvo, false);
    }
  }

  function comecar(alvos: readonly Alvo[]): void {
    mostrados = alvos;
    vivos = new Uint8Array(alvos.length);
    for (const [n, alvo] of alvos.entries()) {
      if (!pedeLamaFina(alvo)) continue;
      vivos[n] = alvo.tipo === 'pile' ? 0 : 1;
      carimbar(alvo, false);
    }
  }

  return {
    /** Depois de a máscara nascer de novo. `terreno` tira a lama da rua; sem ele, ela fica. */
    recomecar(terreno: Terreno | null): void {
      rua.marcar(terreno);
      mostrados = null;
    },
    atualizar(alvos: readonly Alvo[]): void {
      if (alvos !== mostrados) {
        comecar(alvos);
        return;
      }
      for (let n = 0; n < alvos.length; n++) {
        const alvo = alvos[n];
        if (!alvo || vivos[n] !== 1 || ehBaixo(alvo)) continue;
        vivos[n] = 0;
        tirar(alvos, alvo);
      }
    },
  };
}
