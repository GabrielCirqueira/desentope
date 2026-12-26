// O retrato do morador no cartão: um rosto desenhado por código, com as cores dele.
import { RETRATOS } from '#configuracao/pedidos/cartao-do-pedido';

export function svgDoRetrato(id: keyof typeof RETRATOS): string {
  const { pele, cabelo, camisa } = RETRATOS[id];
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#bfe3ff"/><path d="M8 48c0-10 7-14 16-14s16 4 16 14Z" fill="${camisa}"/><circle cx="24" cy="22" r="12" fill="${pele}"/><path d="M12 20c0-8 5-13 12-13s12 5 12 13c-4-2-7-5-8-7-3 4-9 7-16 7Z" fill="${cabelo}"/><circle cx="20" cy="23" r="1.8" fill="#14264d"/><circle cx="28" cy="23" r="1.8" fill="#14264d"/><path d="M20 28q4 3 8 0" stroke="#14264d" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
}
