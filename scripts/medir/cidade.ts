// O robô joga as três regiões com várias sementes, em paralelo, e mostra quanto cada uma levou.
// Uso: npx vite-node scripts/medir/cidade.ts [sementes]
import { spawn } from 'node:child_process';
import { ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { formatarTempo } from '../../testes/robo/relatorio.ts';
import { jogarCidade } from '../../testes/robo/robo.ts';

const JUNTOS = 6;
const MARCA = '#cidade ';
const REGIOES = ['praça', 'feira', 'parque'] as const;

interface Resultado {
  tudo: boolean;
  /** Quando cada região acabou, em segundos de jogo. */
  fins: number[];
  /** A maior espera entre duas compras dentro de cada região. */
  esperas: number[];
  terminou: boolean;
}

function jogar(semente: number, tudo: boolean): Resultado {
  const corrida = jogarCidade(comprarBem, semente, tudo, ORDEM_DA_FERRAMENTA_DO_ROBO);
  const fimDe = (nome: string): number => {
    const marca = corrida.marcas.find((texto) => texto.startsWith(nome));
    return Number(marca?.split(' ').at(-1) ?? 0);
  };
  const fins = [fimDe('praça'), fimDe('market limpa'), fimDe('park limpa')];
  const esperas = fins.map((fim, i) => {
    const comeco = fins[i - 1] ?? 0;
    const pagos = corrida.pagoEmSegundos.filter((quando) => quando > comeco && quando <= fim);
    return Math.max(0, ...pagos.map((quando, n) => quando - (pagos[n - 1] ?? comeco)));
  });
  return { tudo, fins, esperas, terminou: corrida.estado.terminado };
}

const chamar = (semente: number, tudo: boolean): Promise<Resultado> =>
  new Promise((resolver, falhar) => {
    const filho = spawn('npx', ['vite-node', 'scripts/medir/cidade.ts', `${semente}`, `${tudo}`], {
      env: { ...process.env, FILHO: '1' },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    let texto = '';
    filho.stdout.on('data', (parte) => {
      texto += parte;
    });
    filho.on('close', () => {
      const linha = texto.split('\n').find((item) => item.startsWith(MARCA));
      if (linha) resolver(JSON.parse(linha.slice(MARCA.length)));
      else falhar(new Error(`a semente ${semente} não terminou`));
    });
  });

function mostrar(nome: string, partidas: Resultado[]): void {
  const faixa = (valores: number[]): string => {
    const media = valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
    return `${formatarTempo(media)} (${formatarTempo(Math.min(...valores))} a ${formatarTempo(Math.max(...valores))})`;
  };
  console.log(
    `${nome}, ${partidas.length} partidas, ${partidas.filter((p) => p.terminou).length} até o fim`,
  );
  for (const [i, regiao] of REGIOES.entries()) {
    const duracoes = partidas.map(({ fins }) => (fins[i] ?? 0) - (fins[i - 1] ?? 0));
    const espera = Math.max(...partidas.map(({ esperas }) => esperas[i] ?? 0));
    console.log(`  ${regiao}: ${faixa(duracoes)}; maior espera ${formatarTempo(espera)}`);
  }
  console.log(`  cidade: ${faixa(partidas.map(({ fins }) => fins.at(-1) ?? 0))}`);
}

if (process.env.FILHO) {
  const [semente, tudo] = process.argv.slice(-2);
  console.log(MARCA + JSON.stringify(jogar(Number(semente), tudo === 'true')));
} else {
  const quantas = Number(process.argv[2]) || 10;
  const fila = [false, true].flatMap((tudo) =>
    Array.from({ length: quantas }, (_, i) => ({ semente: i + 1, tudo })),
  );
  const prontos: Resultado[] = [];
  const trabalhar = async (): Promise<void> => {
    for (let item = fila.shift(); item; item = fila.shift())
      prontos.push(await chamar(item.semente, item.tudo));
  };
  await Promise.all(Array.from({ length: JUNTOS }, trabalhar));
  mostrar(
    'Só limpando',
    prontos.filter(({ tudo }) => !tudo),
  );
  mostrar(
    'Fazendo tudo',
    prontos.filter(({ tudo }) => tudo),
  );
}
