// Notas do piano, bolas da sinuca e papéis do arquivo. Cada um é uma instância só, criada na
// carga; nada nasce no meio da partida.
import type { PerspectiveCamera, Scene } from 'three';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import { criarDerramamento } from '#desenho/objetos-grandes/agua-derramada';
import { criarBolas } from '#desenho/objetos-grandes/bolas-da-sinuca';
import { criarNotas } from '#desenho/objetos-grandes/notas-do-piano';
import { criarPapeis } from '#desenho/objetos-grandes/papeis-do-arquivo';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

export function criarExtrasDoGrande(cena: Scene, camera: PerspectiveCamera) {
  const notas = criarNotas(cena, camera);
  const bolas = criarBolas(cena, camera);
  const papeis = criarPapeis(cena, camera);
  const derramamento = criarDerramamento(cena, camera);
  const porModelo: Record<string, typeof notas | undefined> = {
    'water-tank': derramamento,
    piano: notas,
    'pool-table': bolas,
    'filing-cabinet': papeis,
  };
  let quietoAte = 0;
  let relogio = 0;
  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'grandeSolto' && evento.type !== 'alvoAtingido') return;
      const alvo = estado.alvos[evento.alvo];
      const mostrar = porModelo[alvo?.model ?? ''];
      if (!alvo || !mostrar) return;
      // Só o piano reage a cada tranco; os outros, quando saem.
      if (evento.type === 'alvoAtingido' && (mostrar !== notas || relogio < quietoAte)) return;
      quietoAte = relogio + ESPETACULO_DO_GRANDE.notas.vaoEmSegundos;
      // Com o chão alagado, as coisas caem na água, e não debaixo dela.
      mostrar.comecar(alvo.x, Math.max(alvo.y, pegarAguaDaPracaEmMetros(estado)), alvo.z);
    },
    atualizar(dtEmSegundos: number): void {
      relogio += dtEmSegundos;
      notas.atualizar(dtEmSegundos);
      bolas.atualizar(dtEmSegundos);
      papeis.atualizar(dtEmSegundos);
      derramamento.atualizar(dtEmSegundos);
    },
    dispose(): void {
      notas.dispose();
      bolas.dispose();
      papeis.dispose();
      derramamento.dispose();
    },
  };
}
