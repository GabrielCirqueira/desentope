// A partida salva continua no mapa em que começou; a nova nasce no mapa novo.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { SALVAMENTO } from '#configuracao/partida/salvamento';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';

const PASTA = 'testes/partidas-antigas';

function abrir(texto: string): EstadoDoJogo {
  const lido = interpretarSalvamento(texto, LIMITES);
  if (!lido) throw new Error('a partida não abriu');
  return restaurarEstado(lido);
}

const guardar = (estado: EstadoDoJogo): string => empacotarSalvamento(tirarRetrato(estado));

it.each(readdirSync(PASTA))('%s abre no mapa antigo, igual depois de salvar de novo', (nome) => {
  const texto = readFileSync(`${PASTA}/${nome}`, 'utf8');
  const estado = abrir(texto);
  expect(estado.versaoDoMapa).toBe(1);
  expect(estado.dinheiro).toBe(JSON.parse(texto).money);
  const volta = abrir(guardar(estado));
  expect([volta.versaoDoMapa, volta.areas, volta.dinheiro, volta.ferramentas]).toEqual([
    1,
    estado.areas,
    estado.dinheiro,
    estado.ferramentas,
  ]);
});

it('partida nova guarda o mapa novo ao salvar e abrir', () => {
  const estado = abrir(guardar(criarEstadoInicial(5)));
  expect(estado.versaoDoMapa).toBe(SALVAMENTO.versaoDoMapa);
});
