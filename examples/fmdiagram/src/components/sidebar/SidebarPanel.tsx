import { useState } from 'react';
import { Settings, FileText, Plus, Download } from 'lucide-react';
import type { DiagramNode, DiagramEdge, NodeType } from '@/types';
import { generateId } from '@/lib/id';
import NodeProperties from './NodeProperties';
import BlockEditor from './BlockEditor';

interface SidebarPanelProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  onNodesChange: (nodes: DiagramNode[]) => void;
  onEdgesChange: (edges: DiagramEdge[]) => void;
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  onDeleteNode: (id: string) => void;
}

export default function SidebarPanel({
  nodes, edges, onNodesChange, onEdgesChange,
  selectedNodeId, setSelectedNodeId, onDeleteNode,
}: SidebarPanelProps) {
  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const [activeTab, setActiveTab] = useState<'properties' | 'document'>('properties');
  const [nodeName, setNodeName] = useState('');
  const [nodeType, setNodeType] = useState<NodeType>('process');

  const handleUpdateNode = (field: keyof DiagramNode, value: unknown) => {
    if (!selectedNodeId) return;
    onNodesChange(nodes.map(n => n.id === selectedNodeId ? { ...n, [field]: value } : n));
  };

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    const label = nodeName.trim() || 'Nút mới';
    const newNode: DiagramNode = {
      id: generateId('custom'),
      label,
      description: 'Mô tả tóm tắt.',
      x: 150 + Math.random() * 200,
      y: 150 + Math.random() * 200,
      type: nodeType,
      colorPreset: nodeType === 'primary' ? 'indigo' : nodeType === 'input' ? 'purple' : 'blue',
      department: 'Hội đồng Khoa/Trường',
      status: 'draft',
    };
    onNodesChange([...nodes, newNode]);
    setSelectedNodeId(newNode.id);
    setNodeName('');
  };

  return (
    <aside className="w-80 shrink-0 bg-slate-950 border-l border-slate-800 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-bold text-white">Thuộc tính</h2>
        </div>
      </div>

      {/* Add new node form */}
      <div className="p-3 border-b border-slate-800">
        <form onSubmit={handleAddNode} className="flex gap-2">
          <input
            value={nodeName}
            onChange={e => setNodeName(e.target.value)}
            placeholder="Tên nút mới..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <select
            value={nodeType}
            onChange={e => setNodeType(e.target.value as NodeType)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[10px] text-white focus:outline-none"
          >
            <option value="process">Quy trình</option>
            <option value="primary">Chiến lược</option>
            <option value="input">Đầu vào</option>
            <option value="output">Đầu ra</option>
            <option value="database">CSDL</option>
          </select>
          <button type="submit" className="p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white cursor-pointer">
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Selected node details */}
      <div className="flex-1 overflow-y-auto">
        {selectedNode ? (
          <div className="p-3">
            {/* Tabs for nodes with documents */}
            {selectedNode.targetType === 'document' && (
              <div className="flex gap-1 mb-3 p-0.5 bg-slate-900 rounded-lg">
                <button
                  onClick={() => setActiveTab('properties')}
                  className={`flex-1 py-1.5 text-[10px] font-semibold rounded-md cursor-pointer transition-colors ${
                    activeTab === 'properties' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Settings className="w-3 h-3 inline mr-1" /> Thuộc tính
                </button>
                <button
                  onClick={() => setActiveTab('document')}
                  className={`flex-1 py-1.5 text-[10px] font-semibold rounded-md cursor-pointer transition-colors ${
                    activeTab === 'document' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3 h-3 inline mr-1" /> Tài liệu
                </button>
              </div>
            )}

            {activeTab === 'properties' || !selectedNode.targetType ? (
              <NodeProperties
                node={selectedNode}
                nodes={nodes}
                edges={edges}
                onUpdate={handleUpdateNode}
                onDelete={() => onDeleteNode(selectedNode.id)}
              />
            ) : (
              <BlockEditor
                blocks={selectedNode.documentBlocks || []}
                onChange={blocks => handleUpdateNode('documentBlocks', blocks)}
              />
            )}
          </div>
        ) : (
          <div className="p-4 text-center">
            <p className="text-xs text-slate-500">Chọn một nút để xem thuộc tính</p>
            <div className="mt-4 space-y-2">
              <p className="text-[10px] text-slate-600 font-semibold uppercase">Tổng quan</p>
              <div className="text-xs text-slate-400 space-y-1">
                <p>{nodes.length} nút • {edges.length} liên kết</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
