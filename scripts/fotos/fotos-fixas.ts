// Tira 8 fotos fixas da praça em 1920 × 1080 e guarda em docs/historico/progresso/fotos/<tópico>/.
// Uso: make fotos T=61   (o jogo precisa estar rodando: make dev-navegador)
// Chrome: CHROME=caminho do navegador. Sem placa de vídeo: ANGLE=d3d11-warp.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const topic = process.argv[2] ?? 'sem-topico';
const PARA_FORA = process.env.FOTOS_OUT ?? `docs/historico/progresso/fotos/${topic}`;
const TENTATIVAS_DA_ABERTURA = 100;
const ESPERA_DA_ABERTURA_EM_MS = 300;
const ASSENTAMENTO_EM_MS = 1500;
const INCLINACAO_PARA_BAIXO = -1.25;

interface Desenho {
  nome: string;
  x: number;
  z: number;
  giro: number;
  inclinacao: number;
}

// Os ângulos seguem a câmera do jogo: yaw 0 olha para -Z (para o centro da praça).
const DESENHOS: Desenho[] = [
  { nome: '1-partida', x: 0, z: 19.2, giro: 0, inclinacao: 0 },
  { nome: '2-na-agua', x: 0, z: 6, giro: 0, inclinacao: -0.05 },
  { nome: '3-predios', x: 0, z: -14, giro: Math.PI, inclinacao: 0.05 },
  { nome: '4-contra-o-sol', x: 6, z: 8, giro: -Math.PI / 2.4, inclinacao: 0.2 },
  { nome: '5-piso', x: 8, z: 12, giro: 0.6, inclinacao: INCLINACAO_PARA_BAIXO },
  { nome: '6-cacamba', x: -4, z: 19, giro: -0.5, inclinacao: -0.1 },
  { nome: '7-centro', x: 5, z: 2, giro: Math.PI / 2, inclinacao: -0.1 },
];

const preparar = async (pagina: Awaited<ReturnType<typeof abrirNavegador>>): Promise<void> => {
  for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await pagina.rodar('!!window.__jogo')); i++) {
    await sleep(ESPERA_DA_ABERTURA_EM_MS);
  }
  await sleep(ASSENTAMENTO_EM_MS);
  await pagina.rodar(
    "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
  );
  await sleep(ASSENTAMENTO_EM_MS * 2);
};

const foto = async (pagina: Awaited<ReturnType<typeof abrirNavegador>>, nome: string) => {
  const reply = (await pagina.enviar('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 88,
  })) as {
    data: string;
  };
  writeFileSync(`${PARA_FORA}/${nome}.jpg`, Buffer.from(reply.data, 'base64'));
};

mkdirSync(PARA_FORA, { recursive: true });
const pagina = await abrirNavegador(URL);
await pagina.enviar('Emulation.setDeviceMetricsOverride', {
  width: 1920,
  height: 1080,
  deviceScaleFactor: 1,
  mobile: false,
});
await preparar(pagina);
for (const desenho of DESENHOS) {
  await pagina.rodar(`(() => { const g = window.__jogo; const p = g.estado.jogador;
    Object.assign(p, { x: ${desenho.x}, z: ${desenho.z}, giro: ${desenho.giro}, inclinacao: ${desenho.inclinacao} });
    Object.assign(g.estado.jogadorAnterior, p); g.passo(1 / 60); })()`);
  await sleep(ASSENTAMENTO_EM_MS);
  await foto(pagina, desenho.nome);
}
// Vista de cima: a câmera fixa de conferência.
await pagina.enviar('Page.navigate', { url: `${URL}&camera=top` });
await preparar(pagina);
await foto(pagina, '8-de-cima');
console.log(`quality`, await pagina.rodar('JSON.stringify(window.__qualidade)'));
console.log(
  `${DESENHOS.length + 1} fotos em ${PARA_FORA}. Erros no console: ${pagina.erros.length}`,
);
pagina.fechar();
