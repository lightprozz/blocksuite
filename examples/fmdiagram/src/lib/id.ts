let counter = 0;

export function generateId(prefix = 'node'): string {
  return `${prefix}-${Date.now()}-${++counter}`;
}
