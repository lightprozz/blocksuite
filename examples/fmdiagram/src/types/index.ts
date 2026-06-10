export type NodeType = 'primary' | 'input' | 'process' | 'output' | 'database';
export type NodeStatus = 'active' | 'draft' | 'review' | 'completed';
export type TargetType = 'diagram' | 'document' | 'sub_diagram';
export type BlockType = 'text' | 'heading1' | 'heading2' | 'bullet' | 'todo' | 'callout' | 'quote';

export interface DocumentBlock {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export interface CustomColor {
  bg: string;
  border: string;
  text: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  description?: string;
  x: number;
  y: number;
  type?: NodeType;
  colorPreset?: string;
  customColor?: CustomColor;
  department?: string;
  status?: NodeStatus;
  targetType?: TargetType;
  documentBlocks?: DocumentBlock[];
  subDiagramNodes?: DiagramNode[];
  subDiagramEdges?: DiagramEdge[];
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  color?: string;
}

export interface DiagramState {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface AISuggestion {
  label: string;
  type: NodeType;
  description: string;
  connectToId: string;
}
