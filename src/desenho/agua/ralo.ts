// O ralo: a luz que chama quando ele libera, a grade que sai, o redemoinho e a água descendo.
import type { Object3D, Scene } from 'three';
import { DESENHO_DO_RALO as V } from '#configuracao/agua/ralo-na-tela';
import { MODELO_DO_RALO } from '#configuracao/lixo/espalhamento';
import { criarFarois } from '#desenho/agua/farois-dos-ralos';
import { criarRedemoinho, criarSuavizarDaAgua } from '#desenho/agua/redemoinho';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { pegarAguaDaPracaEmMetros } from '#regras/agua/agua';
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
  return {
    comecar(x: number, y: number, z: number): void {
      tempo = 0;
      base = y;
      grelha.position.set(x, y, z);
      grelha.visible = true;
    },
    atualizar(dtEmSegundos: number): void {
      if (tempo < 0) return;
      tempo += dtEmSegundos;
      const { viradaEmSegundos, viradaEmRadianos, saidaEmSegundos, alturaDaSaidaEmMetros } =
        V.grelha;
      grelha.rotation.y = viradaEmRadianos * Math.min(1, tempo / viradaEmSegundos);
      const paraFora = Math.max(0, Math.min(1, (tempo - viradaEmSegundos) / saidaEmSegundos));
      grelha.position.y = base + alturaDaSaidaEmMetros * paraFora;
      grelha.scale.setScalar(1 - paraFora);
      if (paraFora >= 1) {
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
      grelha.atualizar(dtEmSegundos);
      redemoinho.atualizar(agua, dtEmSegundos);
    },
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'alvoLimpo') return;
      const alvo = estado.alvos[evento.alvo];
      if (alvo?.tipo !== 'drain') return;
      grelha.comecar(alvo.x, Math.max(alvo.y, agua), alvo.z);
      redemoinho.comecar(alvo.x, alvo.z);
    },
  };
}
