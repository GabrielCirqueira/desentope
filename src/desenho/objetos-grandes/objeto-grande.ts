// O objeto grande: treme, se solta e voa até o caminhão.
import { Mesh, MeshBasicMaterial, type Object3D, PlaneGeometry, type Scene, Vector3 } from 'three';
import { SENSACAO } from '#configuracao/lixo/sensacao-da-puxada';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { FormaDoMonte } from '#desenho/lixo/montes/sensacao-do-monte';
import { esperando } from '#desenho/objetos-grandes/antes-de-voar';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { progressoDoGrande } from '#regras/objetos-grandes/objetos-grandes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

const ETAPAS = SENSACAO.big.tremorEmMetros.length;

/** Em qual terço está o progresso: 0, 1 ou 2. */
function etapaDe(progresso: number): number {
  return Math.min(ETAPAS - 1, Math.floor(progresso * ETAPAS));
}

/**
 * Como o objeto grande se mostra enquanto é puxado: treme, e a partir do segundo terço inclina
 * para quem puxa. Escreve em `out`; falso se ele está parado.
 */
export function formaDoGrande(
  dados: DadosDaRegiao,
  alvo: Alvo,
  deX: number,
  deZ: number,
  tempoEmSegundos: number,
  saida: FormaDoMonte,
): boolean {
  if (alvo.dano <= 0) return false;
  const { arrasto } = alvo;
  const progresso = Math.min(1, arrasto?.inclinado ?? progressoDoGrande(dados, alvo));
  const etapa = etapaDe(progresso);
  const onda = Math.sin(tempoEmSegundos * SENSACAO.big.ondasDoTremorPorSegundo * Math.PI * 2);
  // Só treme com a corda esticando.
  const amplitude = (SENSACAO.big.tremorEmMetros[etapa] ?? 0) * (arrasto?.forca ?? 0);
  const dx = alvo.x - deX;
  const dz = alvo.z - deZ;
  const comprimento = Math.hypot(dx, dz) || 1;
  saida.fracao = 1;
  saida.inclinar = -SENSACAO.big.inclinacaoMaximaEmRadianos * progresso;
  saida.xDaDirecao = dx / comprimento;
  saida.zDaDirecao = dz / comprimento;
  // O tremor vai de lado, perpendicular a quem puxa.
  saida.xDoTremor = (-dz / comprimento) * onda * amplitude + (arrasto?.x ?? 0);
  saida.zDoTremor = (dx / comprimento) * onda * amplitude + (arrasto?.z ?? 0);
  return true;
}

export interface Voo {
  objeto: Object3D;
  model: string;
  from: Vector3;
  /** De onde o voo sai: o barco arrasta antes de voar. */
  desligar: Vector3;
  /** Começa negativo nos que fazem algo no lugar antes de voar. */
  segundos: number;
  rotationY: number;
  area: number;
}

const ate = new Vector3();

/** A tela do fliperama, que acende quando ele se solta. */
function criarTelaAcesa() {
  const { tela } = ESPETACULO_DO_GRANDE;
  const vidro = new Mesh(
    new PlaneGeometry(tela.larguraEmMetros, tela.alturaEmMetros),
    new MeshBasicMaterial({ color: tela.cor }),
  );
  vidro.position.set(0, tela.paraCimaEmMetros, tela.paraForaEmMetros);
  return vidro;
}

/** Um objeto pronto para voar: reaproveita o que já pousou ou copia o modelo. */
function tirar(sobra: Map<string, Object3D[]>, modelos: AcervoDeModelos, nome: string): Object3D {
  const livre = sobra.get(nome)?.pop();
  if (livre) return livre;
  const copiar = modelos.pegarModelo(nome as never).clone(true);
  // O objeto voa por cima da praça toda: o volume dele não decide se aparece.
  copiar.traverse((filho) => {
    filho.frustumCulled = false;
  });
  return copiar;
}

