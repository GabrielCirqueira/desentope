// A altura da água, que desce conforme a praça fica limpa.
import { MUNDO } from '#configuracao/agua/agua-na-tela';
import { FINAL } from '#configuracao/final/cena-final';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { BASE_DA_PRACA } from '#configuracao/regioes/mapa';
import { MAPA_DA_FEIRA } from '#configuracao/regioes/mapas-das-regioes';
import { pegarPecasDoTotal, pegarPecasRestantes } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** Altura da água depois de tantas camadas limpas. A última deixa um resto para o final. */
function nivelDepois(camadasLimpas: number): number {
  const ultimo = MATERIAIS.length - 1;
  const ultimaQueda = MUNDO.quedaDaAguaEmMetrosPorArea - FINAL.reservaDaAguaEmMetros;
  return (
    MUNDO.aguaInicialEmMetros -
    MUNDO.quedaDaAguaEmMetrosPorArea * Math.min(camadasLimpas, ultimo) -
    ultimaQueda * Math.max(0, camadasLimpas - ultimo)
  );
}

/** Altura da água, em metros. É um cálculo sobre o que já foi limpo, não um valor guardado. */
export function pegarNivelDaAgua(estado: EstadoDoJogo): number {
  const { etapa, segundos } = estado.finale;
  if (etapa === 'draining') {
    return FINAL.reservaDaAguaEmMetros * Math.max(0, 1 - segundos / FINAL.raloEmSegundos);
  }
  // Com todas as camadas, só a cena do fim tira o resto.
  if (etapa === 'done' && estado.quantidadeDeAreas === MATERIAIS.length) return 0;
  // A ordem das áreas é livre: a água acompanha o quanto da praça já foi limpo.
  const limpo = (1 - pegarPecasRestantes(estado) / pegarPecasDoTotal()) * MATERIAIS.length;
  return nivelDepois(limpo);
}

/** Aproxima a altura usada no jogo da altura calculada, sem passar da velocidade máxima. */
export function assentarAgua(estado: EstadoDoJogo, dtEmSegundos: number): void {
  const moverMaximo = MUNDO.quedaMaximaDaAguaEmMetrosPorSegundo * dtEmSegundos;
  const diferenca = pegarNivelDaAgua(estado) - estado.aguaEmMetros;
  estado.aguaEmMetros += Math.max(-moverMaximo, Math.min(moverMaximo, diferenca));
}

/**
 * A água da praça, em metros sobre o piso baixo. Cada ralo aberto baixa um degrau (5 cm): de 45
 * para 5 cm com os 8. O desenho desce o degrau devagar; o que sobra de 5 cm só sai na cena do fim.
 */
export function pegarAguaDaPracaEmMetros(estado: EstadoDoJogo): number {
  if (estado.regiao === 'park') return 0;
  let ralos = 0;
  let aberto = 0;
  for (const alvo of estado.alvos) {
    if (alvo.tipo !== 'drain') continue;
    ralos++;
    if (alvo.pecasRestantes === 0) aberto++;
  }
  if (estado.regiao === 'market') {
    return ralos === 0 ? 0 : (MAPA_DA_FEIRA.aguaEmMetros * (ralos - aberto)) / ralos;
  }
  const cheio = BASE_DA_PRACA.aguaEmMetros;
  const ultimo = MUNDO.aguaDoFinalDaPracaEmMetros;
  const reserva = FINAL.reservaDaAguaEmMetros;
  const nivel = estado.aguaEmMetros;
  if (nivel < reserva) return (ultimo * nivel) / reserva;
  return ralos === 0 ? cheio : cheio - ((cheio - ultimo) * aberto) / ralos;
}
