// Abre a versão final e joga nela, sem janela.
//   node scripts/montar/versao-final.ts regioes   a de `dist/`, nas três regiões
//   node scripts/montar/versao-final.ts linux     a de `dist-linux/`: joga 1 minuto, fecha e reabre

import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador, ligar } from '../../testes/horas/chrome-sem-janela.ts';
import { noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { PORTA_DA_PREVIA, PORTA_DO_CHROME } from '../comum/porta.ts';
import { andar, entrar, esperar, foto, PREPARAR, recarregar } from './entrar-no-jogo.ts';

const SEGUNDOS_JOGADOS = 60;

/** Longe da porta das fotos, que podem estar rodando ao mesmo tempo. */
const PORTA_DO_PROGRAMA = PORTA_DO_CHROME + 100;

/** A conferência roda onde não há placa de vídeo: o desenho sai pelo processador. */
const PROGRAMA = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

/** Sem placa, só uma imagem pequena chega a andar. */
const PEQUENO = { width: 240, height: 135, deviceScaleFactor: 1, mobile: false };

const CHAVE_DO_SALVAMENTO = 'bueiro.save';

async function regioes(): Promise<void> {
  const pagina = await abrirNavegador('about:blank');
  try {
    await pagina.enviar('Page.enable');
    await pagina.enviar('Page.addScriptToEvaluateOnNewDocument', { source: PREPARAR });
    await pagina.enviar('Page.navigate', { url: `http://localhost:${PORTA_DA_PREVIA}/` });
    await esperar(pagina, "!!document.querySelector('#app')", 'a página');
    for (const [nome, arquivo] of [
      ['praça', 'praca'],
      ['feira', 'feira'],
      ['parque', 'parque'],
    ] as const) {
      const salvar = JSON.stringify(
        JSON.parse(readFileSync(`src/aplicacao/desenvolvimento/partidas/${arquivo}.json`, 'utf8')),
      );
      // Sair da página grava a partida aberta: a troca é feita já na página nova, antes de o jogo ler.
      const troca = await pagina.enviar('Page.addScriptToEvaluateOnNewDocument', {
        source: `localStorage.setItem('${CHAVE_DO_SALVAMENTO}', ${JSON.stringify(salvar)})`,
      });
      await recarregar(pagina);
      await pagina.enviar('Page.removeScriptToEvaluateOnNewDocument', {
        identifier: troca.identifier,
      });
      await entrar(pagina, 'continuar');
      await andar(pagina, 6);
      await foto(pagina, arquivo);
      const faltando = (await pagina.rodar('window.__missing')) as string[];
      console.log(
        `${nome}: abriu | arquivos que faltaram: ${faltando.length} | erros: ${pagina.erros.length}`,
      );
      for (const linha of [...faltando, ...pagina.erros]) console.log(`  ${linha}`);
      if (faltando.length + pagina.erros.length > 0) process.exitCode = 1;
    }
  } finally {
    pagina.fechar();
  }
}

/** Abre o programa montado, com a pasta de partida num lugar temporário. */
async function abrirPrograma(casa: string) {
  const programa = spawn(
    resolve('dist-linux/simulador-de-gari/simulador-de-gari'),
    [
      '--ozone-platform=headless',
      '--mute-audio',
      ...PROGRAMA,
      `--remote-debugging-port=${PORTA_DO_PROGRAMA}`,
    ],
    { env: { ...process.env, XDG_CONFIG_HOME: casa }, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const registro: string[] = [];
  programa.stdout.on('data', (dados) => registro.push(String(dados)));
  programa.stderr.on('data', (dados) => registro.push(String(dados)));
  const acabou = new Promise<number | null>((pronto) => programa.on('exit', pronto));
  process.on('exit', () => programa.kill());
  try {
    const pagina = await ligar(PORTA_DO_PROGRAMA);
    await pagina.enviar('Page.enable');
    await pagina.enviar('Emulation.setDeviceMetricsOverride', PEQUENO);
    await pagina.enviar('Page.addScriptToEvaluateOnNewDocument', { source: PREPARAR });
    await recarregar(pagina);
    return { pagina, registro, acabou };
  } catch (erro) {
    programa.kill();
    throw new Error(`O programa não abriu:\n${registro.join('')}`, { cause: erro });
  }
}

const SALVAMENTO_DA_LEITURA = `(() => { const s = JSON.parse(localStorage.getItem('${CHAVE_DO_SALVAMENTO}'));
  return s && { dinheiro: Math.round(s.dinheiro * 100) / 100, segundos: Math.round(s.segundosJogados),
    pecas: s.alvos.reduce((sum, t) => sum + t[0], 0) }; })()`;

async function linux(): Promise<void> {
  const casa = mkdtempSync(join(tmpdir(), 'gari-'));
  const primeiro = await abrirPrograma(casa);
  await entrar(primeiro.pagina, 'começar');
  // Qualquer tecla pula o voo do começo.
  await sleep(1500);
  await primeiro.pagina.rodar(
    "window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }))",
  );
  console.log('abriu e começou uma partida');
  await andar(primeiro.pagina, SEGUNDOS_JOGADOS);
  console.log('andou e limpou');
  await foto(primeiro.pagina, 'linux-1-jogando');
  // Fechar a janela é o que a pessoa faz: o jogo grava ao sair.
  await primeiro.pagina.rodar("window.dispatchEvent(new Event('pagehide'))");
  await sleep(500);
  const salvo = JSON.stringify(await primeiro.pagina.rodar(SALVAMENTO_DA_LEITURA));
  await primeiro.pagina.rodar('setTimeout(() => window.close(), 50)');
  console.log(
    `jogou ${SEGUNDOS_JOGADOS} s e fechou, saída ${await primeiro.acabou} | gravado: ${salvo}`,
  );

  const segundo = await abrirPrograma(casa);
  await entrar(segundo.pagina, 'continuar');
  const deNovo = JSON.stringify(await segundo.pagina.rodar(SALVAMENTO_DA_LEITURA));
  await sleep(4000);
  await foto(segundo.pagina, 'linux-2-reaberto');
  const faltando = [
    ...((await primeiro.registro) as string[]).filter((linha) => linha.includes('não encontrado')),
    ...((await segundo.pagina.rodar('window.__missing')) as string[]),
  ];
  const erros = [...primeiro.pagina.erros, ...segundo.pagina.erros];
  await segundo.pagina.rodar('setTimeout(() => window.close(), 50)');
  await segundo.acabou;
  console.log(`reabriu: ${deNovo} | mesma partida: ${deNovo === salvo ? 'sim' : 'NÃO'}`);
  console.log(`arquivos que faltaram: ${faltando.length} | erros: ${erros.length}`);
  for (const linha of [...faltando, ...erros]) console.log(`  ${linha}`);
  if (deNovo !== salvo || faltando.length + erros.length > 0) process.exitCode = 1;
}

const modo = process.argv[2];

if (modo === 'linux') await linux();
else if (noWsl) {
  const servidor = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview'], {
    stdio: 'ignore',
  });
  await sleep(2000);
  process.exitCode = rodarNoWindows('scripts/montar/versao-final.ts', 'regioes');
  servidor.kill();
} else await regioes();

process.exit();