/** Sai de onde o gancho o deixou, não de onde ele nasceu. */
function comecarVoo(objeto: Object3D, alvo: Alvo, nome: string): Voo {
  const x = alvo.x + (alvo.arrasto?.x ?? 0);
  const z = alvo.z + (alvo.arrasto?.z ?? 0);
  objeto.position.set(x, alvo.y, z);
  objeto.rotation.set(0, alvo.rotationY, 0);
  objeto.visible = true;
  objeto.scale.setScalar(1);
  return {
    objeto,
    model: nome,
    from: new Vector3(x, alvo.y, z),
    desligar: new Vector3(x, alvo.y, z),
    segundos: -(ESPETACULO_DO_GRANDE.seguradaEmSegundos[nome] ?? 0),
    rotationY: alvo.rotationY,
    area: alvo.area,
  };
}

/** Um quadro do voo. `t` vai de 0 (solto) a 1 (no caminhão). */
function moverVoo(voo: Voo, t: number) {
  // Sobe primeiro e só depois anda: o caminhão pode estar atrás de quem puxa.
  voo.objeto.position.lerpVectors(voo.desligar, ate, t * t);
  voo.objeto.position.y +=
    Math.sin(Math.PI * t ** SENSACAO.big.potenciaDoArco) * SENSACAO.big.arcoEmMetros;
  voo.objeto.rotation.z = t * 0.9;
  const estalo = Math.min(1, voo.segundos / SENSACAO.big.estaloEmSegundos);
  // A piscina voa murcha; os outros dão um estalo ao sair.
  if (voo.model !== 'kiddie-pool') {
    voo.objeto.scale.setScalar(1 + Math.sin(Math.PI * estalo) * SENSACAO.big.escalaDoEstalo);
  }
}

/**
 * O objeto grande que se soltou voa em arco até o caminhão, em 1,2 s, e termina com um baque.
 * O dinheiro já entrou nas regras quando ele soltou; aqui é só o que se vê.
 */
export function criarDesenhoDoObjetoDoGrande(
  cena: Scene,
  modelos: AcervoDeModelos,
  caminhao: Vector3,
  aoPousar: (lugar: Vector3, area: number) => void,
) {
  const voos: Voo[] = [];
  // Os que já pousaram esperam aqui, por modelo, para o próximo voo não criar objeto de novo.
  const sobra = new Map<string, Object3D[]>();
  const pouso = new Vector3();
  const vidro = criarTelaAcesa();

  return {
    reagir(evento: EventoDoJogo, estado: EstadoDoJogo): void {
      if (evento.type !== 'grandeSolto') return;
      const alvo = estado.alvos[evento.alvo];
      if (!alvo?.model) return;
      const objeto = tirar(sobra, modelos, alvo.model);
      cena.add(objeto);
      if (alvo.model === 'arcade') objeto.add(vidro);
      voos.push(comecarVoo(objeto, alvo, alvo.model));
    },
    atualizar(dtEmSegundos: number): void {
      ate.copy(caminhao);
      ate.y += SENSACAO.big.alturaDoPousoEmMetros;
      for (let i = voos.length - 1; i >= 0; i--) {
        const voo = voos[i];
        if (!voo) continue;
        voo.segundos += dtEmSegundos;
        if (esperando(voo)) continue;
        const t = Math.min(1, voo.segundos / SENSACAO.big.vooEmSegundos);
        moverVoo(voo, t);
        if (t < 1) continue;
        cena.remove(voo.objeto);
        voo.objeto.remove(vidro);
        pouso.copy(ate);
        aoPousar(pouso, voo.area);
        const lista = sobra.get(voo.model) ?? [];
        lista.push(voo.objeto);
        sobra.set(voo.model, lista);
        voos.splice(i, 1);
      }
    },
    dispose(): void {
      for (const voo of voos) cena.remove(voo.objeto);
      voos.length = 0;
      vidro.removeFromParent();
      vidro.geometry.dispose();
      vidro.material.dispose();
      sobra.clear();
    },
  };
}
