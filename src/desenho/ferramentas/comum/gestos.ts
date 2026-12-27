// O que os gestos das ferramentas mostram fora da mão.
import type { PerspectiveCamera, Scene, Vector3 } from 'three';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { DesenhoDaFerramenta } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { criarPesoNaMao } from '#desenho/ferramentas/comum/peso-na-mao';
import { criarDesenhoDoGancho } from '#desenho/ferramentas/gancho/gancho-lancado';
import { criarAbalo } from '#desenho/ferramentas/golpe/abalo-no-chao';
import { criarDesenhoDoGolpe } from '#desenho/ferramentas/golpe/golpe';
import { criarDesenhoDaRachadura } from '#desenho/ferramentas/golpe/rachadura-no-chao';
import { criarDesenhoDaPa } from '#desenho/ferramentas/pa/pa';
import { criarAmontoadoDoRastelo } from '#desenho/ferramentas/rastelo/folhas-presas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** O que cada gesto de ferramenta mostra fora da mão: as folhas do rastelo, a corda do gancho,
 * o torrão da pá a peça que o machado e a marreta quebram e a rachadura. */
export function criarDesenhosDoGesto(
  cena: Scene,
  camera: PerspectiveCamera,
  modelos: AcervoDeModelos,
  ferramenta: DesenhoDaFerramenta,
  aoBatida: Parameters<typeof criarDesenhoDoGolpe>[4],
  aoSoltarFolhas: (lugar: Vector3, carga: number) => void,
) {
  const amontoadoDoRastelo = criarAmontoadoDoRastelo(cena, camera, modelos);
  const gancho = criarDesenhoDoGancho(cena, camera, modelos, ferramenta);
  const pa = criarDesenhoDaPa(cena, camera, modelos, ferramenta);
  const golpe = criarDesenhoDoGolpe(cena, camera, modelos, ferramenta, aoBatida);
  const peso = criarPesoNaMao(ferramenta);
  const rachadura = criarDesenhoDaRachadura(cena);
  const abalo = criarAbalo(cena);
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      golpe.reagir(evento, estado);
      rachadura.reagir(evento, estado);
      abalo.reagir(evento, estado);
      if (evento.type === 'rasteloSolto')
        aoSoltarFolhas(amontoadoDoRastelo.centro, peso.cargaDoRastelo());
      amontoadoDoRastelo.reagir(evento);
      peso.reagir(evento, estado);
      pa.reagir(evento);
      if (evento.type === 'ganchoJogado') ferramenta.empurrar(1);
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      amontoadoDoRastelo.atualizar(estado, dtEmSegundos);
      gancho.atualizar(estado, dtEmSegundos);
      peso.atualizar(estado, dtEmSegundos);
      pa.atualizar(estado, dtEmSegundos);
      golpe.atualizar(estado, dtEmSegundos);
      rachadura.atualizar(dtEmSegundos);
      abalo.atualizar(dtEmSegundos);
    },
  };
}
