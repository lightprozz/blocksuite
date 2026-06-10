import type { DiagramState } from '@/types';

export function exportToJSON(state: DiagramState): void {
  const json = JSON.stringify(state, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fmdiagram_export_${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedJSON(text: string): DiagramState | null {
  try {
    const data = JSON.parse(text);
    if (data && Array.isArray(data.nodes) && Array.isArray(data.edges)) {
      return { nodes: data.nodes, edges: data.edges };
    }
    return null;
  } catch {
    return null;
  }
}
