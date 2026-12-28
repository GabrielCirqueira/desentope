// Com o carrinho perto, a mochila cheia esvazia nele sozinha, e a carga fica no arquivo salvo.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { quantidadeDeCarrinhos } from '#regras/feira/carga-do-carrinho';
import { pegarEspacoLivre, porEmMochila } from '#regras/lixo/mochila/mochila';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '../../apoio/passo-vigiado';

it('enche 5 mochilas entre duas vendas, e salvar e abrir mantém o carrinho', () => {
  const estado = montarEstado({ regiao: 'market', areas: 0 });
  Object.assign(estado.carrinho, { x: estado.jogador.x + 10, z: estado.jogador.z });
  const { capacidade } = pegarNumerosDe(estado);
  for (let vez = 0; vez < 5; vez++) {
    porEmMochila(estado, 0, pegarEspacoLivre(estado, capacidade));
    passo(estado, [], 0.05);
  }
  expect(quantidadeDeCarrinhos(estado)).toBe(4 * capacidade);
  expect(pegarEspacoLivre(estado, capacidade)).toBe(0);

  const aberto = restaurarEstado(JSON.parse(JSON.stringify(tirarRetrato(estado))));
  expect(quantidadeDeCarrinhos(aberto)).toBe(4 * capacidade);
});
