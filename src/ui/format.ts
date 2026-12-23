import { t } from '../locales';

const UNITS = [
  { size: 1_000_000_000, key: 'number.billion' },
  { size: 1_000_000, key: 'number.million' },
  { size: 1_000, key: 'number.thousand' },
] as const;

/** Corta em uma casa, sem nunca mostrar mais do que se tem. */
export function formatDecimal(value: number, digits = 1): string {
  const factor = 10 ** digits;
  const cut = Math.floor(value * factor + 1e-6) / factor;
  return String(cut).replace('.', ',');
}

/** Dinheiro curto: 950, 1,2 mil, 3,4 mi. */
export function formatMoney(value: number): string {
  const unit = UNITS.find((item) => value >= item.size);
  if (!unit) return String(Math.floor(value));
  return t(unit.key, { value: formatDecimal(value / unit.size) });
}

/** Contagem com ponto de milhar: 10.000. */
export function formatCount(value: number): string {
  return String(Math.floor(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
