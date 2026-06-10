import { CheckCircle, AlertTriangle } from 'lucide-react';
import type { DiagramNode } from '@/types';

interface ValidationModalProps {
  isValid: boolean;
  isolatedNodes: DiagramNode[];
  totalNodes: number;
  onClose: () => void;
}

export default function ValidationModal({ isValid, isolatedNodes, totalNodes, onClose }: ValidationModalProps) {
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          {isValid ? (
            <div className="p-2 bg-emerald-950 border border-emerald-900 text-emerald-400 rounded-full shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
          ) : (
            <div className="p-2 bg-amber-950 border border-amber-950 text-amber-500 rounded-full shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
          )}
          <div>
            <h3 className="font-bold text-base text-white">Kết quả phân tích sơ đồ</h3>
            <p className="text-xs text-slate-400 mt-1">Kiểm tra liên thông đồ thị</p>
          </div>
        </div>

        <div className="py-2">
          {isValid ? (
            <p className="text-sm text-slate-300 leading-relaxed">
              Toàn bộ <b>{totalNodes} nút</b> đều liên thông. Không có nút biệt lập.
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-300">
                Phát hiện <b>{isolatedNodes.length} nút</b> chưa được kết nối:
              </p>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 max-h-32 overflow-y-auto space-y-1">
                {isolatedNodes.map(n => (
                  <div key={n.id} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    {n.label}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-indigo-300 italic pt-1">
                Kéo từ handle ở mép dưới của nút khác để tạo liên kết.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-semibold text-white cursor-pointer transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
