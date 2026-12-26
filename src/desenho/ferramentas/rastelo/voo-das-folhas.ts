// Onde cada folha presa está: parada no rastelo, no redemoinho ou voando para a mochila.
import { Euler, type InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { DESENHO_DO_RASTELO } from '#configuracao/ferramentas/rastelo/folhas-no-rastelo';

export const raio = new Vector3();

export const meta = new Vector3();

export const mochila = new Vector3();

export const posicao = new Vector3();

export const tamanho = new Vector3();

export const euler = new Euler();

export const giro = new Quaternion();

export const matriz = new Matrix4();

/** A folha de número `index` no monte: em espiral, as de dentro mais altas. */
export function folhaDoDescanso(indice: number, centro: Vector3, enchimento: number): void {
  const parte = Math.sqrt((indice + 0.5) / DESENHO_DO_RASTELO.folhasMaximas);
  const angulo = indice * DESENHO_DO_RASTELO.anguloDouradoEmRadianos;
  const raio = parte * DESENHO_DO_RASTELO.espalhamentoEmMetros * (0.5 + 0.5 * enchimento);
  posicao.set(
    centro.x + Math.cos(angulo) * raio,
    centro.y + (1 - parte) * DESENHO_DO_RASTELO.pilhaEmMetros * enchimento,
    centro.z + Math.sin(angulo) * raio,
  );
  euler.set(Math.sin(indice * 3.1) * 0.5, angulo, Math.cos(indice * 1.7) * 0.5);
  tamanho.setScalar(DESENHO_DO_RASTELO.escalaDaFolha);
}

/** Nível 10: o monte vira redemoinho, um funil que gira em cima do rastelo. */
export function folhaDoRedemoinho(indice: number, centro: Vector3, tempo: number): void {
  const { alturaEmMetros, voltasPorSegundo, peEmMetros, topoEmMetros, subidaEmSegundos } =
    DESENHO_DO_RASTELO.redemoinho;
  const parte = ((indice + 0.5) / DESENHO_DO_RASTELO.folhasMaximas + tempo / subidaEmSegundos) % 1;
  const angulo =
    indice * DESENHO_DO_RASTELO.anguloDouradoEmRadianos + tempo * voltasPorSegundo * 2 * Math.PI;
  const raio = peEmMetros + (topoEmMetros - peEmMetros) * parte;
  posicao.set(
    centro.x + Math.cos(angulo) * raio,
    centro.y + parte * alturaEmMetros,
    centro.z + Math.sin(angulo) * raio,
  );
  euler.set(angulo, angulo * 0.7, indice);
  tamanho.setScalar(DESENHO_DO_RASTELO.escalaDaFolha);
}

/** A mesma folha voando: sobe rodopiando e some na mochila. */
export function voarFolha(indice: number, decorrido: number): void {
  const escalonar =
    (indice / DESENHO_DO_RASTELO.folhasMaximas) * DESENHO_DO_RASTELO.parteDoEscalonarDoVoo;
  const parte = decorrido / DESENHO_DO_RASTELO.vooEmSegundos;
  const t = Math.min(
    1,
    Math.max(0, (parte - escalonar) / (1 - DESENHO_DO_RASTELO.parteDoEscalonarDoVoo)),
  );
  const redemoinho = Math.sin(Math.PI * t) * DESENHO_DO_RASTELO.redemoinhoEmMetros;
  const angulo =
    indice * DESENHO_DO_RASTELO.anguloDouradoEmRadianos +
    t * DESENHO_DO_RASTELO.voltasDoRedemoinho * 2 * Math.PI;
  posicao.lerp(mochila, t * t);
  posicao.x += Math.cos(angulo) * redemoinho;
  posicao.z += Math.sin(angulo) * redemoinho;
  posicao.y += Math.sin(Math.PI * t) * DESENHO_DO_RASTELO.arcoDoVooEmMetros;
  euler.x += t * DESENHO_DO_RASTELO.rodopioEmRadianos;
  euler.y += t * DESENHO_DO_RASTELO.rodopioEmRadianos;
  const escala = DESENHO_DO_RASTELO.escalaDaFolha * (1 + (DESENHO_DO_RASTELO.escalaFinal - 1) * t);
  tamanho.setScalar(t >= 1 ? 0 : escala);
}

export function mostrar(malha: InstancedMesh | null, quantia: number): void {
  if (!malha) return;
  malha.visible = quantia > 0;
  malha.count = quantia;
  malha.instanceMatrix.needsUpdate = true;
}
