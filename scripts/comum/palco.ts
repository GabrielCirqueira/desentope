// Abre o jogo no palco de provas e devolve o que os roteiros de `scripts/provas/itens/` usam.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import type { Receita } from '#aplicacao/desenvolvimento/receita-do-palco';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { PORTA_DO_JOGO } from './porta.ts';

const URL = `http://localhost:${PORTA_DO_JOGO}/?nolock&soak&palco`;
const TAMANHO = { width: 1280, height: 720 };
const TENTATIVAS_DA_CARGA = 300;

interface Avaliado {
  result?: { value?: unknown };
  exceptionDetails?: { text?: string; exception?: { description?: string } };
}

export type Palco = Awaited<ReturnType<typeof abrirPalco>>;

type Pagina = Awaited<ReturnType<typeof abrirNavegador>>;

/** Roda na página e estoura aqui se estourar lá. */
const criarRodar =
  (pagina: Pagina) =>
  async (codigo: string): Promise<unknown> => {
    const resposta = (await pagina.enviar('Runtime.evaluate', {
      expression: codigo,
      awaitPromise: true,
      returnByValue: true,
    })) as Avaliado;
    if (resposta.exceptionDetails) {
      const { exception, text: texto } = resposta.exceptionDetails;
      throw new Error(`${exception?.description ?? texto}\n  em: ${codigo.slice(0, 200)}`);
    }
    return resposta.result?.value;
  };

async function esperarPalco(rodar: ReturnType<typeof criarRodar>): Promise<void> {
  for (let i = 0; i < TENTATIVAS_DA_CARGA; i++) {
    if (await rodar('!!window.__palco')) return;
    await sleep(200);
  }
  throw new Error('O palco não abriu. O jogo carregou?');
}

/** `inicio`: código que roda na página antes do jogo, a cada abertura. */
export async function abrirPalco(
  pasta: string,
  consulta = '',
  inicio = '',
  chrome: { marcas?: readonly string[]; port?: number } = {},
) {
  mkdirSync(pasta, { recursive: true });
  const pagina = await abrirNavegador('about:blank', chrome.marcas, chrome.port);
  await pagina.enviar('Emulation.setDeviceMetricsOverride', {
    ...TAMANHO,
    deviceScaleFactor: 1,
    mobile: false,
  });
  if (inicio) {
    await pagina.enviar('Page.enable', {});
    await pagina.enviar('Page.addScriptToEvaluateOnNewDocument', { source: inicio });
  }
  const rodar = criarRodar(pagina);
  const abrir = async (extra = consulta): Promise<void> => {
    await pagina.enviar('Page.navigate', { url: URL + extra });
    await sleep(500);
    await esperarPalco(rodar);
  };
  await abrir();
  const chamar = (nome: string, ...args: unknown[]) =>
    rodar(`window.__palco.${nome}(${args.map((arg) => JSON.stringify(arg)).join(', ')})`);
  return {
    rodar,
    abrir,
    /** `ajuste` é o texto de uma função `(s) => { ... }` que mexe no estado antes de gravar. */
    montar: (receita: Omit<Receita, 'ajuste'> = {}, ajuste = '() => {}') =>
      rodar(`window.__palco.montar({ ...${JSON.stringify(receita)}, ajuste: ${ajuste} })`),
    passo: (quantidade = 1) => chamar('passo', quantidade),
    segundos: (segundos: number) => chamar('passo', Math.round(segundos * 60)),
    tecla: (codigo: string, ms?: number) => chamar('tecla', codigo, ms),
    segurar: (codigo: string) => chamar('segurar', codigo),
    soltar: (codigo: string) => chamar('soltar', codigo),
    olharPara: (id: unknown, metros: number, lado = 0) => chamar('olharPara', id, metros, lado),
    /** Passa quadros, sem ir e voltar até a página, até a condição valer. Devolve se valeu. */
    ate: (condicao: string, passosMaximos = 6000) =>
      rodar(
        `((s) => { for (let i = 0; i < ${passosMaximos}; i++) { if (${condicao}) return true; window.__palco.passo(1); } return false; })(window.__palco.estado)`,
      ),
    /** Lê do estado: `estado('s.money')`. */
    estado: (codigo: string) => rodar(`((s) => (${codigo}))(window.__palco.estado)`),
    /** A tela como está, em texto base64. */
    async capturar(formato: 'webp' | 'jpeg', qualidade: number): Promise<string> {
      const foto = await pagina.enviar('Page.captureScreenshot', {
        format: formato,
        quality: qualidade,
      });
      return String(foto.data);
    },
    async foto(nome: string): Promise<void> {
      await chamar('foto', nome);
      // As transições da interface são do navegador, e não do jogo: dá tempo de assentarem.
      await sleep(350);
      const foto = (await pagina.enviar('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 88,
      })) as { data: string };
      writeFileSync(`${pasta}/${nome}.jpg`, Buffer.from(foto.data, 'base64'));
      console.log(`foto ${nome}`);
    },
    erros: pagina.erros,
    fechar: pagina.fechar,
  };
}
