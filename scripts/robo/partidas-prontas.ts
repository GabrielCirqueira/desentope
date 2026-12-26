// O robô joga a cidade fazendo tudo e guarda três pontos do caminho, para o F8 de desenvolvimento
// (F51, tópico 200). O começo não precisa de arquivo. Uso: npx vite-node scripts/robo/partidas-prontas.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { LIMITS } from '#aplicacao/partida/armazenamento';
import { parseSave, serializeSave } from '#plataforma/partida-salva/conferir';
import { takeSnapshot } from '#regras/partida/partida-salva';
import { buyWell } from '../../testes/robo/estrategias.ts';
import { playCity } from '../../testes/robo/robo.ts';

const FOLDER = 'src/aplicacao/desenvolvimento/partidas';
const LOOK_AHEAD = -0.1;
const MOMENTS: Record<string, string> = {
  'praça 4': 'praca',
  'market aberta': 'feira',
  'park aberta': 'parque',
};

mkdirSync(FOLDER, { recursive: true });
playCity(buyWell, 1, true, undefined, (moment, state) => {
  const name = MOMENTS[moment];
  if (!name) return;
  // O robô olha para o chão; a pessoa abre a partida olhando para a frente.
  Object.assign(state.player, { pitch: LOOK_AHEAD });
  const text = serializeSave(takeSnapshot(state));
  if (!parseSave(text, LIMITS)) throw new Error(`A partida ${name} não abre`);
  writeFileSync(`${FOLDER}/${name}.json`, text);
  const areas = state.areas.filter((area) => area.done).length;
  console.log(
    `${name}: ${state.region}, ${areas} áreas prontas, $${Math.round(state.money)}, ${Math.round(state.playSeconds / 60)} min`,
  );
});
