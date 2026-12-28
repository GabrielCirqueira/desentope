// O robô joga a cidade fazendo tudo e guarda três pontos do caminho, para o F8 de desenvolvimento
//. O começo não precisa de arquivo. Uso: chamado de dentro de um teste do Vitest, que já entende os atalhos.
import { mkdirSync, writeFileSync } from 'node:fs';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { tirarRetrato } from '#regras/partida/partida-salva';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { jogarCidade } from '../../testes/robo/robo.ts';

const PASTA = 'src/aplicacao/desenvolvimento/partidas';
const OLHAR_ADIANTE = -0.1;
const MOMENTOS: Record<string, string> = {
  'praça 4': 'praca',
  'market aberta': 'feira',
  'park aberta': 'parque',
};

mkdirSync(PASTA, { recursive: true });
jogarCidade(comprarBem, 1, true, ORDEM_DA_FERRAMENTA_DO_ROBO, (momento, estado) => {
  const nome = MOMENTOS[momento];
  if (!nome) return;
  // O robô olha para o chão; a pessoa abre a partida olhando para a frente.
  Object.assign(estado.jogador, { inclinacao: OLHAR_ADIANTE });
  const texto = empacotarSalvamento(tirarRetrato(estado));
  if (!interpretarSalvamento(texto, LIMITES)) throw new Error(`A partida ${nome} não abre`);
  writeFileSync(`${PASTA}/${nome}.json`, texto);
  const areas = estado.areas.filter((area) => area.done).length;
  console.log(
    `${nome}: ${estado.regiao}, ${areas} áreas prontas, $${Math.round(estado.dinheiro)}, ${Math.round(estado.segundosJogados / 60)} min`,
  );
});
