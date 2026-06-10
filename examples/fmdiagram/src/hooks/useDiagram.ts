import { useCallback } from 'react';
import type { DiagramNode, DiagramEdge, DiagramState } from '@/types';
import { useUndoRedo } from './useUndoRedo';
import { INITIAL_NODES, INITIAL_EDGES } from '@/data/defaultDiagram';

export function useDiagram() {
  const {
    state,
    setState,
    pushState,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndoRedo({ nodes: INITIAL_NODES, edges: INITIAL_EDGES });

  const { nodes, edges } = state;

  const setNodes = useCallback((nodesOrUpdater: DiagramNode[] | ((prev: DiagramNode[]) => DiagramNode[])) => {
    setState(prev => ({
      ...prev,
      nodes: typeof nodesOrUpdater === 'function' ? nodesOrUpdater(prev.nodes) : nodesOrUpdater,
    }));
  }, [setState]);

  const setEdges = useCallback((edgesOrUpdater: DiagramEdge[] | ((prev: DiagramEdge[]) => DiagramEdge[])) => {
    setState(prev => ({
      ...prev,
      edges: typeof edgesOrUpdater === 'function' ? edgesOrUpdater(prev.edges) : edgesOrUpdater,
    }));
  }, [setState]);

  const addNode = useCallback((node: DiagramNode) => {
    const next: DiagramState = { nodes: [...nodes, node], edges };
    pushState(next);
  }, [nodes, edges, pushState]);

  const updateNode = useCallback((id: string, updates: Partial<DiagramNode>) => {
    const next: DiagramState = {
      nodes: nodes.map(n => n.id === id ? { ...n, ...updates } : n),
      edges,
    };
    pushState(next);
  }, [nodes, edges, pushState]);

  const deleteNode = useCallback((id: string) => {
    const next: DiagramState = {
      nodes: nodes.filter(n => n.id !== id),
      edges: edges.filter(e => e.source !== id && e.target !== id),
    };
    pushState(next);
  }, [nodes, edges, pushState]);

  const addEdge = useCallback((edge: DiagramEdge) => {
    const exists = edges.some(
      e => (e.source === edge.source && e.target === edge.target) ||
           (e.source === edge.target && e.target === edge.source)
    );
    if (exists) return false;
    const next: DiagramState = { nodes, edges: [...edges, edge] };
    pushState(next);
    return true;
  }, [nodes, edges, pushState]);

  const deleteEdge = useCallback((id: string) => {
    const next: DiagramState = {
      nodes,
      edges: edges.filter(e => e.id !== id),
    };
    pushState(next);
  }, [nodes, edges, pushState]);

  const importDiagram = useCallback((imported: DiagramState) => {
    pushState(imported);
  }, [pushState]);

  const validateGraph = useCallback(() => {
    const connectedIds = new Set<string>();
    edges.forEach(e => {
      connectedIds.add(e.source);
      connectedIds.add(e.target);
    });
    const isolated = nodes.filter(n => !connectedIds.has(n.id));
    return {
      isValid: isolated.length === 0,
      isolatedNodes: isolated,
    };
  }, [nodes, edges]);

  return {
    nodes,
    edges,
    setNodes,
    setEdges,
    addNode,
    updateNode,
    deleteNode,
    addEdge,
    deleteEdge,
    importDiagram,
    validateGraph,
    pushState: (next: DiagramState) => pushState(next),
    undo,
    redo,
    canUndo,
    canRedo,
  };
}
