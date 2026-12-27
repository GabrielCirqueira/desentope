// A ficha de uma loja, antes de comprar: a vantagem para sempre e quanto ela rende por minuto.
import type { RegrasDaLoja } from '#configuracao/reabertura/lojas';
import { aluguelPorMinuto } from '#regras/reabertura/aluguel-das-lojas';
import { type ChaveDoTexto, t } from '#textos/textos';

export function fichaDaLoja(loja: RegrasDaLoja): string {
  const valor = aluguelPorMinuto(loja);
  // Loja barata rende centavos: "$0,42". As outras, sem casa nenhuma.
  const casas = valor < 10 ? 2 : 0;
  const dinheiro = valor.toLocaleString('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
  return t('shop.card', {
    vantagem: t(`perk.${loja.vantagem}` as ChaveDoTexto),
    dinheiro: `$${dinheiro}`,
  });
}
