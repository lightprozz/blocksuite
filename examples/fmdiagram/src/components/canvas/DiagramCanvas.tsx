import { useRef, useState, useCallback } from 'react';
import type { DiagramNode, DiagramEdge, DiagramState, NodeType } from '@/types';
import { useCanvasInteraction } from '@/hooks/useCanvasInteraction';
import { generateId } from '@/lib/id';
import { exportToJSON, parseImportedJSON } from '@/lib/export';
import CanvasNode from './CanvasNode';
import CanvasEdge from './CanvasEdge';
import CanvasToolbar from './CanvasToolbar';

const NODE_WIDTH = 240;
const NODE_HEIGHT = 76;

interface DiagramCanvasProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  setNodes: (nodes: DiagramNode[]) => void;
  setEdges: (edges: DiagramEdge[]) => void;
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  onNodeDoubleClick: (node: DiagramNode) => void;
  addNode: (node: DiagramNode) => void;
  addEdge: (edge: DiagramEdge) => boolean;
  pushState: (state: DiagramState) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export default function DiagramCanvas({
  nodes, edges, setNodes, setEdges,
  selectedNodeId, setSelectedNodeId,
  onNodeDoubleClick,
  addNode, addEdge, pushState,
  undo, redo, canUndo, canRedo,
}: DiagramCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    panX, panY, zoom, isPanning,
    interactionMode, setInteractionMode,
    toCanvasCoords, getViewCenter, handleWheel,
    startPan, movePan, endPan,
    zoomIn, zoomOut, resetView,
  } = useCanvasInteraction(containerRef);

  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connectingSourceId, setConnectingSourceId] = useState<string | null>(null);
  const [mouseCanvasPos, setMouseCanvasPos] = useState({ x: 0, y: 0 });
  const [lastSelectedNodeId, setLastSelectedNodeId] = useState<string | null>(null);
  const [snapToGrid, setSnapToGrid] = useState(false);

  const handleNodeMouseDown = useCallback((e: React.MouseEvent, node: DiagramNode) => {
    e.stopPropagation();
    setLastSelectedNodeId(selectedNodeId);
    setSelectedNodeId(node.id);
    const coords = toCanvasCoords(e.clientX, e.clientY);
    setDraggedNodeId(node.id);
    setDragOffset({ x: coords.x - node.x, y: coords.y - node.y });
  }, [selectedNodeId, setSelectedNodeId, toCanvasCoords]);

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target === containerRef.current || target.classList.contains('canvas-background')) {
      setSelectedNodeId(null);
      if (interactionMode === 'pan' || e.button === 1) {
        startPan(e.clientX, e.clientY);
        e.preventDefault();
      }
    }
  }, [interactionMode, setSelectedNodeId, startPan]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    const coords = toCanvasCoords(e.clientX, e.clientY);
    setMouseCanvasPos(coords);

    if (isPanning) {
      movePan(e.clientX, e.clientY);
    } else if (draggedNodeId) {
      setNodes(nodes.map(node => {
        if (node.id !== draggedNodeId) return node;
        let newX = Math.max(-500, Math.min(2500, coords.x - dragOffset.x));
        let newY = Math.max(-500, Math.min(2500, coords.y - dragOffset.y));
        if (snapToGrid) {
          newX = Math.round(newX / 20) * 20;
          newY = Math.round(newY / 20) * 20;
        } else {
          newX = Math.round(newX);
          newY = Math.round(newY);
        }
        return { ...node, x: newX, y: newY };
      }));
    }
  }, [toCanvasCoords, isPanning, movePan, draggedNodeId, dragOffset, nodes, setNodes, snapToGrid]);

  const handleCanvasMouseUp = useCallback((e: React.MouseEvent) => {
    if (isPanning) endPan();
    if (draggedNodeId) {
      setDraggedNodeId(null);
      pushState({ nodes, edges });
    }
    if (connectingSourceId) {
      const target = (e.target as HTMLElement).closest('[data-node-id]');
      if (target) {
        const targetId = target.getAttribute('data-node-id');
        if (targetId && targetId !== connectingSourceId) {
          addEdge({
            id: generateId('edge'),
            source: connectingSourceId,
            target: targetId,
          });
        }
      }
      setConnectingSourceId(null);
    }
  }, [isPanning, endPan, draggedNodeId, connectingSourceId, nodes, edges, pushState, addEdge]);

  const handleAddNode = useCallback((type: NodeType = 'process') => {
    const center = getViewCenter();
    addNode({
      id: generateId('node'),
      label: type === 'primary' ? 'Mục tiêu chiến lược mới'
        : type === 'input' ? 'Định mức quy định mới'
        : type === 'database' ? 'Cơ sở dữ liệu mới'
        : 'Quy trình mới',
      description: 'Chưa cấu hình chi tiết.',
      x: center.x - NODE_WIDTH / 2,
      y: center.y - NODE_HEIGHT / 2,
      type,
      colorPreset: type === 'primary' ? 'indigo' : type === 'input' ? 'purple' : type === 'database' ? 'red' : 'blue',
      status: 'draft',
      department: 'Hội đồng chuyên môn',
    });
  }, [getViewCenter, addNode]);

  const handleAddDocNode = useCallback(() => {
    const center = getViewCenter();
    addNode({
      id: generateId('node-doc'),
      label: 'Tài liệu mới (Document)',
      description: 'Nhấp đúp để soạn thảo nội dung.',
      x: center.x - NODE_WIDTH / 2,
      y: center.y - NODE_HEIGHT / 2,
      type: 'process',
      colorPreset: 'purple',
      status: 'draft',
      department: 'Tổ Biên Soạn',
      targetType: 'document',
      documentBlocks: [
        { id: generateId('blk'), type: 'heading1', content: 'Tài liệu mới' },
        { id: generateId('blk'), type: 'text', content: 'Nhập nội dung...' },
      ],
    });
  }, [getViewCenter, addNode]);

  const handleQuickConnect = useCallback(() => {
    if (!selectedNodeId || !lastSelectedNodeId || selectedNodeId === lastSelectedNodeId) return;
    addEdge({
      id: generateId('edge'),
      source: lastSelectedNodeId,
      target: selectedNodeId,
    });
  }, [selectedNodeId, lastSelectedNodeId, addEdge]);

  const handleExport = useCallback(() => {
    exportToJSON({ nodes, edges });
  }, [nodes, edges]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = parseImportedJSON(event.target?.result as string);
      if (result) {
        pushState(result);
        setNodes(result.nodes);
        setEdges(result.edges);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [pushState, setNodes, setEdges]);

  return (
    <div className="flex-1 relative overflow-hidden bg-slate-950">
      <CanvasToolbar
        interactionMode={interactionMode}
        onSetInteractionMode={setInteractionMode}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetView={resetView}
        onAddNode={handleAddNode}
        onAddDocNode={handleAddDocNode}
        onQuickConnect={handleQuickConnect}
        onExport={handleExport}
        onImport={handleImport}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      <div
        ref={containerRef}
        className="w-full h-full canvas-background"
        style={{ cursor: interactionMode === 'pan' ? 'grab' : 'default' }}
        onWheel={handleWheel}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onContextMenu={e => e.preventDefault()}
      >
        {/* Grid pattern background */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
          <defs>
            <pattern id="grid" width={20 * zoom} height={20 * zoom} patternUnits="userSpaceOnUse"
              x={panX % (20 * zoom)} y={panY % (20 * zoom)}>
              <circle cx="1" cy="1" r="0.5" fill="#475569" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Transform layer */}
        <div
          className="absolute"
          style={{
            transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
            transformOrigin: '0 0',
          }}
        >
          {/* Edges SVG */}
          <svg className="absolute top-0 left-0 w-[4000px] h-[4000px] pointer-events-none">
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
              </marker>
            </defs>
            {edges.map(edge => (
              <CanvasEdge
                key={edge.id}
                edge={edge}
                nodes={nodes}
                nodeWidth={NODE_WIDTH}
                nodeHeight={NODE_HEIGHT}
              />
            ))}
            {/* Connection in progress */}
            {connectingSourceId && (() => {
              const src = nodes.find(n => n.id === connectingSourceId);
              if (!src) return null;
              const sx = src.x + NODE_WIDTH / 2;
              const sy = src.y + NODE_HEIGHT;
              return (
                <line
                  x1={sx} y1={sy}
                  x2={mouseCanvasPos.x} y2={mouseCanvasPos.y}
                  stroke="#818cf8" strokeWidth="2" strokeDasharray="6 3"
                />
              );
            })()}
          </svg>

          {/* Nodes */}
          {nodes.map(node => (
            <CanvasNode
              key={node.id}
              node={node}
              isSelected={selectedNodeId === node.id}
              nodeWidth={NODE_WIDTH}
              nodeHeight={NODE_HEIGHT}
              onMouseDown={handleNodeMouseDown}
              onDoubleClick={onNodeDoubleClick}
              onConnectionStart={setConnectingSourceId}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
