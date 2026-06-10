import type { DiagramNode, DiagramEdge } from '@/types';

interface CanvasEdgeProps {
  edge: DiagramEdge;
  nodes: DiagramNode[];
  nodeWidth: number;
  nodeHeight: number;
}

export default function CanvasEdge({ edge, nodes, nodeWidth, nodeHeight }: CanvasEdgeProps) {
  const sourceNode = nodes.find(n => n.id === edge.source);
  const targetNode = nodes.find(n => n.id === edge.target);
  if (!sourceNode || !targetNode) return null;

  const sx = sourceNode.x + nodeWidth / 2;
  const sy = sourceNode.y + nodeHeight;
  const tx = targetNode.x + nodeWidth / 2;
  const ty = targetNode.y;

  const midY = (sy + ty) / 2;

  return (
    <path
      d={`M ${sx} ${sy} C ${sx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`}
      fill="none"
      stroke={edge.color || '#475569'}
      strokeWidth="2"
      strokeLinecap="round"
      markerEnd="url(#arrowhead)"
      className="transition-colors hover:stroke-indigo-400"
    />
  );
}
