// Da praça pronta até a Feira: rápido, de graça e sem abrir a lista de missões.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarDicaDaReabertura } from '#regras/reabertura/o-que-mostrar-na-mira';
import { abrirRegiao, precoDoPortao } from '#regras/regioes/portoes';
import { passo } from '../../apoio/passo-vigiado';
import { andar } from '../../robo/andar-e-vender';
import { criarCorrida, criarSessao } from '../../robo/corrida';

const DT = 0.05;

function pracaPronta(dinheiro: number): EstadoDoJogo {
  const estado = montarEstado({ regiao: 'plaza', areas: AREAS.length, dinheiro });
  estado.finale = { etapa: 'draining', segundos: 0 };
  passo(estado, [{ type: 'pularFinal' }], DT);
  return estado;
}

/** O robô anda até a seta e segura E no portão: um aperto abre, outro entra. */
function irAteAFeira(estado: EstadoDoJogo): number {
  const comeco = estado.segundosJogados;
  const sessao = criarSessao(criarCorrida(estado), () => null, { reabre: false, carrinho: false });
  const { x, z } = estado.missoes.ponto ?? { x: 0, z: 0 };
  // O robô conta o tempo do caminho; o lugar quem põe é o teste, diante da grade.
  andar(sessao, x, z);
  Object.assign(estado.jogador, { x: x - 1.8, z, giro: -Math.PI / 2 });
  for (let n = 0; n < 200 && estado.regiao === 'plaza'; n++) {
    const apertar = n % 30 !== 0;
    for (const evento of passo(estado, apertar ? [{ type: 'segurarE' }] : [], DT))
      if (evento.type === 'passarPeloPortao')
        passo(estado, [{ type: 'entrarNaRegiao', regiao: evento.regiao }], DT);
  }
  return estado.segundosJogados - comeco;
}

it('do fim da cena até a Feira leva menos de 40 segundos, sem gastar nada', () => {
  for (const pelaTela of [true, false]) {
    const estado = pracaPronta(20_000);
    expect(precoDoPortao(estado, 'market')).toBe(0);
    const antes = estado.dinheiro;
    expect(estado.missoes.ponto).toMatchObject({ x: 23.5, z: 0 });
    if (pelaTela) {
      const eventos = passo(estado, [{ type: 'irAoPortao', regiao: 'market' }], DT);
      expect(eventos.map(({ type }) => type)).toContain('regiaoAberta');
    }
    expect(irAteAFeira(estado)).toBeLessThan(40);
    expect(estado.regiao).toBe('market');
    expect(estado.dinheiro).toBeGreaterThanOrEqual(antes);
  }
});

it('quem já tinha aberto a Feira não perde nada nem recebe de volta', () => {
  const estado = montarEstado({ regiao: 'plaza', areas: 6, dinheiro: 20_000 });
  expect(precoDoPortao(estado, 'market')).toBe(15_000);
  expect(abrirRegiao(estado, 'market', [])).toBe(true);
  const depois = estado.dinheiro;
  estado.finale = { etapa: 'done', segundos: 0 };
  const eventos = passo(estado, [{ type: 'irAoPortao', regiao: 'market' }], DT);
  expect(eventos.map(({ type }) => type)).not.toContain('regiaoAberta');
  expect(estado.regioesAbertas.filter((id) => id === 'market')).toHaveLength(1);
  expect(estado.dinheiro).toBeGreaterThanOrEqual(depois);
  expect(estado.dinheiro).toBeLessThan(depois + 100);
});

it('o Parque continua com o preço dele', () => {
  expect(precoDoPortao(pracaPronta(100_000), 'park')).toBe(60_000);
});

it('na chegada, a volta só aparece perto e olhando para o portão', () => {
  const estado = pracaPronta(0);
  passo(estado, [{ type: 'irAoPortao', regiao: 'market' }], DT);
  passo(estado, [{ type: 'entrarNaRegiao', regiao: 'market' }], DT);
  expect(pegarDicaDaReabertura(estado).tipo).not.toBe('gate');
  estado.jogador.giro += Math.PI;
  expect(pegarDicaDaReabertura(estado)).toMatchObject({ tipo: 'gate', to: 'plaza' });
});
