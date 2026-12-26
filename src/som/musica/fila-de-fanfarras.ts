// A fila das fanfarras: a próxima começa quando a anterior acaba.
export function criarFilaDaFanfarra() {
  let livreEm = 0;
  /** Devolve quantos segundos a fanfarra de `seconds` espera, contando de `now`. */
  return (agora: number, atrasoEmSegundos: number, segundos: number): number => {
    const comeco = Math.max(agora + atrasoEmSegundos, livreEm);
    livreEm = comeco + segundos;
    return comeco - agora;
  };
}
