// O retrato do morador no cartão: a foto do modelo dele, tirada pelo gerador de ícones.
import { RETRATOS } from '#configuracao/pedidos/cartao-do-pedido';

export const enderecoDoRetrato = (id: keyof typeof RETRATOS): string =>
  `/icons/3d/portraits/${RETRATOS[id]}.webp`;
