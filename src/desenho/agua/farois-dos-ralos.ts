// O brilho que mostra de longe onde está cada ralo.
import { CylinderGeometry, Matrix4, type MeshBasicMaterial, RingGeometry, type Scene } from 'three';
import { DESENHO_DO_RALO as V } from '#configuracao/agua/ralo-na-tela';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { repetido } from '#desenho/agua/brilho-do-ralo';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import { raloRestanteParaLimpo } from '#regras/agua/ralos';
import type { EstadoDoJogo } from '#regras/partida/estado';

const matriz = new Matrix4();

/** Anel e feixe sobre cada ralo liberado. */
export function criarFarois(cena: Scene) {
  const b = V.farol;
  const anel = repetido(
    cena,
    new RingGeometry(b.anelInternoEmMetros, b.anelExternoEmMetros, 32).rotateX(-Math.PI / 2),
    AREAS.length,
  );
  const facho = repetido(
    cena,
    new CylinderGeometry(
      b.raioDoFachoEmMetros,
      b.raioDoFachoEmMetros,
      b.alturaDoFachoEmMetros,
      12,
      1,
      true,
    ).translate(0, b.alturaDoFachoEmMetros / 2, 0),
    AREAS.length,
  );
  let tempo = 0;
  return (estado: EstadoDoJogo, agua: number, dtEmSegundos: number): void => {
    tempo += dtEmSegundos;
    let quantidade = 0;
    let deLonge = 0;
    for (const alvo of estado.alvos) {
      if (alvo.tipo !== 'drain' || alvo.pecasRestantes === 0) continue;
      if (raloRestanteParaLimpo(estado, alvo.area) > 0) continue;
      matriz.makeTranslation(alvo.x, Math.max(alvo.y, agua) + b.elevacaoEmMetros, alvo.z);
      anel.setMatrixAt(quantidade, matriz);
      quantidade++;
      const metros = Math.hypot(alvo.x - estado.jogador.x, alvo.z - estado.jogador.z);
      if (metros > b.fachoApagaEmMetros) facho.setMatrixAt(deLonge++, matriz);
    }
    const onda = Math.sin(tempo * b.pulsosPorSegundo * Math.PI * 2);
    (anel.material as MeshBasicMaterial).opacity =
      (b.opacidade + b.opacidadeDoPulso * onda) * pegarBrilho(cena);
    (facho.material as MeshBasicMaterial).opacity =
      (b.opacidade + b.opacidadeDoPulso * onda) * 0.7 * pegarBrilho(cena);
    anel.count = quantidade;
    facho.count = deLonge;
    anel.instanceMatrix.needsUpdate = facho.instanceMatrix.needsUpdate = true;
  };
}
