// A loja promete o que a ferramenta entrega: o número dela fica a até 10% do medido jogando.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import {
  ITENS_DA_FERRAMENTA,
  ITENS_DA_PESSOA,
  pegarItemDaLoja,
} from '#interface/telas/barraca/artigos';
import {
  forcaDoPuxao,
  monteDeExemplo,
  segundosPorMancha,
} from '#regras/comercio/rendimento-das-ferramentas';
import { potenciaDoGesto } from '#regras/ferramentas/comum/gestos';
import { limiteDoRasteloEm } from '#regras/ferramentas/rastelo/carga-do-rastelo';
import { pegarFerramentaDoChao } from '#regras/lodo/escovao/cabeca-do-escovao';
import { medirPecas, POR_PECA, prepararMedida, segurarDiante } from '../../apoio/medir-ferramenta';

const TOLERANCIA = 0.1;
const NIVEIS = Array.from({ length: 20 }, (_, i) => i + 1);

const ehPerto = (mostrado: number, medido: number, qual: string, folga = 0): void =>
  expect(Math.abs(mostrado - medido), `${qual}: ${mostrado} e ${medido}`).toBeLessThanOrEqual(
    TOLERANCIA * medido + folga,
  );

it.each(POR_PECA)('%s: peças por segundo', (ferramenta, areas, forca) => {
  for (const nivel of NIVEIS) {
    const { mostrado, medido } = medirPecas(ferramenta, nivel, areas, forca);
    ehPerto(mostrado, medido, `${ferramenta} ${nivel}`);
  }
});

it('gancho: a força do puxão', () => {
  for (const nivel of NIVEIS) {
    const estado = prepararMedida('hook', nivel, 5, 11);
    const puxao = potenciaDoGesto(estado, { strength: 1, capacidade: 1, alcanceEmMetros: 1 });
    // Parado, sem as peças a mais que ele prende.
    ehPerto(forcaDoPuxao(nivel), puxao.strength / 0.4 / (puxao.emUmaVez ?? 1), `gancho ${nivel}`);
  }
});

it('mangueira: o tempo por mancha', () => {
  for (const nivel of NIVEIS) {
    const estado = prepararMedida('hose', nivel, 0, 3);
    const mancha = estado.alvos.find(
      ({ tipo, area }) => tipo === 'dirt' && area === estado.indiceDaArea,
    );
    const espera = segundosPorMancha(estado, nivel);
    if (!mancha || espera === null) throw new Error('sem mancha');
    let t = 0;
    for (; t < 30 && mancha.pecasRestantes > 0; t += 1 / 60) segurarDiante(estado, mancha);
    ehPerto(espera, t, `mangueira ${nivel}`, 1 / 60);
  }
});

it('rastelo: as folhas por vez', () => {
  for (const nivel of NIVEIS) {
    const estado = prepararMedida('rake', nivel, 0, 11);
    const folhas = monteDeExemplo(estado, 'rake');
    if (!folhas) throw new Error('sem folhas');
    for (let t = 0; t < 8; t += 1 / 60) {
      folhas.pecasRestantes = folhas.pecas;
      segurarDiante(estado, folhas);
    }
    const presas = estado.cargaDoRastelo.pecas.reduce<number>((soma, n) => soma + (n ?? 0), 0);
    ehPerto(limiteDoRasteloEm(nivel), presas, `rastelo ${nivel}`);
  }
});

it('Escovão: a faixa', () => {
  for (const nivel of NIVEIS) {
    const estado = montarEstado({ niveis: { size: nivel - 1 } });
    const { larguraEmMetros } = pegarFerramentaDoChao(estado);
    ehPerto(FERRAMENTAS_DO_CHAO[nivel - 1]?.larguraEmMetros ?? 0, larguraEmMetros, `${nivel}`);
  }
});

it('na praça, nenhum texto passa do nível 10, e no 10 não se compra mais', () => {
  for (const nivel of NIVEIS.slice(0, 10)) {
    const niveis = { size: nivel - 1 };
    const ferramentas = Object.fromEntries(ITENS_DA_FERRAMENTA.map((id) => [id, nivel]));
    // A regra antiga: nível 10 na praça. A nova tem os tetos por fase, conferidos ao lado.
    const estado = montarEstado({ versaoDoMapa: 1, niveis, ferramentas });
    for (const id of ITENS_DA_FERRAMENTA) {
      const item = pegarItemDaLoja(estado, id);
      expect(item.nivelMaximo).toBe(10);
      expect(item.custo === null).toBe(nivel === 10);
      const faltam = Number(/Faltam? (\d+) níve/.exec(item.marco ?? '')?.[1] ?? 0);
      expect(nivel + faltam, `${id} ${nivel}: ${item.marco}`).toBeLessThanOrEqual(10);
    }
    for (const id of ITENS_DA_PESSOA) expect(pegarItemDaLoja(estado, id).agora).not.toBe('');
  }
});
