// A ferramenta muda conforme o nível de Força. Em ordem crescente.
export const TOOLS = [
  { id: 'hand', strengthLevel: 0 },
  { id: 'shovel', strengthLevel: 4 },
  { id: 'hook', strengthLevel: 8 },
  { id: 'hose', strengthLevel: 12 },
  { id: 'suction', strengthLevel: 16 },
] as const;

export type ToolId = (typeof TOOLS)[number]['id'];
