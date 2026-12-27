// Confere as missões sem abrir o jogo: nada fica de fora da lista e as regras delas valem.
// Uso: npx vite-node scripts/conferir/regras/missoes.ts
import { readdirSync, readFileSync } from 'node:fs';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { IDS_DA_REGIAO } from '#configuracao/regioes/regioes';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '#regras/partida/passo';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';

const falhas: string[] = [];
const conferir = (ok: boolean, texto: string): void => {
  console.log(`${ok ? 'ok   ' : 'FALHA'} ${texto}`);
  if (!ok) falhas.push(texto);
};
const andar = (estado: EstadoDoJogo, segundos: number): EventoDoJogo[] => {
  const eventos: EventoDoJogo[] = [];
  for (let i = 0; i < segundos * 60; i++) eventos.push(...passo(estado, [], 1 / 60));
  return eventos;
};
const resumo = ({ missoes: { principal, perto } }: EstadoDoJogo): string => {
  const daVez = principal?.passos[principal.passoAtual];
  return `principal ${principal?.id} (${principal?.situacao}, ${daVez?.tipo} ${daVez?.falta ?? ''}), perto ${perto?.id ?? '-'}`;
};

const novo = criarEstadoInicial(1);
andar(novo, 1);
const { lista } = novo.missoes;
const ids = new Set(lista.map(({ id }) => id));
conferir(ids.size === lista.length, `${lista.length} missões, sem id repetido`);
for (const regiao of IDS_DA_REGIAO) {
  const dados = dadosDaRegiao(regiao);
  const capitulos = lista.filter((m) => m.tipo === 'chapter' && m.regiao === regiao);
  const passos = capitulos.flatMap((m) => m.passos);
  const tudo = (tipo: string, total: number): boolean =>
    dados.areas.length > 0 &&
    Array.from({ length: total }).every((_, i) => ids.has(`${tipo}/${regiao}/${i}`));
  conferir(tudo('chapter', dados.areas.length), `${regiao}: ${dados.areas.length} áreas`);
  conferir(
    tudo('repair', dados.consertos.length),
    `${regiao}: ${dados.consertos.length} consertos`,
  );
  conferir(tudo('shop', dados.lojas.length), `${regiao}: ${dados.lojas.length} lojas`);
  const nosPassos = passos.filter(({ tipo }) => tipo === 'repair').map(({ indice }) => indice);
  conferir(
    new Set(nosPassos).size === dados.consertos.length &&
      nosPassos.length === dados.consertos.length,
    `${regiao}: cada conserto em um capítulo só`,
  );
  conferir(
    passos.filter(({ tipo }) => tipo === 'drain').length === dados.areas.length,
    `${regiao}: um ralo por capítulo`,
  );
}
conferir(ids.has('gate/market/0') && ids.has('gate/park/0'), 'os dois portões');
conferir(ids.has('plug/plaza/0'), 'o tampão');
conferir(novo.missoes.principal?.id === 'chapter/plaza/0', `partida nova: ${resumo(novo)}`);

const meio = montarEstado({ limpo: 72, areas: 5, dinheiro: 500, consertos: [0] });
Object.assign(meio.jogador, { x: -15.5, z: 9 });
const antes = meio.dinheiro;
const pagos = andar(meio, 1).filter(({ type }) => type === 'capituloPronto');
// A área da mesa já está limpa: o conserto vira pendência e a história segue na primeira suja.
conferir(meio.missoes.principal?.id === 'chapter/plaza/5', `72%, mesa quebrada: ${resumo(meio)}`);
conferir(pagos.length === 1 && meio.dinheiro >= antes + 25, 'o capítulo do banco foi pago uma vez');
conferir(
  andar(meio, 3).every(({ type }) => type !== 'capituloPronto'),
  'e não paga de novo',
);
passo(meio, [{ type: 'marcarMissao', missao: 'repair/plaza/2' }], 1 / 60);
conferir(meio.missoes.principal?.id === 'repair/plaza/2', `marcada: ${resumo(meio)}`);
const volta = interpretarSalvamento(empacotarSalvamento(tirarRetrato(meio)), LIMITES);
const reaberto = volta && restaurarEstado(volta);
conferir(reaberto?.missoes.marcada === 'repair/plaza/2', 'a marca volta do arquivo');
conferir(reaberto?.missoes.capitulosPagos.length === 1, 'os pagos voltam do arquivo');
meio.reabertura.consertado[2] = true;
andar(meio, 1.1);
conferir(meio.missoes.marcada === null, `marcada que acaba solta a vaga: ${resumo(meio)}`);
passo(meio, [{ type: 'marcarMissao', missao: 'shop/plaza/0' }], 1 / 60);
passo(meio, [{ type: 'marcarMissao', missao: null }], 1 / 60);
conferir(meio.missoes.principal?.tipo === 'chapter', `desmarcada: ${resumo(meio)}`);
meio.regioesAbertas.push('market');
entrarRegiao(meio, 'market');
andar(meio, 1.1);
conferir(meio.missoes.principal?.id === 'chapter/market/0', `na feira: ${resumo(meio)}`);
conferir(
  meio.missoes.lista.find(({ id }) => id === 'repair/plaza/0')?.situacao === 'feita',
  'da feira, a praça continua certa',
);

const PASTA = 'testes/partidas-antigas';
for (const nome of readdirSync(PASTA)) {
  const retrato = interpretarSalvamento(readFileSync(`${PASTA}/${nome}`, 'utf8'), LIMITES);
  if (!retrato) {
    conferir(false, `${nome} abre`);
    continue;
  }
  const estado = restaurarEstado(retrato);
  const eventos = andar(estado, 1);
  const festas = eventos.filter(({ type }) => type === 'capituloPronto').length;
  conferir(
    festas === 0,
    `${nome}: ${estado.missoes.capitulosPagos.length} pagos sem festa; ${resumo(estado)}`,
  );
}

const cheio = montarEstado({ regiao: 'park', limpo: 30 });
const comeco = performance.now();
for (let i = 0; i < 300; i++) passo(cheio, [{ type: 'marcarMissao', missao: null }], 1 / 60);
const comLista = (performance.now() - comeco) / 300;
console.log(`refazer a lista: ${comLista.toFixed(2)} ms com o passo`);
conferir(comLista < 4, 'refazer a lista cabe num quadro');
process.exit(falhas.length > 0 ? 1 : 0);
