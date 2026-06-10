import { useState, useCallback } from 'react';
import { Sparkles, Send, Loader2, PlusCircle, Check, Lightbulb } from 'lucide-react';
import type { DiagramNode, DiagramEdge, AISuggestion } from '@/types';
import { generateId } from '@/lib/id';

interface AIHelperPanelProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onNodesChange: (nodes: DiagramNode[]) => void;
  onEdgesChange: (edges: DiagramEdge[]) => void;
  setSelectedNodeId: (id: string | null) => void;
}

const SAMPLE_PROMPTS = [
  { title: 'Cải tiến hạ tầng CNTT', text: 'Xây dựng kế hoạch cải tiến hệ thống phòng máy vi tính, phần mềm thực hành' },
  { title: 'Tuyển sinh số', text: 'Bổ sung quy trình tuyển sinh kết hợp đánh giá năng lực ngoại ngữ và tin học' },
  { title: 'Chuyển giao KHCN', text: 'Chỉ tiêu tài chính và quy trình thẩm định chuyển giao công nghệ' },
];

export default function AIHelperPanel({
  nodes, edges, onNodesChange, onEdgesChange, setSelectedNodeId,
}: AIHelperPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleGenerate = useCallback(async (text?: string) => {
    const input = text || prompt.trim();
    if (!input) return;

    setIsLoading(true);
    setError(null);
    setSuggestions([]);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: input,
          currentNodes: nodes.map(n => ({
            id: n.id, label: n.label, type: n.type, department: n.department,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Lỗi kết nối AI.');
      setSuggestions(data.suggestions || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Lỗi không xác định.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, nodes]);

  const handleAddSuggestion = useCallback((item: AISuggestion) => {
    const parent = nodes.find(n => n.id === item.connectToId) || nodes[nodes.length - 1];
    const px = parent?.x ?? 400;
    const py = parent?.y ?? 300;

    const newId = generateId('ai-node');
    const newNode: DiagramNode = {
      id: newId,
      label: item.label,
      description: item.description,
      x: px + (Math.random() * 120 - 60),
      y: py + 150,
      type: item.type,
      colorPreset: item.type === 'output' ? 'emerald' : 'indigo',
      department: 'Đề xuất AI',
      status: 'draft',
    };
    const newEdge: DiagramEdge = {
      id: generateId('ai-edge'),
      source: item.connectToId,
      target: newId,
    };

    onNodesChange([...nodes, newNode]);
    onEdgesChange([...edges, newEdge]);
    setSelectedNodeId(newId);
    setSuggestions(prev => prev.filter(s => s !== item));
    setSuccessMessage(`Đã thêm "${item.label}"`);
    setTimeout(() => setSuccessMessage(null), 3000);
  }, [nodes, edges, onNodesChange, onEdgesChange, setSelectedNodeId]);

  const handleAddAll = useCallback(() => {
    if (suggestions.length === 0) return;
    let tempNodes = [...nodes];
    let tempEdges = [...edges];

    suggestions.forEach((item, i) => {
      const parent = tempNodes.find(n => n.id === item.connectToId) || tempNodes[tempNodes.length - 1];
      const newId = generateId(`ai-${i}`);
      tempNodes.push({
        id: newId,
        label: item.label,
        description: item.description,
        x: (parent?.x ?? 400) + i * 60 - suggestions.length * 25,
        y: (parent?.y ?? 300) + 150,
        type: item.type,
        colorPreset: 'indigo',
        department: 'Đề xuất AI',
        status: 'draft',
      });
      tempEdges.push({
        id: generateId('ai-edge'),
        source: item.connectToId,
        target: newId,
      });
    });

    onNodesChange(tempNodes);
    onEdgesChange(tempEdges);
    setSuggestions([]);
    setSuccessMessage(`Đã thêm ${suggestions.length} nút.`);
    setTimeout(() => setSuccessMessage(null), 3000);
  }, [suggestions, nodes, edges, onNodesChange, onEdgesChange]);

  return (
    <aside className="w-80 shrink-0 bg-slate-950 border-r border-slate-800 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <h2 className="text-sm font-bold text-white">Trợ lý AI</h2>
        </div>
        <p className="text-[10px] text-slate-400 mt-1">
          Gợi ý thông minh cho sơ đồ chiến lược
        </p>
      </div>

      {/* Input */}
      <div className="p-3 border-b border-slate-800">
        <form onSubmit={e => { e.preventDefault(); handleGenerate(); }}>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Mô tả yêu cầu bổ sung cho sơ đồ..."
            className="w-full h-20 bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            {isLoading ? 'Đang xử lý...' : 'Tạo đề xuất'}
          </button>
        </form>
      </div>

      {/* Sample prompts */}
      <div className="p-3 border-b border-slate-800 space-y-1.5">
        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wide">Gợi ý nhanh</p>
        {SAMPLE_PROMPTS.map((s, i) => (
          <button
            key={i}
            onClick={() => { setPrompt(s.text); handleGenerate(s.text); }}
            className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-colors cursor-pointer flex items-center gap-2"
          >
            <Lightbulb className="w-3 h-3 text-amber-400 shrink-0" />
            {s.title}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {error && (
          <div className="p-2 rounded-lg bg-rose-950/50 border border-rose-800 text-[11px] text-rose-300">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="p-2 rounded-lg bg-emerald-950/50 border border-emerald-800 text-[11px] text-emerald-300 flex items-center gap-1.5">
            <Check className="w-3 h-3" /> {successMessage}
          </div>
        )}
        {suggestions.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-400 font-semibold">{suggestions.length} đề xuất</span>
              <button
                onClick={handleAddAll}
                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                Thêm tất cả
              </button>
            </div>
            {suggestions.map((item, i) => (
              <div key={i} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                <p className="text-[11px] font-semibold text-white">{item.label}</p>
                <p className="text-[10px] text-slate-400">{item.description}</p>
                <button
                  onClick={() => handleAddSuggestion(item)}
                  className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                >
                  <PlusCircle className="w-3 h-3" /> Thêm vào sơ đồ
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
