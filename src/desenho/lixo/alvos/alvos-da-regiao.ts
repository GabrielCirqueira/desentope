// Os alvos da região em que a pessoa está: ao trocar de região a reserva é refeita, porque cada
// região tem a lista dela.
import type { PerspectiveCamera, Scene } from 'three';
import { QUANTIDADE_DE_ALVOS } from '#configuracao/lixo/areas-da-praca';
import type { AjusteDaQualidade } from '#configuracao/qualidade/niveis';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { criarDesenhoDosAlvos, type DesenhoDosAlvos } from '#desenho/lixo/alvos/alvos';
import { pegarDicaDoAlvo } from '#regras/lixo/alvos/alvo-na-mira';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export function criarAnfitriaoDosAlvos(
  cena: Scene,
  modelos: AcervoDeModelos,
  ajuste: AjusteDaQualidade,
) {
  let regiao: IdDaRegiao = 'plaza';
  const fazer = (quantidade: number): DesenhoDosAlvos =>
    criarDesenhoDosAlvos(cena, modelos, ajuste, quantidade, dadosDaRegiao(regiao));
  let desenho = fazer(QUANTIDADE_DE_ALVOS);
  return {
    atualizar(
      estado: EstadoDoJogo,
      camera: PerspectiveCamera,
      agua: number,
      segundos: number,
    ): void {
      if (estado.regiao !== regiao) {
        desenho.dispose();
        regiao = estado.regiao;
        desenho = fazer(Math.max(QUANTIDADE_DE_ALVOS, estado.alvos.length));
      }
      const cheia = pegarDicaDoAlvo(estado).tipo === 'full';
      desenho.atualizar(estado.alvos, camera, agua, estado.alvoDaMira, segundos, cheia);
    },
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      desenho.reagir(evento, estado);
    },
  };
}
