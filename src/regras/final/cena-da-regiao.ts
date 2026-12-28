// A cena curta que fecha a Feira e o Parque. Não vai para o arquivo salvo: fechar o jogo no
// meio dela dá no mesmo que pular.
import { FINAL } from '#configuracao/final/cena-final';
import { pegarRegiao } from '#configuracao/regioes/regioes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { areasProntas } from '#regras/regioes/portoes';

export function comecarCenaDaRegiao(estado: EstadoDoJogo): void {
  // Cidade toda limpa tem a festa dela na praça.
  if (!estado.terminado) estado.cenaDaRegiaoEmSegundos = 0;
}

export function acabarCenaDaRegiao(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  if (estado.cenaDaRegiaoEmSegundos === null) return;
  estado.cenaDaRegiaoEmSegundos = null;
  eventos.push({ type: 'cenaDaRegiaoAcabou' });
}

export function atualizarCenaDaRegiao(
  estado: EstadoDoJogo,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  if (estado.cenaDaRegiaoEmSegundos === null) return;
  // A cidade fechou junto: a festa toma o lugar da cena.
  if (estado.terminado) {
    estado.cenaDaRegiaoEmSegundos = null;
    return;
  }
  estado.cenaDaRegiaoEmSegundos += dtEmSegundos;
  if (estado.cenaDaRegiaoEmSegundos >= FINAL.raloEmSegundos) acabarCenaDaRegiao(estado, eventos);
}

/** Região que já estava limpa não repete a faixa nem a cena ao abrir o jogo. */
export function lembrarAsLimpas(estado: EstadoDoJogo): void {
  for (const id of ['market', 'park'] as const)
    if (areasProntas(estado, id) >= pegarRegiao(id).quantidadeDeAreas)
      estado.brinquedos.anunciado.push(id);
}
