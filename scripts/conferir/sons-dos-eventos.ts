// Dispara cada acontecimento da cidade e confere qual som tocou.

import { execFileSync } from 'node:child_process';
import { MONTAGEM_DA_BARRACA } from '#configuracao/feira/montagem-da-barraca';
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import { MOVIMENTO_DO_BRINQUEDO } from '#configuracao/parque/movimento-dos-brinquedos';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { DESENHO_DA_REABERTURA } from '#configuracao/regioes/portoes-na-tela';
import { type NomeDoSom, SONS } from '#configuracao/som/sons';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { MotorDoAudio } from '#som/motor/motor-de-som';
import { criarReacoesDoSom } from '#som/reacoes/reacoes';
import { SONS_DO_EVENTO } from '#som/reacoes/som-de-cada-evento';

const heard: string[] = [];
const audio = {
  tocar: (nome: string) => heard.push(nome),
  musica: { abaixar: () => undefined },
} as unknown as MotorDoAudio;
const reagir = criarReacoesDoSom(audio, () => ({
  dano: 0,
  ferramenta: 'hand',
  // Alvo 0 é solto, 1 o piano, 2 um ralo.
  descrever: (alvo) =>
    alvo === 1
      ? { tipo: 'big', model: 'piano' }
      : { tipo: alvo === 2 ? 'drain' : 'loose', model: null },
}));

type Amostra = [EventoDoJogo, readonly string[]];
const lugar = { x: 0, z: 0 };
/** Um exemplo de cada acontecimento e o que precisa tocar; lista vazia: não toca nada próprio. */
const CASES: readonly Amostra[] = [
  [{ type: 'pecaTirada', indiceDaArea: 0, quantidade: 1 }, ['pullLeaves', 'hand']],
  [{ type: 'pecaAtingida', indiceDaArea: 0 }, []],
  [{ type: 'alvoAtingido', alvo: 1 }, []],
  [{ type: 'pecaLevada', alvo: 0, area: 0, quantidade: 1 }, ['pick', 'backpackIn']],
  [{ type: 'alvoLimpo', alvo: 2 }, ['drainOpen', 'drainWhirl']],
  [{ type: 'grandeSolto', alvo: 1 }, ['bigRelease', 'truck', 'piano']],
  [{ type: 'areaLimpa', area: 0 }, []],
  [{ type: 'monteCaiu', alvo: 0, leva: 2, desabou: true }, ['bigRelease']],
  [{ type: 'areaEsvaziada', indiceDaArea: 0 }, ['areaClean']],
  [{ type: 'mochilaCheia' }, ['backpackFull']],
  [{ type: 'tampaoPuxado' }, ['bigRelease']],
  [{ type: 'finalAcabou' }, ['prizeCount']],
  [{ type: 'aluguelDaBarraca', dinheiro: 5 }, ['rent']],
  [{ type: 'regiaoLimpa', regiao: 'market' }, ['regionClean']],
  [{ type: 'plantioBatida' }, ['spade']],
  [{ type: 'plantaRegada', indice: 0, dinheiro: 5 }, ['water']],
  [{ type: 'bonusDoGrande', dinheiro: 5, ...lugar }, ['coinsBounce']],
  [{ type: 'brinquedoUsado', id: 'swing-1' }, ['swing', 'kidLaugh']],
  [{ type: 'brinquedoUsado', id: 'seesaw-1' }, ['seesaw', 'kidLaugh']],
  [{ type: 'brinquedoUsado', id: 'slide-1' }, ['slide', 'kidLaugh']],
  [{ type: 'brinquedoUsado', id: 'gazebo' }, ['gazebo']],
  [{ type: 'cidadeLimpa', perfeito: true }, ['cityClean']],
  [{ type: 'festaDaCidade', perfeito: true }, ['fireworks']],
  [{ type: 'raroRevelado', id: 'watch' }, ['prizeRare']],
  [{ type: 'raroColetado', id: 'watch', dinheiro: 5 }, ['coin']],
  [{ type: 'vendido', dinheiro: 5, pecas: 5, bonus: 0, carga: 'part' }, ['sell', 'truck']],
  [{ type: 'vendaCaiu', pecas: 1, parte: 0.5, area: 0, cheio: 0.1 }, ['coin', 'binLight']],
  [{ type: 'melhoriaComprada', melhoria: 'strength', nivel: 1 }, ['buy']],
  [{ type: 'ferramentaTrocada', ferramenta: 'shovel' }, ['prizeTool']],
  [{ type: 'entrouNaRegiao', regiao: 'market', primeiraVez: true }, ['curtainUp']],
  [{ type: 'ferramentaComprada', ferramenta: 'rake', nivel: 1 }, ['buy']],
  [{ type: 'ferramentaErrada', precisar: 'rake' }, ['backpackFull']],
  [{ type: 'alvoPreso', alvo: 0 }, ['backpackFull']],
  [{ type: 'ganchoJogado', alvo: 0 }, ['hook']],
  [{ type: 'ganchoPreso', alvo: 0 }, ['hook']],
  [
    { type: 'paJogada', qualidade: 'good', carga: 1, pecas: 1, cacamba: null },
    ['shovel', 'cleanStep'],
  ],
  [{ type: 'golpeAcertou', ferramenta: 'axe', alvo: 0, pecas: 1 }, ['pullWood']],
  [{ type: 'rachaduraCorreu', x: 0, y: 0, z: 0, giro: 0 }, ['bigRelease']],
  [{ type: 'monteLavado', alvo: 0 }, ['cleanStep']],
  [
    { type: 'rasteloSolto', guardado: 1, derramado: 0, dinheiro: 1 },
    ['pullLeaves', 'backpackIn', 'coin'],
  ],
  [{ type: 'sequencia', passo: 1 }, ['pick']],
  [{ type: 'consertoPronto', indice: 0, ponta: 0, tipo: 'repair' }, ['hammer']],
  [{ type: 'consertoPronto', indice: 0, ponta: 0, tipo: 'stall' }, ['stallBuild', 'hammer']],
  [{ type: 'consertoPronto', indice: 0, ponta: 0, tipo: 'plant' }, ['plant']],
  [{ type: 'consertoPronto', indice: 0, ponta: 0, tipo: 'toy' }, ['hammer', 'kidLaugh']],
  [{ type: 'lojaForcada', indice: 0 }, ['pry']],
  [{ type: 'tabuaDaLoja', indice: 0, tabua: 1 }, ['plank']],
  [{ type: 'lojaAberta', indice: 0 }, ['steelDoor']],
  [{ type: 'regiaoAberta', regiao: 'market' }, ['steelDoor']],
  [{ type: 'passarPeloPortao', regiao: 'market' }, ['curtainDown']],
  [{ type: 'aluguelPago', indice: 0, dinheiro: 5 }, ['rent']],
  [{ type: 'pedidoOferecido', regra: 0 }, ['requestOffer']],
  [{ type: 'pedidoAceito', regra: 0 }, ['requestAccept']],
  [{ type: 'tomateCatado' }, ['coin']],
  [{ type: 'passoPronto', regiao: 'plaza', area: 0 }, ['cleanStep']],
  [{ type: 'capituloPronto', regiao: 'plaza', area: 0, dinheiro: 5 }, ['requestDone']],
  [{ type: 'pedidoCumprido', mandante: null, regra: 0, dinheiro: 5 }, ['requestDone']],
  [{ type: 'cachorroEncontrado' }, ['dog']],
  [{ type: 'cachorroLatiu' }, ['dog']],
  [{ type: 'bichoAcariciado', bicho: 'dog' }, []],
];

