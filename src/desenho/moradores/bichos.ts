// O cachorro e o gato na tela: andar, sentar, dormir, apontar e o carinho.
import { ConeGeometry, Group, Mesh, MeshBasicMaterial, type Object3D, SphereGeometry } from 'three';
import { DESENHO_DOS_BICHOS as VIEW } from '#configuracao/moradores/moradores-na-tela';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import type { Bicho } from '#regras/moradores/estado-dos-bichos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Um coração feito por código: duas bolas e uma ponta. */
function criarCoracao(cena: Object3D): Group {
  const tinta = new MeshBasicMaterial({ color: VIEW.coracao.cor });
  const tamanho = VIEW.coracao.sizeMeters;
  const lobo = new SphereGeometry(tamanho, 8, 6);
  const esquerda = new Mesh(lobo, tinta);
  const direita = new Mesh(lobo, tinta);
  esquerda.position.x = -tamanho * 0.7;
  direita.position.x = tamanho * 0.7;
  const ponta = new Mesh(new ConeGeometry(tamanho * 1.6, tamanho * 2, 8), tinta);
  ponta.rotation.x = Math.PI;
  ponta.position.y = -tamanho * 1.2;
  const coracao = new Group();
  coracao.add(esquerda, direita, ponta);
  coracao.visible = false;
  cena.add(coracao);
  return coracao;
}

interface Animal {
  raiz: Group;
  corpo: Object3D;
  pernas: (Object3D | undefined)[];
  cabeca: Object3D | undefined;
  rabo: Object3D | undefined;
  coracao: Group;
}

const PERNAS = ['leg-fl', 'leg-fr', 'leg-bl', 'leg-br'] as const;

function criarAnimal(cena: Object3D, modelos: AcervoDeModelos, nome: 'dog' | 'cat'): Animal {
  const corpo = modelos.pegarModeloDaLuz(nome).clone();
  const raiz = new Group();
  raiz.add(corpo);
  raiz.visible = false;
  cena.add(raiz);
  return {
    raiz,
    corpo,
    pernas: PERNAS.map((perna) => corpo.getObjectByName(perna)),
    cabeca: corpo.getObjectByName('head'),
    rabo: corpo.getObjectByName('tail'),
    coracao: criarCoracao(cena),
  };
}

/** Pernas em diagonal quando anda; as da frente e as de trás dobram para sentar e deitar. */
function pernasDaPose(animal: Animal, golpe: number, frente: number, fundo: number): void {
  for (const [indice, perna] of animal.pernas.entries()) {
    if (!perna) continue;
    const diagonal = indice === 0 || indice === 3 ? 1 : -1;
    perna.rotation.x = (indice < 2 ? frente : fundo) + golpe * diagonal;
  }
}

function colocar(animal: Animal, estado: EstadoDoJogo, bicho: Bicho, relogio: number): number {
  animal.raiz.visible = bicho.mostrado;
  animal.coracao.visible = bicho.mostrado && bicho.acariciado > 0;
  const y = dadosDe(estado).terreno.alturaEm(bicho.x, bicho.z) ?? 0;
  animal.raiz.position.set(bicho.x, y, bicho.z);
  animal.raiz.rotation.y = bicho.virado;
  animal.corpo.position.y = 0;
  animal.corpo.rotation.x = 0;
  const subida =
    Math.sin(relogio * VIEW.coracao.batidaEmHertz * Math.PI * 2) * VIEW.coracao.balancoEmMetros;
  animal.coracao.position.set(bicho.x, y + VIEW.coracao.alturaEmMetros + subida, bicho.z);
  animal.coracao.rotation.y = bicho.virado;
  if (animal.rabo) {
    const rapido = bicho.acariciado > 0;
    const hertz = rapido ? VIEW.abanoRapidoEmHertz : VIEW.abanoEmHertz;
    animal.rabo.rotation.y = Math.sin(relogio * hertz * Math.PI * 2) * VIEW.abanoEmRadianos;
  }
  return bicho.andando
    ? Math.sin(relogio * VIEW.passoEmHertz * Math.PI * 2) * VIEW.passoEmRadianos
    : 0;
}

/** O osso preso à cabeça: acompanha o focinho quando ele levanta. */
function criarOsso(cachorro: Animal, modelos: AcervoDeModelos): Object3D {
  const osso = modelos.pegarModeloDaLuz('bone').clone();
  const [x, y, z] = VIEW.ossoEm;
  osso.position.set(x, y, z);
  if (cachorro.cabeca) osso.position.sub(cachorro.cabeca.position);
  osso.visible = false;
  (cachorro.cabeca ?? cachorro.corpo).add(osso);
  return osso;
}

export function criarDesenhoDosBichos(cena: Object3D, modelos: AcervoDeModelos) {
  const cachorro = criarAnimal(cena, modelos, 'dog');
  const gato = criarAnimal(cena, modelos, 'cat');
  const osso = criarOsso(cachorro, modelos);
  let relogio = 0;
  return {
    atualizar(estado: EstadoDoJogo, segundos: number): void {
      relogio += segundos;
      const { bichos } = estado;
      const golpeDoCachorro = colocar(cachorro, estado, bichos.dog, relogio);
      osso.visible = estado.reabertura.ossoAchado === true;
      if (bichos.dog.sentando) {
        // Sentado: o corpo empina e as patas de trás vão para a frente.
        cachorro.corpo.rotation.x = -VIEW.sentada.inclinacaoEmRadianos;
        cachorro.corpo.position.y = VIEW.sentada.elevacaoEmMetros;
        pernasDaPose(cachorro, 0, VIEW.sentada.inclinacaoEmRadianos, VIEW.sentada.fundoEmRadianos);
      } else pernasDaPose(cachorro, golpeDoCachorro, 0, 0);
      if (cachorro.cabeca)
        cachorro.cabeca.rotation.x = bichos.dog.apontando > 0 ? VIEW.cabecaDoPontoEmRadianos : 0;

      const golpeDoGato = colocar(gato, estado, bichos.cat, relogio);
      if (bichos.cat.dormindo) {
        gato.corpo.position.y = -VIEW.dormir.quedaEmMetros;
        pernasDaPose(gato, 0, -VIEW.dormir.pernaEmRadianos, VIEW.dormir.pernaEmRadianos);
      } else pernasDaPose(gato, golpeDoGato, 0, 0);
      if (gato.cabeca)
        gato.cabeca.rotation.x = bichos.cat.dormindo ? VIEW.dormir.cabecaEmRadianos : 0;
    },
  };
}
