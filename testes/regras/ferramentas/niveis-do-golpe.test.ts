// Cada nível da marreta e do machado se sente, e os efeitos dela saem no nível prometido.
import { expect, it } from 'vitest';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { NIVEIS_DA_MARRETA } from '#configuracao/ferramentas/golpe/niveis-da-marreta';
import { FERRAMENTAS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { monteDeExemplo } from '#regras/comercio/rendimento-das-ferramentas';
import { medirPecas, prepararMedida, segurarDiante } from '../../apoio/medir-ferramenta';

/** Um golpe que já leva o monte inteiro não tem como render mais. */
function ganhos(ferramenta: IdDaFerramentaDeGari, areas: number, forca: number): number[] {
  const medidas = Array.from(
    { length: 20 },
    (_, i) => medirPecas(ferramenta, i + 1, areas, forca, 10).medido,
  );
  const teto = Math.max(...medidas) * 0.99;
  return medidas.slice(1).flatMap((agora, i) => (agora >= teto ? [] : [agora / (medidas[i] ?? 1)]));
}

it('marreta: cada nível dá pelo menos 25% a mais', () => {
  const lista = ganhos('sledgehammer', 7, 11);
  // Do nível 10 em diante a rachadura já leva o monte inteiro.
  expect(lista.length).toBeGreaterThanOrEqual(8);
  // Em 10 segundos a conta de peças inteiras balança 1%.
  for (const ganho of lista) expect(ganho).toBeGreaterThan(1.24);
});

// Meia pilha no 8 e a inteira no 15 dão passos de 10% nesse trecho.
it('machado: cada nível dá pelo menos 9% a mais', () => {
  const lista = ganhos('axe', 4, 8);
  expect(lista.length).toBeGreaterThanOrEqual(9);
  for (const ganho of lista) expect(ganho).toBeGreaterThan(1.09);
});

it('Escovão: na praça, cada nível alarga a faixa pelo menos 15%', () => {
  const larguras = FERRAMENTAS_DO_CHAO.slice(0, 10).map((chao) => chao.larguraEmMetros);
  larguras.slice(1).forEach((largura, i) => {
    expect(largura / (larguras[i] ?? 1)).toBeGreaterThanOrEqual(1.15);
  });
});

/** Um golpe só, com pouca Força, e o que saiu do monte batido e dos outros. */
function umGolpe(nivel: number, restantes?: number) {
  const estado = prepararMedida('sledgehammer', nivel, 7, 3);
  const alvo = monteDeExemplo(estado, 'sledgehammer');
  if (!alvo) throw new Error('sem monte');
  if (restantes) alvo.pecasRestantes = restantes;
  const soma = (): number =>
    estado.alvos.reduce((total, outro) => total + (outro === alvo ? 0 : outro.pecasRestantes), 0);
  const [batido, vizinhos] = [alvo.pecasRestantes, soma()];
  for (let t = 0; t < 1; t += 1 / 60) segurarDiante(estado, alvo);
  return { doMonte: batido - alvo.pecasRestantes, dosVizinhos: vizinhos - soma() };
}

it.each([
  [4, 0],
  [5, 1],
  [7, 2],
  [9, 3],
])('nível %i: o monte do lado solta %i', (nivel, pecas) => {
  expect(umGolpe(nivel).dosVizinhos).toBe(pecas);
});

it('nível 9: o monte pequeno cai em um golpe, o grande não', () => {
  const { pecasDoMonteQueCai: pequeno } = NIVEIS_DA_MARRETA;
  expect(umGolpe(9, pequeno).doMonte).toBe(pequeno);
  expect(umGolpe(9, pequeno + 1).doMonte).toBeLessThan(pequeno);
  expect(umGolpe(8, pequeno).doMonte).toBeLessThan(pequeno);
});
