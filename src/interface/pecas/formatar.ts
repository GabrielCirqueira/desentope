// Escreve números, dinheiro e tempo do jeito que a pessoa lê.
import { PAINEL } from '#configuracao/painel/painel';
import { t } from '#textos/textos';

const UNIDADES = [
  { size: 1_000_000_000, chave: 'number.billion' },
  { size: 1_000_000, chave: 'number.million' },
] as const;

/** Corta em uma casa, sem nunca mostrar mais do que se tem. */
export function formatarDecimal(valor: number, digitos = 1): string {
  const fator = 10 ** digitos;
  const corte = Math.floor(valor * fator + 1e-6) / fator;
  return String(corte).replace('.', ',');
}

/** Dinheiro sem o cifrão: 950, 1.912.450, 120,5 mi. Inteiro, ele nunca parece parado. */
export function formatarDinheiro(valor: number): string {
  if (valor < PAINEL.dinheiroAbreviadoDesde) return formatarQuantidade(valor);
  const unidade = UNIDADES.find((item) => valor >= item.size);
  if (!unidade) return formatarQuantidade(valor);
  return t(unidade.chave, { valor: formatarDecimal(valor / unidade.size) });
}

/** Contagem com ponto de milhar: 10.000. */
export function formatarQuantidade(valor: number): string {
  return String(Math.floor(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Duração como 1:05:09 ou 12:30. */
export function formatarTempo(totalEmSegundos: number): string {
  const segundos = Math.floor(totalEmSegundos);
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const dois = (valor: number) => String(valor).padStart(2, '0');
  const descanso = `${dois(segundos % 60)}`;
  return horas > 0 ? `${horas}:${dois(minutos)}:${descanso}` : `${minutos}:${descanso}`;
}

/** Duração curta para o resultado: 1h38, ou 42 min. */
export function formatarDuracao(totalEmSegundos: number): string {
  const minutos = Math.floor(totalEmSegundos / 60);
  if (minutos < 60) return t('number.minutes', { valor: minutos });
  return t('number.hours', {
    horas: Math.floor(minutos / 60),
    minutos: String(minutos % 60).padStart(2, '0'),
  });
}
