import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type { DocumentBlock, BlockType } from '@/types';
import { createBlock, moveBlockUp, moveBlockDown } from '@/lib/blocks';

interface BlockEditorProps {
  blocks: DocumentBlock[];
  onChange: (blocks: DocumentBlock[]) => void;
}

const BLOCK_TYPES: { value: BlockType; label: string }[] = [
  { value: 'heading1', label: 'H1' },
  { value: 'heading2', label: 'H2' },
  { value: 'text', label: 'Text' },
  { value: 'bullet', label: 'Bullet' },
  { value: 'todo', label: 'Todo' },
  { value: 'callout', label: 'Callout' },
  { value: 'quote', label: 'Quote' },
];

function BlockItem({
  block, index, total,
  onEdit, onToggleCheck, onMoveUp, onMoveDown, onDelete,
}: {
  block: DocumentBlock;
  index: number;
  total: number;
  onEdit: (content: string) => void;
  onToggleCheck: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}) {
  const typeStyles: Record<string, string> = {
    heading1: 'text-sm font-bold text-white',
    heading2: 'text-xs font-semibold text-slate-200',
    bullet: 'text-xs text-slate-300 pl-3 border-l-2 border-slate-700',
    todo: 'text-xs text-slate-300',
    callout: 'text-xs text-amber-200 bg-amber-950/30 rounded p-1.5',
    quote: 'text-xs text-slate-400 italic border-l-2 border-indigo-700 pl-3',
    text: 'text-xs text-slate-300',
  };

  return (
    <div className="group flex items-start gap-2 py-1.5 px-2 rounded-lg hover:bg-slate-800/50">
      {block.type === 'todo' && (
        <input
          type="checkbox"
          checked={block.checked ?? false}
          onChange={onToggleCheck}
          className="mt-0.5 cursor-pointer"
        />
      )}
      <input
        value={block.content}
        onChange={e => onEdit(e.target.value)}
        className={`flex-1 bg-transparent border-none outline-none ${typeStyles[block.type] || typeStyles.text} ${
          block.type === 'todo' && block.checked ? 'line-through opacity-60' : ''
        }`}
      />
      <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
        <button onClick={onMoveUp} disabled={index === 0} className="p-0.5 text-slate-500 hover:text-white cursor-pointer disabled:opacity-30">
          <ArrowUp className="w-3 h-3" />
        </button>
        <button onClick={onMoveDown} disabled={index === total - 1} className="p-0.5 text-slate-500 hover:text-white cursor-pointer disabled:opacity-30">
          <ArrowDown className="w-3 h-3" />
        </button>
        <button onClick={onDelete} className="p-0.5 text-slate-500 hover:text-rose-400 cursor-pointer">
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export default function BlockEditor({ blocks, onChange }: BlockEditorProps) {
  return (
    <div className="space-y-2">
      <div className="space-y-0.5">
        {blocks.map((block, i) => (
          <BlockItem
            key={block.id}
            block={block}
            index={i}
            total={blocks.length}
            onEdit={content => onChange(blocks.map(b => b.id === block.id ? { ...b, content } : b))}
            onToggleCheck={() => onChange(blocks.map(b => b.id === block.id ? { ...b, checked: !b.checked } : b))}
            onMoveUp={() => onChange(moveBlockUp(blocks, i))}
            onMoveDown={() => onChange(moveBlockDown(blocks, i))}
            onDelete={() => onChange(blocks.filter(b => b.id !== block.id))}
          />
        ))}
      </div>

      {/* Add block toolbar */}
      <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-800">
        {BLOCK_TYPES.map(bt => (
          <button
            key={bt.value}
            onClick={() => onChange([...blocks, createBlock(bt.value)])}
            className="px-2 py-1 text-[10px] bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded text-slate-300 cursor-pointer transition-colors"
          >
            <Plus className="w-2.5 h-2.5 inline mr-0.5" />{bt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
