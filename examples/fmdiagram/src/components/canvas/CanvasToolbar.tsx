import {
  ZoomIn, ZoomOut, Maximize2, Plus, Undo2, Redo2,
  MousePointer2, Hand, FileText, GitMerge, Download, UploadCloud,
} from 'lucide-react';
import type { NodeType } from '@/types';

interface CanvasToolbarProps {
  interactionMode: 'select' | 'pan';
  onSetInteractionMode: (mode: 'select' | 'pan') => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onAddNode: (type?: NodeType) => void;
  onAddDocNode: () => void;
  onQuickConnect: () => void;
  onExport: () => void;
  onImport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

function ToolButton({
  onClick, title, active, disabled, children,
}: {
  onClick: () => void; title: string; active?: boolean; disabled?: boolean; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`p-2 rounded-lg transition-colors cursor-pointer ${
        active
          ? 'bg-indigo-600 text-white'
          : disabled
          ? 'text-slate-600 cursor-not-allowed'
          : 'text-slate-400 hover:text-white hover:bg-slate-800'
      }`}
    >
      {children}
    </button>
  );
}

export default function CanvasToolbar({
  interactionMode,
  onSetInteractionMode,
  onZoomIn, onZoomOut, onResetView,
  onAddNode, onAddDocNode, onQuickConnect,
  onExport, onImport,
  onUndo, onRedo, canUndo, canRedo,
}: CanvasToolbarProps) {
  return (
    <div className="absolute top-3 left-3 z-20 flex flex-col gap-1 bg-slate-900/90 border border-slate-800 rounded-xl p-1.5 backdrop-blur-sm shadow-xl">
      {/* Mode selection */}
      <ToolButton
        onClick={() => onSetInteractionMode('select')}
        title="Chọn (V)"
        active={interactionMode === 'select'}
      >
        <MousePointer2 className="w-4 h-4" />
      </ToolButton>
      <ToolButton
        onClick={() => onSetInteractionMode('pan')}
        title="Di chuyển canvas (H)"
        active={interactionMode === 'pan'}
      >
        <Hand className="w-4 h-4" />
      </ToolButton>

      <hr className="border-slate-800 my-0.5" />

      {/* Add nodes */}
      <ToolButton onClick={() => onAddNode('process')} title="Thêm nút mới">
        <Plus className="w-4 h-4" />
      </ToolButton>
      <ToolButton onClick={onAddDocNode} title="Thêm tài liệu (Document node)">
        <FileText className="w-4 h-4" />
      </ToolButton>
      <ToolButton onClick={onQuickConnect} title="Nối nhanh 2 nút đã chọn">
        <GitMerge className="w-4 h-4" />
      </ToolButton>

      <hr className="border-slate-800 my-0.5" />

      {/* Zoom */}
      <ToolButton onClick={onZoomIn} title="Phóng to">
        <ZoomIn className="w-4 h-4" />
      </ToolButton>
      <ToolButton onClick={onZoomOut} title="Thu nhỏ">
        <ZoomOut className="w-4 h-4" />
      </ToolButton>
      <ToolButton onClick={onResetView} title="Reset view">
        <Maximize2 className="w-4 h-4" />
      </ToolButton>

      <hr className="border-slate-800 my-0.5" />

      {/* Undo / Redo */}
      <ToolButton onClick={onUndo} title="Hoàn tác" disabled={!canUndo}>
        <Undo2 className="w-4 h-4" />
      </ToolButton>
      <ToolButton onClick={onRedo} title="Làm lại" disabled={!canRedo}>
        <Redo2 className="w-4 h-4" />
      </ToolButton>

      <hr className="border-slate-800 my-0.5" />

      {/* Import / Export */}
      <ToolButton onClick={onExport} title="Xuất JSON">
        <Download className="w-4 h-4" />
      </ToolButton>
      <ToolButton onClick={onImport} title="Nhập JSON">
        <UploadCloud className="w-4 h-4" />
      </ToolButton>
    </div>
  );
}
