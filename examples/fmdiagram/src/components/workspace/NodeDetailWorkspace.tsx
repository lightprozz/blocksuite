import { useState, useEffect } from 'react';
import {
  ArrowLeft, FileText, Layers, Building, Sliders,
  BarChart3, AlertCircle, Plus, Trash2,
} from 'lucide-react';
import type { DiagramNode, DiagramEdge } from '@/types';
import { getCoverGradient, getStatusBadge } from '@/lib/colors';
import BlockEditor from '../sidebar/BlockEditor';

interface NodeDetailWorkspaceProps {
  nodeId: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onNodesChange: (nodes: DiagramNode[]) => void;
  onClose: () => void;
}

export default function NodeDetailWorkspace({
  nodeId, nodes, edges, onNodesChange, onClose,
}: NodeDetailWorkspaceProps) {
  const node = nodes.find(n => n.id === nodeId);

  if (!node) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex items-center justify-center text-white z-50">
        <div className="text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold">Không tìm thấy phần tử</p>
          <button onClick={onClose} className="px-4 py-2 bg-indigo-600 rounded-lg text-xs font-semibold cursor-pointer">
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  const isDocType = node.targetType === 'document';
  const gradient = getCoverGradient(node.colorPreset);
  const status = getStatusBadge(node.status);
  const connectedNodes = edges
    .filter(e => e.source === node.id || e.target === node.id)
    .map(e => {
      const otherId = e.source === node.id ? e.target : e.source;
      return nodes.find(n => n.id === otherId);
    })
    .filter(Boolean) as DiagramNode[];

  const handleUpdateField = (field: keyof DiagramNode, value: unknown) => {
    onNodesChange(nodes.map(n => n.id === node.id ? { ...n, [field]: value } : n));
  };

  // Local task checklist state (persisted to localStorage)
  const [tasks, setTasks] = useState<{ id: string; label: string; checked: boolean }[]>(() => {
    const saved = localStorage.getItem(`workspace-tasks-${node.id}`);
    if (saved) return JSON.parse(saved);
    return [
      { id: 't-1', label: 'Rà soát pháp lý', checked: node.status === 'completed' },
      { id: 't-2', label: 'Tối ưu hóa nguồn kinh phí', checked: false },
      { id: 't-3', label: 'Tập huấn triển khai', checked: false },
    ];
  });
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    localStorage.setItem(`workspace-tasks-${node.id}`, JSON.stringify(tasks));
  }, [tasks, node.id]);

  return (
    <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col overflow-hidden animate-in fade-in">
      {/* Cover header */}
      <div className={`h-32 shrink-0 bg-gradient-to-r ${gradient} relative`}>
        <button
          onClick={onClose}
          className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-slate-950/60 backdrop-blur-sm rounded-lg text-xs font-semibold text-white border border-white/10 cursor-pointer hover:bg-slate-950/80 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại sơ đồ
        </button>
        <div className="absolute bottom-4 left-4">
          <h1 className="text-lg font-bold text-white drop-shadow-lg">{node.label}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-[10px] px-2 py-0.5 rounded border ${status.className}`}>
              {status.label}
            </span>
            {node.department && (
              <span className="text-[10px] text-white/70 flex items-center gap-1">
                <Building className="w-3 h-3" /> {node.department}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Description */}
          <div className="mb-6">
            <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
              Mô tả
            </label>
            <textarea
              value={node.description || ''}
              onChange={e => handleUpdateField('description', e.target.value)}
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white resize-none focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Document blocks (if doc type) */}
          {isDocType && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-bold text-white">Nội dung tài liệu</h2>
              </div>
              <BlockEditor
                blocks={node.documentBlocks || []}
                onChange={blocks => handleUpdateField('documentBlocks', blocks)}
              />
            </div>
          )}

          {/* Task checklist */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Danh sách công việc</h2>
            </div>
            <div className="space-y-1.5">
              {tasks.map(task => (
                <div key={task.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-900">
                  <input
                    type="checkbox"
                    checked={task.checked}
                    onChange={() => setTasks(prev => prev.map(t => t.id === task.id ? { ...t, checked: !t.checked } : t))}
                    className="cursor-pointer"
                  />
                  <span className={`text-xs flex-1 ${task.checked ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                    {task.label}
                  </span>
                  <button
                    onClick={() => setTasks(prev => prev.filter(t => t.id !== task.id))}
                    className="p-0.5 text-slate-600 hover:text-rose-400 cursor-pointer opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (!newTask.trim()) return;
                setTasks(prev => [...prev, { id: `t-${Date.now()}`, label: newTask.trim(), checked: false }]);
                setNewTask('');
              }}
              className="flex gap-2 mt-2"
            >
              <input
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                placeholder="Thêm công việc..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button type="submit" className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold text-white cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right sidebar - metrics & connections */}
        <div className="w-72 shrink-0 border-l border-slate-800 overflow-y-auto p-4 space-y-6">
          {/* Progress */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <h3 className="text-xs font-bold text-white">Tiến độ</h3>
            </div>
            <div className="bg-slate-900 rounded-lg p-3">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Hoàn thành</span>
                <span>{tasks.filter(t => t.checked).length}/{tasks.length}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{ width: `${tasks.length > 0 ? (tasks.filter(t => t.checked).length / tasks.length) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* Connected nodes */}
          <div>
            <h3 className="text-xs font-bold text-white mb-2">Liên kết ({connectedNodes.length})</h3>
            <div className="space-y-1.5">
              {connectedNodes.map(cn => (
                <div key={cn.id} className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                  {cn.label}
                </div>
              ))}
            </div>
          </div>

          {/* Metadata */}
          <div>
            <h3 className="text-xs font-bold text-white mb-2">Thông tin</h3>
            <div className="space-y-2 text-[11px] text-slate-400">
              <div className="flex justify-between">
                <span>ID</span>
                <span className="font-mono text-slate-500">{node.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Loại</span>
                <span>{node.type || 'process'}</span>
              </div>
              <div className="flex justify-between">
                <span>Vị trí</span>
                <span>({Math.round(node.x)}, {Math.round(node.y)})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
