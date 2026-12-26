// O robô limpa a praça com várias sementes, em paralelo, e mostra as metas do ritmo numa tabela.
// Uso: npx vite-node scripts/medir/ritmo.ts [sementes]
// Para experimentar sem mexer nos arquivos: PREMIO=20 GRANDE=1.25 LODO=0.18 antes do comando.
import { spawn } from 'node:child_process';
import { REGRAS_DO_ALVO } from '#configuracao/lixo/tipos-de-alvo';
import { FERRAMENTA_DO_CHAO } from '#configuracao/lodo/escovoes';
import { CAPITULO } from '#configuracao/missoes/capitulos';
import { ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { pegarMaiorEspera, pegarMaiorPausa } from '../../testes/robo/corrida.ts';
import { comprarBem } from '../../testes/robo/estrategias.ts';
import { formatarTempo } from '../../testes/robo/relatorio.ts';
import { jogarPraca } from '../../testes/robo/robo.ts';

const JUNTOS = 6;
const MARCA = '#ritmo ';

interface Resultado {
  semente: number;
  tudo: boolean;
  total: number;
  espera: number;
  pausa: number;
  grande: number;
  capitulos: number[];
  lodo: number[];
}

function experimentar(): void {
  const { PREMIO, GRANDE, LODO } = process.env;
  if (PREMIO) Object.assign(CAPITULO, { premioEmSegundos: Number(PREMIO) });
  if (GRANDE) Object.assign(REGRAS_DO_ALVO.big, { fatorDoValor: Number(GRANDE) });
  if (LODO) Object.assign(FERRAMENTA_DO_CHAO, { dinheiroPorMetroDaResistencia: Number(LODO) });
}

function jogar(semente: number, tudo: boolean): Resultado {
  const corrida = jogarPraca(
    comprarBem,
    semente,
    'easy',
    tudo,
    undefined,
    ORDEM_DA_FERRAMENTA_DO_ROBO,
  );
  return {
    semente,
    tudo,
    total: corrida.totalEmSegundos,
    espera: pegarMaiorEspera(corrida),
    pausa: pegarMaiorPausa(corrida),
    grande: (corrida.atividadeEmSegundos.big ?? 0) / corrida.totalEmSegundos,
    capitulos: [0, 1].map((area) => corrida.capitulosEmSegundos[`chapter/plaza/${area}`] ?? 0),
    lodo: corrida.ganhoPorArea.map(({ lodo, material }) => lodo / Math.max(1, material)),
  };
}

const chamar = (semente: number, tudo: boolean): Promise<Resultado> =>
  new Promise((resolver, falhar) => {
    const filho = spawn('npx', ['vite-node', 'scripts/medir/ritmo.ts', `${semente}`, `${tudo}`], {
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

const porcento = (parte: number): string => `${(100 * parte).toFixed(1)}%`;
const media = (valores: number[]): number =>
  valores.reduce((soma, valor) => soma + valor, 0) / valores.length;

function mostrar(nome: string, partidas: Resultado[]): void {
  const totais = partidas.map(({ total }) => total);
  const maior = (campo: 'espera' | 'pausa' | 'grande') =>
    Math.max(...partidas.map((partida) => partida[campo]));
  console.log(
    `${nome}: média ${formatarTempo(media(totais))}, de ${formatarTempo(Math.min(...totais))} a ${formatarTempo(Math.max(...totais))}; ` +
      `maior espera ${formatarTempo(maior('espera'))}; maior tempo sem novidade ${formatarTempo(maior('pausa'))}; ` +
      `em objetos grandes, até ${porcento(maior('grande'))}`,
  );
  const areas = partidas[0]?.lodo.map((_, area) =>
    porcento(media(partidas.map(({ lodo }) => lodo[area] ?? 0))),
  );
  console.log(`  lodo sobre o material, por área: ${areas?.join(' ')}`);
  const capitulos = [0, 1].map((area) =>
    formatarTempo(Math.max(...partidas.map((partida) => partida.capitulos[area] ?? 0))),
  );
  console.log(`  capítulos 1 e 2 prontos: até ${capitulos.join(' e ')}`);
}

experimentar();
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
