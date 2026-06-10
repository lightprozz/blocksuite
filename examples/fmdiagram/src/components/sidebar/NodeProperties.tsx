import { Edit3, Trash2, Tag } from 'lucide-react';
import type { DiagramNode, DiagramEdge, NodeType, NodeStatus } from '@/types';

interface NodePropertiesProps {
  node: DiagramNode;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onUpdate: (field: keyof DiagramNode, value: unknown) => void;
  onDelete: () => void;
}

const NODE_TYPES: { value: NodeType; label: string }[] = [
  { value: 'primary', label: 'Chiến lược chính' },
  { value: 'input', label: 'Đầu vào / Quy định' },
  { value: 'process', label: 'Quy trình' },
  { value: 'output', label: 'Đầu ra' },
  { value: 'database', label: 'Cơ sở dữ liệu' },
];

const STATUSES: { value: NodeStatus; label: string }[] = [
  { value: 'active', label: 'Đang thực hiện' },
  { value: 'draft', label: 'Bản nháp' },
  { value: 'review', label: 'Đang xét duyệt' },
  { value: 'completed', label: 'Hoàn thành' },
];

const COLOR_OPTIONS = ['indigo', 'purple', 'blue', 'emerald', 'red', 'slate'];

export default function NodeProperties({ node, nodes, edges, onUpdate, onDelete }: NodePropertiesProps) {
  const connectedEdges = edges.filter(e => e.source === node.id || e.target === node.id);

  return (
    <div className="space-y-4">
      {/* Label */}
      <div>
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
          Tên nút
        </label>
        <div className="flex items-center gap-2">
          <input
            value={node.label}
            onChange={e => onUpdate('label', e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <Edit3 className="w-3.5 h-3.5 text-slate-500" />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
          Mô tả
        </label>
        <textarea
          value={node.description || ''}
          onChange={e => onUpdate('description', e.target.value)}
          rows={3}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white resize-none focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Type */}
      <div>
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
          Loại nút
        </label>
        <select
          value={node.type || 'process'}
          onChange={e => onUpdate('type', e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        >
          {NODE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      {/* Status */}
      <div>
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
          Trạng thái
        </label>
        <select
          value={node.status || 'draft'}
          onChange={e => onUpdate('status', e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        >
          {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Department */}
      <div>
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
          Đơn vị phụ trách
        </label>
        <input
          value={node.department || ''}
          onChange={e => onUpdate('department', e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Color */}
      <div>
        <label className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide block mb-1">
          <Tag className="w-3 h-3 inline mr-1" /> Màu sắc
        </label>
        <div className="flex gap-2 flex-wrap">
          {COLOR_OPTIONS.map(c => (
            <button
              key={c}
              onClick={() => onUpdate('colorPreset', c)}
              className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                node.colorPreset === c ? 'scale-125 border-white' : 'border-slate-700'
              } bg-${c === 'slate' ? 'slate' : c}-600`}
              title={c}
            />
          ))}
        </div>
      </div>

      {/* Connections info */}
      <div className="pt-2 border-t border-slate-800">
        <p className="text-[10px] text-slate-500">
          {connectedEdges.length} liên kết
        </p>
      </div>

      {/* Delete */}
      <button
        onClick={onDelete}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-rose-950/50 hover:bg-rose-900/50 border border-rose-800 rounded-lg text-xs font-semibold text-rose-300 cursor-pointer transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" /> Xóa nút này
      </button>
    </div>
  );
}