let bad = 0;
for (const [evento, esperado] of CASES) {
  heard.length = 0;
  reagir(evento);
  const ok = esperado.every((nome) => heard.includes(nome));
  if (!ok) bad++;
  console.log(
    `${ok ? 'ok ' : 'ERRO'} ${evento.type}${'id' in evento ? ` ${evento.id}` : ''}: ${heard.join(', ')}`,
  );
}
const faltando = Object.keys(SONS_DO_EVENTO).filter(
  (type) => !CASES.some(([evento]) => evento.type === type),
);
console.log(`Acontecimentos sem exemplo: ${faltando.join(', ') || 'nenhum'}`);

const segundos = (nome: NomeDoSom): number =>
  Math.max(
    ...SONS[nome].arquivos.map((arquivo) =>
      Number(
        execFileSync('ffprobe', [
          '-v',
          'error',
          '-show_entries',
          'format=duration',
          '-of',
          'csv=p=0',
          `public/${arquivo}`,
        ]),
      ),
    ),
  );

/** O tempo de cada som contra o da animação que ele acompanha. */
const TEMPOS: readonly [NomeDoSom, string, number][] = [
  ['steelDoor', 'a porta de aço enrolando', DESENHO_DA_REABERTURA.portaDeEnrolarAbertaEmSegundos],
  ['stallBuild', 'a barraca montando', MONTAGEM_DA_BARRACA.segundos],
  ['plank', 'a tábua caindo', DESENHO_DA_REABERTURA.quedaDaTabuaEmSegundos],
  ['hammer', 'a troca do conserto', CONSERTO.trocaEmSegundos],
  ['fireworks', 'os fogos no céu', DESENHO_DO_FINAL.fogosEmSegundos],
  [
    'slide',
    'subir e escorregar',
    MOVIMENTO_DO_BRINQUEDO.slide.subidaEmSegundos +
      MOVIMENTO_DO_BRINQUEDO.slide.paraBaixoEmSegundos,
  ],
  ['swing', 'uma ida e volta do balanço', MOVIMENTO_DO_BRINQUEDO.swing.periodoEmSegundos],
  ['seesaw', 'um sobe e desce', MOVIMENTO_DO_BRINQUEDO.seesaw.periodoEmSegundos],
  ['regionClean', 'a foto da região', FINAL.fotoEmSegundos],
  ['cityClean', 'a festa na fonte', FINAL.comemoracaoEmSegundos],
];
console.log('\nsom | toca | animação | dura');
for (const [nome, que, animacao] of TEMPOS) {
  console.log(`${nome} | ${segundos(nome).toFixed(2)} s | ${que} | ${animacao.toFixed(2)} s`);
}
console.log(
  `marteladas da barraca em ${MONTAGEM_DA_BARRACA.marretaEmSegundos.join(', ')} s; etapas em ${MONTAGEM_DA_BARRACA.passos.map((passo) => passo.fimEmSegundos).join(', ')} s`,
);
process.exit(bad || faltando.length ? 1 : 0);
