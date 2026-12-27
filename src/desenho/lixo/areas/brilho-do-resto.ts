// O contorno claro que pulsa devagar em volta do resto que a seta aponta.
import { Mesh, MeshBasicMaterial, RingGeometry, type Scene } from 'three';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { RESTO } from '#configuracao/lixo/resto-da-area';
import { pegarBrilho } from '#desenho/qualidade/reduzir-brilhos';
import type { TipoDoResto } from '#regras/lixo/areas/onde-esta-o-resto';
import type { EstadoDoJogo } from '#regras/partida/estado';

function raioDe(tipo: TipoDoResto): number {
  if (tipo === 'lama') return RESTO.contorno.raioDaLamaEmMetros;
  return RAIO_DO_ALVO_EM_METROS[tipo === 'raro' ? 'loose' : tipo] + RESTO.contorno.folgaEmMetros;
}

export function criarBrilhoDoResto(cena: Scene) {
  const { cor, larguraEmMetros, elevacaoEmMetros, opacidade, pulsosPorSegundo } = RESTO.contorno;
  // Aparece através do banco e da bicicleta: o resto costuma estar embaixo deles.
  const material = new MeshBasicMaterial({
    color: cor,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const tipos: readonly TipoDoResto[] = ['loose', 'pile', 'big', 'dirt', 'drain', 'raro', 'lama'];
  const aneis = new Map(
    tipos.map((tipo) => {
      const raio = raioDe(tipo);
      const geometria = new RingGeometry(raio, raio + larguraEmMetros, 40).rotateX(-Math.PI / 2);
      const anel = new Mesh(geometria, material);
      anel.visible = false;
      anel.renderOrder = 2;
      cena.add(anel);
      return [tipo, anel] as const;
    }),
  );
  let relogio = 0;
  let aceso: Mesh | undefined;
  return {
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      relogio += dtEmSegundos;
      const { ponto } = estado.resto;
      const anel = ponto ? aneis.get(ponto.tipo) : undefined;
      if (aceso && aceso !== anel) aceso.visible = false;
      aceso = anel;
      if (!ponto || !anel) return;
      anel.visible = true;
      anel.position.set(ponto.x, ponto.y + elevacaoEmMetros, ponto.z);
      const pulso = 0.5 + 0.5 * Math.sin(relogio * pulsosPorSegundo * Math.PI * 2);
      material.opacity =
        (opacidade.minima + (opacidade.maxima - opacidade.minima) * pulso) * pegarBrilho(cena);
    },
  };
}
