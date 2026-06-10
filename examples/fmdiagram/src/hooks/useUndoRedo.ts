import { useState, useCallback } from 'react';
import type { DiagramState } from '@/types';

export function useUndoRedo(initialState: DiagramState) {
  const [past, setPast] = useState<DiagramState[]>([]);
  const [present, setPresent] = useState<DiagramState>(initialState);
  const [future, setFuture] = useState<DiagramState[]>([]);

  const pushState = useCallback((nextState: DiagramState) => {
    setPast(prev => [...prev, structuredClone(present)]);
    setPresent(nextState);
    setFuture([]);
  }, [present]);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast(prev => prev.slice(0, -1));
    setFuture(prev => [structuredClone(present), ...prev]);
    setPresent(previous);
  }, [past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture(prev => prev.slice(1));
    setPast(prev => [...prev, structuredClone(present)]);
    setPresent(next);
  }, [future, present]);

  return {
    state: present,
    setState: setPresent,
    pushState,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
