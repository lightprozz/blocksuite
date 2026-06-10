import { Layers, CheckCircle2, HelpCircle, Clock, FileText } from 'lucide-react';
import type { DiagramNode } from '@/types';
import { getColorScheme, getStatusBadge } from '@/lib/colors';

interface CanvasNodeProps {
  node: DiagramNode;
  isSelected: boolean;
  nodeWidth: number;
  nodeHeight: number;
  onMouseDown: (e: React.MouseEvent, node: DiagramNode) => void;
  onDoubleClick: (node: DiagramNode) => void;
  onConnectionStart: (nodeId: string) => void;
}

function StatusIcon({ status }: { status?: string }) {
  switch (status) {
    case 'completed': return <CheckCircle2 className="w-3 h-3 text-emerald-400" />;
    case 'active': return <Clock className="w-3 h-3 text-blue-400" />;
    case 'review': return <HelpCircle className="w-3 h-3 text-amber-400" />;
    default: return <Layers className="w-3 h-3 text-slate-500" />;
  }
}

export default function CanvasNode({
  node,
  isSelected,
  nodeWidth,
  nodeHeight,
  onMouseDown,
  onDoubleClick,
  onConnectionStart,
}: CanvasNodeProps) {
  const colors = getColorScheme(node.colorPreset);
  const status = getStatusBadge(node.status);

  return (
    <div
      data-node-id={node.id}
      className={`absolute select-none rounded-xl border-2 shadow-lg backdrop-blur-sm transition-shadow cursor-grab active:cursor-grabbing ${colors.bg} ${colors.border} ${
        isSelected ? 'ring-2 ring-indigo-400 ring-offset-1 ring-offset-slate-950' : ''
      }`}
      style={{
        left: node.x,
        top: node.y,
        width: nodeWidth,
        height: nodeHeight,
      }}
      onMouseDown={e => onMouseDown(e, node)}
      onDoubleClick={() => onDoubleClick(node)}
    >
      {/* Content */}
      <div className="px-3 py-2 h-full flex flex-col justify-center overflow-hidden">
        <div className="flex items-center gap-1.5 mb-0.5">
          <StatusIcon status={node.status} />
          {node.targetType === 'document' && <FileText className="w-3 h-3 text-slate-400" />}
          <span className={`text-[10px] font-semibold truncate ${colors.text}`}>
            {node.label}
          </span>
        </div>
        {node.description && (
          <p className="text-[9px] text-slate-400 line-clamp-2 leading-tight">
            {node.description}
          </p>
        )}
        <div className="flex items-center gap-1 mt-1">
          <span className={`text-[8px] px-1.5 py-0.5 rounded border ${status.className}`}>
            {status.label}
          </span>
        </div>
      </div>

      {/* Connection handle (bottom) */}
      <div
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-slate-800 border-2 border-indigo-500 cursor-crosshair hover:bg-indigo-600 transition-colors z-10"
        onMouseDown={e => {
          e.stopPropagation();
          onConnectionStart(node.id);
        }}
      />

      {/* Connection handle (top) */}
      <div
        className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-slate-800 border-2 border-slate-600 z-10"
      />
    </div>
  );
}
