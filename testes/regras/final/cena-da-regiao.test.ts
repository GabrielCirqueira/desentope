// A cena que fecha a Feira e o Parque: pular e fechar o jogo no meio dela dão no mesmo.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '../../apoio/passo-vigiado';

const DT = 0.05;

describe.each(['market', 'park'] as const)('cena de %s', (regiao) => {
  it('pular e salvar no meio terminam no mesmo estado, e ela não repete', () => {
    const estado = montarEstado({ regiao, areas: 8, limpo: 100, dinheiro: 1000 });
    estado.brinquedos.anunciado = [];
    // Sem o bueiro aberto a cidade não fecha, e a cena é só a da região.
    estado.finale = { etapa: 'none', segundos: 0 };
    passo(estado, [], DT);
    expect(estado.cenaDaRegiaoEmSegundos).not.toBeNull();
    const reaberto = restaurarEstado(tirarRetrato(estado));
    const eventos = passo(estado, [{ type: 'pularFinal' }], DT);
    expect(eventos.map(({ type }) => type)).toContain('cenaDaRegiaoAcabou');
    expect(estado.cenaDaRegiaoEmSegundos).toBeNull();
    const depois = passo(reaberto, [], DT);
    expect(depois.map(({ type }) => type)).not.toContain('regiaoLimpa');
    expect(tirarRetrato(reaberto)).toEqual(tirarRetrato(estado));
  });
});
