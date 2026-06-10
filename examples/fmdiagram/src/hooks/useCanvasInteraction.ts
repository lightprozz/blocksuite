import { useState, useCallback, useRef, type RefObject } from 'react';
import type { DiagramNode } from '@/types';

interface CanvasInteractionOptions {
  initialPanX?: number;
  initialPanY?: number;
  initialZoom?: number;
  snapToGrid?: boolean;
}

export function useCanvasInteraction(
  containerRef: RefObject<HTMLDivElement | null>,
  options: CanvasInteractionOptions = {}
) {
  const { initialPanX = 50, initialPanY = 30, initialZoom = 0.9 } = options;

  const [panX, setPanX] = useState(initialPanX);
  const [panY, setPanY] = useState(initialPanY);
  const [zoom, setZoom] = useState(initialZoom);
  const [isPanning, setIsPanning] = useState(false);
  const [interactionMode, setInteractionMode] = useState<'select' | 'pan'>('select');
  const panStartRef = useRef({ x: 0, y: 0 });

  const toCanvasCoords = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left - panX) / zoom,
      y: (clientY - rect.top - panY) / zoom,
    };
  }, [panX, panY, zoom, containerRef]);

  const getViewCenter = useCallback(() => {
    const w = containerRef.current?.clientWidth ?? 800;
    const h = containerRef.current?.clientHeight ?? 600;
    return {
      x: (-panX + w / 2) / zoom,
      y: (-panY + h / 2) / zoom,
    };
  }, [panX, panY, zoom, containerRef]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = 1.05;
    const next = e.deltaY < 0 ? zoom * factor : zoom / factor;
    setZoom(Math.max(0.15, Math.min(2.5, next)));
  }, [zoom]);

  const startPan = useCallback((clientX: number, clientY: number) => {
    setIsPanning(true);
    panStartRef.current = { x: clientX - panX, y: clientY - panY };
  }, [panX, panY]);

  const movePan = useCallback((clientX: number, clientY: number) => {
    if (!isPanning) return;
    setPanX(clientX - panStartRef.current.x);
    setPanY(clientY - panStartRef.current.y);
  }, [isPanning]);

  const endPan = useCallback(() => {
    setIsPanning(false);
  }, []);

  const zoomIn = useCallback(() => setZoom(z => Math.min(2.5, z * 1.2)), []);
  const zoomOut = useCallback(() => setZoom(z => Math.max(0.15, z / 1.2)), []);
  const resetView = useCallback(() => {
    setPanX(initialPanX);
    setPanY(initialPanY);
    setZoom(initialZoom);
  }, [initialPanX, initialPanY, initialZoom]);

  return {
    panX,
    panY,
    zoom,
    isPanning,
    interactionMode,
    setInteractionMode,
    toCanvasCoords,
    getViewCenter,
    handleWheel,
    startPan,
    movePan,
    endPan,
    zoomIn,
    zoomOut,
    resetView,
  };
}
