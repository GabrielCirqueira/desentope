// Transforma o arquivo de som em som pronto para tocar.
export async function decodificar(contexto: AudioContext, arquivo: string): Promise<AudioBuffer> {
  const resposta = await fetch(arquivo);
  if (!resposta.ok) throw new Error(`Falha ao carregar ${arquivo}: ${resposta.status}`);
  return contexto.decodeAudioData(await resposta.arrayBuffer());
}
