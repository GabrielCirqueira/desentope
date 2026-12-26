// O que o documento dos modelos sabe de cada arquivo.

export interface Linha {
  caminho: string;
  nome: string;
  grupo: string;
  temNormal: boolean;
  temLuz: boolean;
  registered: boolean;
  nCarregado: boolean;
  lCarregado: boolean;
  texto: boolean;
  role: string;
  verdict: string;
}
