// Uma cena que pode ser trocada por outra com o jogo aberto, sem ninguém que a usa perceber.
import type { EstiloDeLuz } from '#configuracao/ambiente/estilos-de-luz';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import type { DesenhoDaCena } from '#desenho/cena/cena';

export interface CenaTrocavel {
  /** A mesma sempre: por dentro, repassa tudo à cena em uso. */
  readonly desenho: DesenhoDaCena;
  /** As regiões de fora já pedidas: a cena nova precisa chegar com elas prontas. */
  readonly regioes: ReadonlySet<IdDaRegiao>;
  /** Põe a nova no lugar, com a câmera e os ajustes da anterior, e solta a anterior. */
  trocar(nova: DesenhoDaCena): void;
}

export function criarCenaTrocavel(primeira: DesenhoDaCena): CenaTrocavel {
  let atual = primeira;
  const regioes = new Set<IdDaRegiao>();
  const ajustes = { tremor: 1, brilho: 1, ferramentaVisivel: true };
  let luz: EstiloDeLuz = 'realistic';
  const desenho: DesenhoDaCena = {
    get cena() {
      return atual.cena;
    },
    get camera() {
      return atual.camera;
    },
    desenhar: () => atual.desenhar(),
    atualizar: (estado, quadro, agua) => atual.atualizar(estado, quadro, agua),
    reagir: (evento, estado) => atual.reagir(evento, estado),
    tremer: (quadro) => atual.tremer(quadro),
    definirEscalaDoTremor(escala) {
      ajustes.tremor = escala;
      atual.definirEscalaDoTremor(escala);
    },
    definirEscalaDoBrilho(escala) {
      ajustes.brilho = escala;
      atual.definirEscalaDoBrilho(escala);
    },
    definirEstiloDeLuz(estilo) {
      luz = estilo;
      atual.definirEstiloDeLuz(estilo);
    },
    definirFerramentaVisivel(visivel) {
      ajustes.ferramentaVisivel = visivel;
      atual.definirFerramentaVisivel(visivel);
    },
    definirGingadoDaMao: (x, y, z) => atual.definirGingadoDaMao(x, y, z),
    definirPuxando: (segurado) => atual.definirPuxando(segurado),
    invalidarSombras: () => atual.invalidarSombras(),
    definirPlacar: (texto) => atual.definirPlacar(texto),
    comparar: (estado) => atual.comparar(estado),
    compararCidade: (estado) => atual.compararCidade(estado),
    async prepararRegiao(regiao) {
      if (regiao !== 'plaza') regioes.add(regiao);
      await atual.prepararRegiao(regiao);
    },
    dispose: () => atual.dispose(),
  };
  return {
    desenho,
    regioes,
    trocar(nova) {
      const anterior = atual;
      nova.camera.position.copy(anterior.camera.position);
      nova.camera.quaternion.copy(anterior.camera.quaternion);
      nova.camera.fov = anterior.camera.fov;
      nova.camera.updateProjectionMatrix();
      nova.definirEscalaDoTremor(ajustes.tremor);
      nova.definirEscalaDoBrilho(ajustes.brilho);
      nova.definirEstiloDeLuz(luz);
      nova.definirFerramentaVisivel(ajustes.ferramentaVisivel);
      atual = nova;
      anterior.dispose();
    },
  };
}
