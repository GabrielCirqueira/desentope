// O que espirra fora da puxada comum: o golpe, o rastelo cheio e o objeto grande que cede.
import type { PerspectiveCamera, Vector3 } from 'three';
import { PESO_NA_MAO } from '#configuracao/ferramentas/comum/peso-na-mao';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { pegarMaterial } from '#configuracao/lixo/materiais';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import type { Particulas } from '#desenho/efeitos/particulas';
import type { criarTremorDaCamera } from '#desenho/jogador/tremor-da-camera';
import { ponto } from '#desenho/lixo/pecas/estouros-da-puxada';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

type Tremor = ReturnType<typeof criarTremorDaCamera>;

/** O que o golpe e o rastelo cheio soltam: lascas e pó, ou folhas. */
export function criarBatidas(particulas: Particulas, tremor: Tremor, camera: PerspectiveCamera) {
  const aoBater = (tipo: 'axe' | 'sledgehammer', lugar: Vector3): void => {
    const { particula } = pegarMaterial(tipo === 'axe' ? 'wood' : 'concrete');
    particulas.avisar(lugar, DESENHO_DO_GOLPE.lascas, particula, camera.position);
    particulas.avisar(lugar, DESENHO_DO_GOLPE.poeira, DESENHO_DO_GOLPE.po[tipo], camera.position);
    tremor.empurrar(DESENHO_DO_GOLPE.tremor[tipo]);
  };
  const aoSoltarFolhas = (lugar: Vector3, carga: number): void => {
    const { cargaMinima, particulas: quantas } = PESO_NA_MAO.estouroDeFolhas;
    if (carga < cargaMinima) return;
    particulas.avisar(lugar, Math.round(quantas * carga), pegarMaterial('leaves').particula);
    tremor.empurrar(carga);
  };
  return { aoBater, aoSoltarFolhas };
}

/** O objeto grande sai com um tranco; quando só se arrasta, o lodo espirra em volta. */
export function reagirAoGrande(
  evento: EventoDoJogo,
  estado: EstadoDoJogo,
  particulas: Particulas,
  tremor: Tremor,
): void {
  if (evento.type === 'grandeSolto') tremor.empurrar(SENSACAO.big.tremorDaSoltura);
  if (evento.type !== 'grandeCedeu') return;
  const alvo = estado.alvos[evento.alvo];
  if (!alvo) return;
  ponto.set(alvo.x, alvo.y + SENSACAO.big.alturaDoRespingoEmMetros, alvo.z);
  particulas.avisar(ponto, SENSACAO.big.respingosAoCeder, pegarMaterial('mud').particula);
  tremor.empurrar(SENSACAO.big.tremorAoCeder);
}
