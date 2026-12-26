// O som do Escovão: o atrito, a lama empurrada, o chiado no limpo, os torrões e os blocos.
import { JOGADOR } from '#configuracao/jogador/corpo';
import type { TipoDaFerramentaDoChao } from '#configuracao/lodo/escovoes';
import { SOM_DO_ESCOVAO as SOM } from '#configuracao/som/escovao';
import type { NomeDoSom } from '#configuracao/som/sons';
import { criarRolo } from '#regras/lodo/encher-o-rolo';
import { ehLodoGrosso, pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { pegarEspessuraEm } from '#regras/lodo/grade-do-lodo';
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
  return (
    nome: NomeDoSom,
    volume: number,
    inclinacao: number,
    lugares: number = SOM.toquesMaximos,
  ): void => {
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

export function criarSomDoEscovao(audio: MotorDoAudio) {
  const tocar = criarToques(audio);
  const velocidade = criarVelocidade();
  const encher = criarRolo();
  let tocando: NomeDoSom = 'floorScrub';
  let esperaDoToque = 0;
  let ultimoBlocoEmMs = 0;

  /** A lama que se empurra, ou a borracha chiando onde já está limpo. */
  const tocarContato = (estado: EstadoDoJogo, andando: number, dtEmSegundos: number): void => {
    esperaDoToque -= dtEmSegundos;
    const cabeca = estado.ferramentaDoChao;
    if (!cabeca.limpando || andando < 0.1 || esperaDoToque > 0) return;
    if (cabeca.tirado === 0) {
      esperaDoToque = SOM.limpo.vaoEmSegundos;
      tocar('cleanSqueak', 1, SOM.limpo.inclinacao, SOM.toquesDaLama);
      return;
    }
    esperaDoToque = SOM.lama.vaoEmSegundos;
    const grosso = Math.min(
      1,
      pegarEspessuraEm(estado.lodo, cabeca.x, cabeca.z) / SOM.lama.espessuraCheia,
    );
    const volume = SOM.lama.volumeMinimo + (1 - SOM.lama.volumeMinimo) * grosso;
    tocar('mudPush', volume, SOM.lama.inclinacao, SOM.toquesDaLama);
  };

  return {
    reagir(evento: EventoDoJogo): void {
      if (evento.type !== 'blocoLimpo') return;
      const agora = performance.now();
      if (agora - ultimoBlocoEmMs < SOM.bloco.vaoEmSegundos * 1000) return;
      ultimoBlocoEmMs = agora;
      const { base, passoDaInclinacao } = SOM.bloco;
      tocar('blockClean', 1, base * passoDaInclinacao ** evento.nota);
    },
    atualizar(estado: EstadoDoJogo, segurado: boolean, dtEmSegundos: number): void {
      const cabeca = estado.ferramentaDoChao;
      const ferramenta = pegarFerramentaDoChao(estado);
      const desejado = ATRITOS[ferramenta.tipo];
      if (desejado !== tocando) audio.somContinuo(tocando, false);
      tocando = desejado;
      const andando = velocidade(estado, dtEmSegundos);
      const grosso = ehLodoGrosso(estado);
      const { atrito } = SOM;
      const nivel = grosso ? atrito.grosso : cabeca.tirado > 0 ? atrito.pelicula : atrito.limpo;
      const taxa = (1 + SOM.subidaComAVelocidade * andando) * (grosso ? SOM.inclinacaoDoGrosso : 1);
      audio.somContinuo(tocando, segurado && cabeca.limpando, nivel, taxa);
      tocarContato(estado, andando, dtEmSegundos);
      const { soltou } = encher(estado, ferramenta.larguraEmMetros, dtEmSegundos);
      if (soltou === 0) return;
      const { volumeMinimo, inclinacao } = SOM.torrao;
      tocar('mudClod', volumeMinimo + (1 - volumeMinimo) * soltou, inclinacao);
    },
  };
}
