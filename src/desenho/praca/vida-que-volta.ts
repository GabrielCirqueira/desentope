// A praça voltando à vida: flores e luminárias por área; pássaros, fonte e borboletas pelo total.
// Tudo sai do estado: um jogo salvo abre já com o que ele tinha.
import type { Scene } from 'three';
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import { REABERTURA as R } from '#configuracao/lixo/area-quase-limpa';
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';
import { elevacaoDoSolEm } from '#desenho/ambiente/clima';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { UNIFORMES_DA_REABERTURA } from '#desenho/praca/copas-que-voltam';
import { criarFonte } from '#desenho/praca/vida/agua-da-fonte';
import { criarFlores } from '#desenho/praca/vida/flores';
import { CONSERTO_DA_LAMPADA, criarLampadas } from '#desenho/praca/vida/lampadas-dos-postes';
import { criarBorboletas, criarPassaros } from '#desenho/praca/vida/passaros-e-borboletas';
import { criarSuavizar } from '#desenho/praca/vida/vida-em-comum';
import { ehAreaLimpa } from '#regras/lixo/areas/areas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { pegarLimpoEmPorcentagem } from '#regras/partida/progresso';

export function criarVidaDoAmbiente(cena: Scene, modelos: AcervoDeModelos) {
  const flores = criarFlores(cena);
  const lampadas = criarLampadas(cena);
  const passaros = criarPassaros(cena);
  const borboletas = criarBorboletas(cena);
  const fonte = criarFonte(cena, modelos);
  const areas = criarSuavizar(CENTROS_DA_AREA.length);
  // Pássaros, fonte e luzes finais.
  const total = criarSuavizar(3);
  const marcas = [R.passarosEm, R.fonteEm, R.lampadasEm];
  let tempo = 0;
  return (estado: EstadoDoJogo, dtEmSegundos: number): void => {
    tempo += dtEmSegundos;
    const parte = pegarLimpoEmPorcentagem(estado) / 100;
    areas.passo((i) => (ehAreaLimpa(estado, i) ? 1 : 0), dtEmSegundos);
    total.passo((i) => (parte >= (marcas[i] ?? 1) ? 1 : 0), dtEmSegundos);
    UNIFORMES_DA_REABERTURA.uAlive.value.set(areas.valor);
    const [asa = 0, agua = 0, terminado = 0] = total.valor;
    flores(areas.valor);
    const { etapa, segundos } = estado.finale;
    const consertado = estado.reabertura.consertado[CONSERTO_DA_LAMPADA] === true;
    // Na cena do fim os postes acendem juntos com a água descendo.
    const acesos = etapa === 'draining' ? Math.min(1, segundos / FINAL.raloEmSegundos) : 1;
    const vivos = acesos < 1 ? areas.valor.map((valor) => valor * acesos) : areas.valor;
    lampadas(vivos, terminado * acesos, consertado, elevacaoDoSolEm(parte));
    const subindo = etapa === 'draining' ? segundos / DESENHO_DO_FINAL.revoadaEmSegundos : 1;
    passaros(asa, tempo, Math.min(1, subindo));
    borboletas(agua, tempo);
    fonte(agua, tempo);
  };
}
