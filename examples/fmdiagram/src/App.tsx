import { useState } from 'react';
import { Workflow, Sparkles, Settings, ShieldAlert } from 'lucide-react';
import { useDiagram, useApiHealth } from '@/hooks';
import { DiagramCanvas } from './components/canvas';
import { AIHelperPanel } from './components/ai-panel';
import { SidebarPanel } from './components/sidebar';
import { NodeDetailWorkspace } from './components/workspace';
import ValidationModal from './components/ValidationModal';

export default function App() {
  const diagram = useDiagram();
  const api = useApiHealth();

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeImmersiveNodeId, setActiveImmersiveNodeId] = useState<string | null>(null);
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [showConfigPanel, setShowConfigPanel] = useState(true);
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    isolatedNodes: typeof diagram.nodes;
  } | null>(null);

  const handleValidateGraph = () => {
    const result = diagram.validateGraph();
    setValidationResult(result);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Top Bar */}
      <header className="h-14 shrink-0 bg-slate-950 border-b border-slate-900 flex items-center justify-between px-4 z-20">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-indigo-600 rounded-lg text-white shadow shadow-indigo-500/50">
            <Workflow className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xs md:text-sm font-bold tracking-tight text-white flex items-center gap-2">
              FM Diagram
              <span className="hidden sm:inline-block text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-900 px-2 py-0.5 rounded-full font-medium">
                Strategic Planning
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 hidden md:block">
              Quản trị kế hoạch hành động & định mức chiến lược
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* API status badge */}
          {api.isChecked && (
            <div
              title={api.isOnline ? 'Gemini AI sẵn sàng' : 'Cần cấu hình GEMINI_API_KEY'}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                api.isOnline
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-900'
                  : 'bg-amber-950/40 text-amber-400 border-amber-900'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${api.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              AI: {api.isOnline ? 'ONLINE' : 'OFFLINE'}
            </div>
          )}

          <button
            onClick={handleValidateGraph}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-semibold cursor-pointer text-slate-300 hover:text-slate-100 transition-colors"
          >
            <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="hidden md:inline">Kiểm tra liên kết</span>
          </button>

          <button
            onClick={() => setShowAiPanel(p => !p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              showAiPanel
                ? 'bg-purple-950 text-purple-200 border border-purple-900'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">AI</span>
          </button>

          <button
            onClick={() => setShowConfigPanel(p => !p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              showConfigPanel
                ? 'bg-indigo-950 text-indigo-200 border border-indigo-900'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Thuộc tính</span>
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden w-full relative">
        {showAiPanel && (
          <AIHelperPanel
            nodes={diagram.nodes}
            edges={diagram.edges}
            onNodesChange={diagram.setNodes}
            onEdgesChange={diagram.setEdges}
            setSelectedNodeId={setSelectedNodeId}
          />
        )}

        <DiagramCanvas
          nodes={diagram.nodes}
          edges={diagram.edges}
          setNodes={diagram.setNodes}
          setEdges={diagram.setEdges}
          selectedNodeId={selectedNodeId}
          setSelectedNodeId={setSelectedNodeId}
          onNodeDoubleClick={n => setActiveImmersiveNodeId(n.id)}
          addNode={diagram.addNode}
          addEdge={diagram.addEdge}
          pushState={diagram.pushState}
          undo={diagram.undo}
          redo={diagram.redo}
          canUndo={diagram.canUndo}
          canRedo={diagram.canRedo}
        />

        {showConfigPanel && (
          <SidebarPanel
            nodes={diagram.nodes}
            edges={diagram.edges}
            onNodesChange={diagram.setNodes}
            onEdgesChange={diagram.setEdges}
            selectedNodeId={selectedNodeId}
            setSelectedNodeId={setSelectedNodeId}
            onDeleteNode={diagram.deleteNode}
          />
        )}
      </div>

      {/* Immersive workspace overlay */}
      {activeImmersiveNodeId && (
        <NodeDetailWorkspace
          nodeId={activeImmersiveNodeId}
          nodes={diagram.nodes}
          edges={diagram.edges}
          onNodesChange={diagram.setNodes}
          onClose={() => setActiveImmersiveNodeId(null)}
        />
      )}

      {/* Validation modal */}
      {validationResult && (
        <ValidationModal
          isValid={validationResult.isValid}
          isolatedNodes={validationResult.isolatedNodes}
          totalNodes={diagram.nodes.length}
          onClose={() => setValidationResult(null)}
        />
      )}
    </div>
  );
}
