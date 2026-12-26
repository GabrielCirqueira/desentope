// Salva e abre no meio de dez coisas: nada some e nada duplica.
// Cada caso compara a partida que seguiu sem fechar com a que foi salva e aberta.

import { LIMITES } from '#aplicacao/partida/armazenamento';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { passo } from '#regras/partida/passo';
import { CENAS } from './cenas-para-salvar.ts';
import { PASSO, resumir, rodar } from './partida-para-salvar.ts';

/** Os nomes do que ficou diferente entre as duas partidas. */
function diferencas(um: EstadoDoJogo, outro: EstadoDoJogo): string[] {
  const a = resumir(um);
  const b = resumir(outro);
  return Object.keys(a)
    .filter((chave) => a[chave] !== b[chave])
    .map((chave) => `${chave} ${a[chave]} → ${b[chave]}`);
}

let comProblema = 0;

console.log('caso | antes | depois de abrir | diferenças ao abrir | diferenças 3 s depois');

for (const { nome, fazer, meio, mostra } of CENAS) {
  const vivo = fazer();
  const pronto = meio(vivo);
  const antes = mostra(vivo);
  const salvo = interpretarSalvamento(empacotarSalvamento(tirarRetrato(vivo)), LIMITES);
  if (!pronto || !salvo) {
    comProblema++;
    console.log(`${nome} | ${pronto ? 'NÃO ABRIU' : 'A CENA NÃO CHEGOU NO MEIO'} (${antes})`);
    continue;
  }
  const aberto = restaurarEstado(salvo);
  // Um passo nas duas: o cachorro reaparece ao lado da pessoa.
  for (const estado of [vivo, aberto]) passo(estado, [], PASSO);
  const depois = mostra(aberto);
  const emUmaVez = diferencas(vivo, aberto);
  // Solta tudo nas duas e deixa andar: o que estava na mão cai uma vez só.
  for (const estado of [vivo, aberto]) rodar(estado, [], () => false, 3);
  const umPoucoDepois = diferencas(vivo, aberto);
  if (emUmaVez.length || umPoucoDepois.length) comProblema++;
  console.log(
    `${nome} | ${antes} | ${depois} | ${emUmaVez.join(', ') || 'nenhuma'} | ${umPoucoDepois.join(', ') || 'nenhuma'}`,
  );
}

console.log(comProblema ? `${comProblema} com problema` : 'os 10 certos');

process.exit(comProblema ? 1 : 0);
