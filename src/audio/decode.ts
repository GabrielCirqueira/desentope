export async function decode(context: AudioContext, file: string): Promise<AudioBuffer> {
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Falha ao carregar ${file}: ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}
