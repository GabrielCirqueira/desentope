// O ralo: a luz que chama quando ele libera, a grade que sai, o redemoinho e a água descendo.
import type { Object3D, Scene } from 'three';
import { DESENHO_DO_RALO as V } from '#configuracao/agua/ralo-na-tela';
import { MODELO_DO_RALO } from '#configuracao/lixo/espalhamento';
import { RALO } from '#configuracao/lixo/tipos-de-alvo';
import { criarFarois } from '#desenho/agua/farois-dos-ralos';
import { criarRedemoinho, criarSuavizarDaAgua } from '#desenho/agua/redemoinho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';

/** A grade gira 90°, sobe e some. */
function criarGrelha(cena: Scene, modelos: AcervoDeModelos) {
  const parte = modelos.pegarModelo(MODELO_DO_RALO).getObjectByName('grate');
  if (!parte) throw new Error('O ralo não tem a parte grate');
  const grelha: Object3D = parte.clone(true);
  grelha.visible = false;
  grelha.matrixAutoUpdate = true;
  cena.add(grelha);
  let tempo = -1;
  let base = 0;
  /** O ralo que está abrindo: outra partida aberta no meio esconde a grade. */
  let abrindo: Alvo | null = null;
  return {
    /** Um tranco: a grade sobe um pouco e entorta. */
    levantar(alvo: Alvo, y: number, passo: number): void {
      abrindo = alvo;
      tempo = -1;
      grelha.position.set(alvo.x, y + V.tranco.alturaEmMetros * passo, alvo.z);
      grelha.rotation.set(V.tranco.tortaEmRadianos * passo, 0, 0);
      grelha.scale.setScalar(1);
      grelha.visible = true;
    },
    conferir(estado: EstadoDoJogo): void {
      if (!abrindo || estado.alvos[abrindo.indice] === abrindo) return;
      abrindo = null;
      if (tempo < 0) grelha.visible = false;
    },
    comecar(x: number, y: number, z: number): void {
      tempo = 0;
      abrindo = null;
      base = y;
      grelha.position.set(x, y, z);
      grelha.rotation.set(0, 0, 0);
      grelha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (tempo < 0) return;
      tempo += dtEmSegundos;
      const { viradaEmSegundos, viradaEmRadianos, saidaEmSegundos, alturaDaSaidaEmMetros } =
        V.grelha;
      grelha.rotation.y = viradaEmRadianos * Math.min(1, tempo / viradaEmSegundos);
      const saida = Math.max(0, Math.min(1, (tempo - viradaEmSegundos) / saidaEmSegundos));
      grelha.position.y = base + alturaDaSaidaEmMetros * saida;
      grelha.scale.setScalar(1 - saida);
      if (saida >= 1) {
        tempo = -1;
        grelha.visible = false;
      }
    },
  };
}

export function criarDesenhoDoRalo(cena: Scene, modelos: AcervoDeModelos) {
  const suavizar = criarSuavizarDaAgua();
  const farois = criarFarois(cena);
  const grelha = criarGrelha(cena, modelos);
  const redemoinho = criarRedemoinho(cena);
  let agua = 0;
  return {
    /** A altura da água a desenhar neste quadro. */
    regar(estado: EstadoDoJogo, dtEmSegundos: number, troca?: number): number {
      const escoando = estado.finale.etapa === 'draining';
      agua = troca ?? suavizar(pegarAguaDaPracaEmMetros(estado), dtEmSegundos, escoando);
      return agua;
    },
    atualizar(estado: EstadoDoJogo, dtEmSegundos: number): void {
      farois(estado, agua, dtEmSegundos);
      grelha.conferir(estado);
      grelha.atualizar(dtEmSegundos);
      redemoinho.atualizar(agua, dtEmSegundos);
    },
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type === 'trancoDoRalo' && evento.passo < RALO.trancos) {
        const ralo = estado.alvos[evento.alvo];
        if (ralo) grelha.levantar(ralo, Math.max(ralo.y, agua), evento.passo);
      }
      if (evento.type !== 'alvoLimpo') return;
      const alvo = estado.alvos[evento.alvo];
      if (alvo?.tipo !== 'drain') return;
      grelha.comecar(alvo.x, Math.max(alvo.y, agua), alvo.z);
      redemoinho.comecar(alvo.x, alvo.z);
    },
  };
}
