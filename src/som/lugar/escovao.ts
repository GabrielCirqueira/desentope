// O som do Escovão: o atrito, a lama empurrada, o chiado no limpo, os torrões e os blocos.
import { JOGADOR } from '#configuracao/jogador/corpo';
import type { TipoDaFerramentaDoChao } from '#configuracao/lodo/escovoes';
import { LODO } from '#configuracao/lodo/lodo';
import { TEMPOS } from '#configuracao/partida/passo-fixo';
import { SOM_DO_ESCOVAO as SOM } from '#configuracao/som/escovao';
import type { NomeDoSom } from '#configuracao/som/sons';
import { ehLodoGrosso, pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { MotorDoAudio } from '#som/motor/motor-de-som';

const ATRITOS: Record<TipoDaFerramentaDoChao, NomeDoSom> = {
  brush: 'floorScrub',
  broom: 'floorBroom',
  mop: 'floorScrub',
  squeegee: 'floorJet',
  washer: 'floorJet',
  machine: 'floorJet',
};

/** Só deixa tocar enquanto há lugar: muitos toques juntos viram ruído. */
function criarToques(audio: MotorDoAudio) {
  const fins: number[] = [];
  return (nome: NomeDoSom, volume: number, inclinacao: number, lugares: number): void => {
    const agora = performance.now();
    while (fins.length > 0 && (fins[0] ?? 0) <= agora) fins.shift();
    if (fins.length >= lugares) return;
    fins.push(agora + (audio.duracaoEmSegundos(nome) / inclinacao) * 1000);
    fins.sort((a, b) => a - b);
    audio.tocar(nome, volume, 0, inclinacao);
  };
}

/** De 0, parada, a 1, correndo. */
function criarVelocidade() {
  let x = 0;
  let z = 0;
  return ({ jogador }: EstadoDoJogo, dtEmSegundos: number): number => {
    const velocidade = Math.hypot(jogador.x - x, jogador.z - z) / Math.max(dtEmSegundos, 1e-3);
    x = jogador.x;
    z = jogador.z;
    return Math.min(1, velocidade / JOGADOR.corridaEmMetrosPorSegundo);
  };
}

/** O tamanho da onda que se desfez agora, ou 0. */
function criarAvisoDaOnda() {
  let desfeitas = 0;
  return ({ ferramentaDoChao: { onda } }: EstadoDoJogo): number => {
    const agora = onda.desfeitas > desfeitas;
    desfeitas = onda.desfeitas;
    return agora ? onda.tamanhoDesfeito : 0;
  };
}

/** O volume da lama empurrada, pelos metros quadrados que saem por segundo agora. */
function criarVolumeDaLama() {
  const { volumeMinimo, cheiaEmMetrosQuadrados, mudancaPorSegundo } = SOM.lama;
  let saindo = 0;
  return (tirado: number, dtEmSegundos: number): number => {
    const agora = ((tirado / LODO.full) * CELULA_EM_METROS ** 2) / TEMPOS.passoEmSegundos;
    saindo += (agora - saindo) * Math.min(1, mudancaPorSegundo * dtEmSegundos);
    return volumeMinimo + (1 - volumeMinimo) * Math.min(1, saindo / cheiaEmMetrosQuadrados);
  };
}

/** Se a borracha chia agora: andando onde já está limpo, de tanto em tanto. */
function criarEsperaDoChiado() {
  let espera = 0;
  return (estado: EstadoDoJogo, andando: number, dtEmSegundos: number): boolean => {
    espera -= dtEmSegundos;
    const { limpando, tirado } = estado.ferramentaDoChao;
    if (!limpando || tirado > 0 || andando < 0.1 || espera > 0) return false;
    espera = SOM.limpo.vaoEmSegundos;
    return true;
  };
}

export function criarSomDoEscovao(audio: MotorDoAudio) {
  const tocar = criarToques(audio);
  const velocidade = criarVelocidade();
  const desfez = criarAvisoDaOnda();
  const volumeDaLama = criarVolumeDaLama();
  const chiou = criarEsperaDoChiado();
  let tocando: NomeDoSom = 'floorScrub';
  let ultimoBlocoEmMs = 0;
  let continuos = 0;
  const lugares = (): number => SOM.vozesMaximas - continuos;
  const lugaresDoToque = (): number => lugares() - SOM.lugaresDaNota;

  /** O contínuo do piso, a lama que se empurra e o motor. Conta quantos ficaram ligados. */
  const tocarContinuos = (
    estado: EstadoDoJogo,
    limpando: boolean,
    andando: number,
    dtEmSegundos: number,
  ): void => {
    const cabeca = estado.ferramentaDoChao;
    const { atrito, motor } = SOM;
    const desejado = ATRITOS[pegarFerramentaDoChao(estado).tipo];
    if (desejado !== tocando) audio.somContinuo(tocando, false);
    tocando = desejado;
    const grosso = ehLodoGrosso(estado);
    const nivel = grosso ? atrito.grosso : cabeca.tirado > 0 ? atrito.pelicula : atrito.limpo;
    const taxa = (1 + SOM.subidaComAVelocidade * andando) * (grosso ? SOM.inclinacaoDoGrosso : 1);
    const forca = SOM.atritoDevagar + (1 - SOM.atritoDevagar) * andando;
    audio.somContinuo(tocando, limpando, nivel * forca, taxa);
    const empurrando = limpando && cabeca.tirado > 0;
    const volume = volumeDaLama(empurrando ? cabeca.tirado : 0, dtEmSegundos);
    audio.somContinuo('mudPush', empurrando, volume);
    const motorizado = limpando && estado.niveis.size >= motor.doNivel;
    audio.somContinuo('washerMotor', motorizado, 1, 1 + motor.subidaAndando * andando);
    continuos = Number(limpando) + Number(empurrando) + Number(motorizado);
  };

  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'blocoLimpo') return;
      const agora = performance.now();
      if (agora - ultimoBlocoEmMs < SOM.bloco.vaoEmSegundos * 1000) return;
      ultimoBlocoEmMs = agora;
      const { base, passoDaInclinacao } = SOM.bloco;
      tocar('blockClean', 1, base * passoDaInclinacao ** evento.nota, lugares());
    },
    atualizar(estado: EstadoDoJogo, segurado: boolean, dtEmSegundos: number): void {
      const andando = velocidade(estado, dtEmSegundos);
      tocarContinuos(estado, segurado && estado.ferramentaDoChao.limpando, andando, dtEmSegundos);
      if (chiou(estado, andando, dtEmSegundos))
        tocar('cleanSqueak', 1, SOM.limpo.inclinacao, lugaresDoToque());
      const soltou = desfez(estado);
      if (soltou === 0) return;
      const { volumeMinimo, inclinacao } = SOM.torrao;
      tocar('mudClod', volumeMinimo + (1 - volumeMinimo) * soltou, inclinacao, lugaresDoToque());
    },
  };
}
