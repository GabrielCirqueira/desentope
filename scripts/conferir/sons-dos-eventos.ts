// Dispara cada acontecimento dos lotes 9 e 10 e confere qual som tocou (lote 10, tópico 198).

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
  [{ type: 'pieceRemoved', indiceDaArea: 0, quantidade: 1 }, ['pullLeaves', 'hand']],
  [{ type: 'pieceHit', indiceDaArea: 0 }, []],
  [{ type: 'targetHit', alvo: 1 }, []],
  [{ type: 'pieceTaken', alvo: 0, area: 0, quantidade: 1 }, ['pick', 'backpackIn']],
  [{ type: 'targetCleared', alvo: 2 }, ['drainOpen', 'drainWhirl']],
  [{ type: 'bigReleased', alvo: 1 }, ['bigRelease', 'truck', 'piano']],
  [{ type: 'areaCleared', area: 0 }, []],
  [{ type: 'pileFell', alvo: 0, desabou: true }, ['bigRelease']],
  [{ type: 'layerCleared', indiceDaArea: 0 }, ['areaClean']],
  [{ type: 'backpackFull' }, ['backpackFull']],
  [{ type: 'plugPulled' }, ['bigRelease']],
  [{ type: 'finaleEnded' }, ['prizeCount']],
  [{ type: 'stallRent', dinheiro: 5 }, ['rent']],
  [{ type: 'regionCleaned', regiao: 'market' }, ['regionClean']],
  [{ type: 'plantStrike' }, ['spade']],
  [{ type: 'plantWatered', indice: 0, dinheiro: 5 }, ['water']],
  [{ type: 'bigBonus', dinheiro: 5, ...lugar }, ['coinsBounce']],
  [{ type: 'toyUsed', id: 'swing-1' }, ['swing', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'seesaw-1' }, ['seesaw', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'slide-1' }, ['slide', 'kidLaugh']],
  [{ type: 'toyUsed', id: 'gazebo' }, ['gazebo']],
  [{ type: 'cityCleaned', perfeito: true }, ['cityClean']],
  [{ type: 'cityParty', perfeito: true }, ['fireworks']],
  [{ type: 'rareRevealed', id: 'watch' }, ['prizeRare']],
  [{ type: 'rareCollected', id: 'watch', dinheiro: 5 }, ['coin']],
  [{ type: 'sold', dinheiro: 5, pecas: 5, bonus: 0, carga: 'part' }, ['sell', 'truck']],
  [{ type: 'saleLanded', pecas: 1, parte: 0.5 }, ['coin']],
  [{ type: 'upgradeBought', melhoria: 'strength', nivel: 1 }, ['buy']],
  [{ type: 'toolChanged', ferramenta: 'shovel' }, ['prizeTool']],
  [{ type: 'regionEntered', regiao: 'market' }, ['curtainUp']],
  [{ type: 'toolBought', ferramenta: 'rake', nivel: 1 }, ['buy']],
  [{ type: 'wrongTool', precisar: 'rake' }, ['backpackFull']],
  [{ type: 'targetLocked', alvo: 0 }, ['backpackFull']],
  [{ type: 'hookThrown', alvo: 0 }, ['hook']],
  [{ type: 'hookStuck', alvo: 0 }, ['hook']],
  [
    { type: 'shovelThrown', quality: 'good', carga: 1, pecas: 1, cacamba: null },
    ['shovel', 'cleanStep'],
  ],
  [{ type: 'swingStruck', ferramenta: 'axe', alvo: 0, pecas: 1 }, ['pullWood']],
  [{ type: 'crackRan', x: 0, y: 0, z: 0, giro: 0 }, ['bigRelease']],
  [{ type: 'pileWashed', alvo: 0 }, ['cleanStep']],
  [
    { type: 'rakeReleased', guardado: 1, derramado: 0, dinheiro: 1 },
    ['pullLeaves', 'backpackIn', 'coin'],
  ],
  [{ type: 'combo', passo: 1 }, ['pick']],
  [{ type: 'repairDone', indice: 0, ponta: 0, tipo: 'repair' }, ['hammer']],
  [{ type: 'repairDone', indice: 0, ponta: 0, tipo: 'stall' }, ['stallBuild', 'hammer']],
  [{ type: 'repairDone', indice: 0, ponta: 0, tipo: 'plant' }, ['plant']],
  [{ type: 'repairDone', indice: 0, ponta: 0, tipo: 'toy' }, ['hammer', 'kidLaugh']],
  [{ type: 'shopStrain', indice: 0 }, ['pry']],
  [{ type: 'shopPlank', indice: 0, plank: 1 }, ['plank']],
  [{ type: 'shopOpened', indice: 0 }, ['steelDoor']],
  [{ type: 'regionOpened', regiao: 'market' }, ['steelDoor']],
  [{ type: 'regionEnter', regiao: 'market' }, ['curtainDown']],
  [{ type: 'rentPaid', indice: 0, dinheiro: 5 }, ['rent']],
  [{ type: 'requestOffered', regra: 0 }, ['requestOffer']],
  [{ type: 'requestAccepted', regra: 0 }, ['requestAccept']],
  [{ type: 'tomatoPicked' }, ['coin']],
  [{ type: 'requestDone', regra: 0, dinheiro: 5 }, ['requestDone']],
  [{ type: 'dogFound' }, ['dog']],
  [{ type: 'dogBarked' }, ['dog']],
  [{ type: 'petted', bicho: 'dog' }, []],
];

let bad = 0;
for (const [evento, expected] of CASES) {
  heard.length = 0;
  reagir(evento);
  const ok = expected.every((nome) => heard.includes(nome));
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
