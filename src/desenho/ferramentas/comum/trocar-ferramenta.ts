// A troca de ferramenta na mão: monta a nova e faz uma descer e a outra subir.
import { Group, type Object3D, type Scene } from 'three';
import { ANEIS_DO_NIVEL } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import {
  DESENHO_DA_FERRAMENTA,
  type IdDoDesenhoDaFerramenta,
  SENSACAO_DA_FERRAMENTA,
} from '#configuracao/ferramentas/comum/sensacao-na-mao';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { acrescentarAneisDoNivel } from '#desenho/ferramentas/comum/anel-de-nivel';
import {
  type ComportamentoDaFerramenta,
  criarFerramenta,
} from '#desenho/ferramentas/comum/comportamento';
import { CURVAS, formaDe } from '#desenho/ferramentas/comum/forma-da-ferramenta';

/** Gira o modelo em volta do cabo, por dentro: o gesto continua somando na ferramenta inteira. */
function rolado(modelo: Object3D, rolagemEmRadianos: number | undefined): Object3D {
  if (!rolagemEmRadianos) return modelo;
  modelo.rotation.y += rolagemEmRadianos;
  return new Group().add(modelo);
}

/** Monta cada ferramenta na primeira vez que vai para a mão. */
export function criarMontador(
  modelos: AcervoDeModelos,
  cena: Scene,
  ferramentas: Map<IdDoDesenhoDaFerramenta, ComportamentoDaFerramenta>,
  aneis: Map<IdDoDesenhoDaFerramenta, (nivel: number) => void>,
) {
  const montar = (id: IdDoDesenhoDaFerramenta): ComportamentoDaFerramenta => {
    const sensacao = SENSACAO_DA_FERRAMENTA[id];
    let ferramenta = ferramentas.get(id);
    if (!ferramenta) {
      const modelo = modelos.pegarModelo(sensacao.model);
      const parte = sensacao.parte ? modelo.getObjectByName(sensacao.parte) : undefined;
      const forma = rolado(formaDe(id, parte ?? modelo, modelos), sensacao.rolagemEmRadianos);
      ferramenta = criarFerramenta(forma, sensacao, CURVAS[id]);
      const altura = ANEIS_DO_NIVEL.alturaEmMetros[id];
      if (altura) aneis.set(id, acrescentarAneisDoNivel(ferramenta.objeto, altura));
    }
    ferramentas.set(id, ferramenta);
    cena.add(ferramenta.objeto);
    return ferramenta;
  };
  return montar;
}

/** Um quadro da troca. Primeira metade: a antiga desce. Segunda: a nova sobe. */
export function moverNaTroca(
  anterior: ComportamentoDaFerramenta | null,
  atual: ComportamentoDaFerramenta | null,
  trocaRestante: number,
  dtEmSegundos: number,
): void {
  const progresso = 1 - trocaRestante / DESENHO_DA_FERRAMENTA.trocaEmSegundos;
  const saindo = progresso < 0.5;
  if (anterior) anterior.objeto.visible = saindo;
  if (atual) atual.objeto.visible = !saindo;
  const baixo =
    Math.abs(saindo ? progresso : 1 - progresso) * 2 * DESENHO_DA_FERRAMENTA.quedaDaTrocaEmMetros;
  (saindo ? anterior : atual)?.atualizar(dtEmSegundos, baixo);
}
