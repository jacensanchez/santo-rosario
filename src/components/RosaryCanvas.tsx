import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  CameraMode,
  MysterySetId,
  PrayerStep,
  RosaryMaterialId,
  ThemePalette,
} from '../types/rosary';
import { RosaryScene } from '../three/RosaryScene';

export interface RosaryCanvasHandle {
  recenterCamera: () => void;
  triggerCelebration: () => void;
  triggerResurrectionGlow: () => void;
}

interface RosaryCanvasProps {
  palette: ThemePalette;
  mysterySetId: MysterySetId;
  materialId: RosaryMaterialId;
  bloomEnabled: boolean;
  emblemEnabled: boolean;
  pendulumEnabled: boolean;
  emausEmblemMode: boolean;
  candleVisible: boolean;
  activeBeadId: string;
  completedBeadIds: string[];
  cameraMode: CameraMode;
  steps: PrayerStep[];
  burstNonce: number;
  onSelectBead: (beadId: string) => void;
  onReady?: () => void;
}

export const RosaryCanvas = React.forwardRef<RosaryCanvasHandle, RosaryCanvasProps>(
  (
    {
      palette,
      mysterySetId,
      materialId,
      bloomEnabled,
      emblemEnabled,
      pendulumEnabled,
      emausEmblemMode,
      candleVisible,
      activeBeadId,
      completedBeadIds,
      cameraMode,
      steps,
      burstNonce,
      onSelectBead,
      onReady,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const sceneRef = useRef<RosaryScene | null>(null);
    const onSelectRef = useRef(onSelectBead);
    onSelectRef.current = onSelectBead;
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    const [hoveredInfo, setHoveredInfo] = useState<{
      label: string;
      sub: string;
      x: number;
      y: number;
    } | null>(null);

    const stepsRef = useRef(steps);
    stepsRef.current = steps;

    useImperativeHandle(ref, () => ({
      recenterCamera: () => sceneRef.current?.recenterCamera(),
      triggerCelebration: () => sceneRef.current?.triggerCelebration(),
      triggerResurrectionGlow: () => sceneRef.current?.triggerResurrectionGlow(),
    }));

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const engine = new RosaryScene(
        el,
        palette,
        mysterySetId,
        materialId,
        bloomEnabled,
        emblemEnabled,
        pendulumEnabled,
        {
          onSelectBead: (beadId) => onSelectRef.current(beadId),
          onReady: () => onReadyRef.current?.(),
        onHoverBead: (beadId, pos) => {
          if (!beadId || !pos) {
            setHoveredInfo(null);
            return;
          }
          const matching = stepsRef.current.find((s) => s.beadId === beadId);
          if (matching) {
            setHoveredInfo({
              label: matching.title,
              sub: matching.subtitle,
              x: pos.x,
              y: pos.y,
            });
          } else {
            setHoveredInfo(null);
          }
        },
      });
      sceneRef.current = engine;

      return () => {
        engine.dispose();
        sceneRef.current = null;
      };
      // Mount Three.js engine once
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      sceneRef.current?.setTheme(palette, mysterySetId);
    }, [palette, mysterySetId]);

    useEffect(() => {
      sceneRef.current?.setMaterial(materialId);
    }, [materialId]);

    useEffect(() => {
      sceneRef.current?.setBloomEnabled(bloomEnabled);
    }, [bloomEnabled]);

    useEffect(() => {
      sceneRef.current?.setEmblemEnabled(emblemEnabled);
    }, [emblemEnabled]);

    useEffect(() => {
      sceneRef.current?.setPendulumEnabled(pendulumEnabled);
    }, [pendulumEnabled]);

    useEffect(() => {
      sceneRef.current?.setEmausMode(emausEmblemMode);
    }, [emausEmblemMode]);

    useEffect(() => {
      sceneRef.current?.setCandleVisible(candleVisible);
    }, [candleVisible]);

    useEffect(() => {
      sceneRef.current?.setProgress(activeBeadId, completedBeadIds, burstNonce > 0);
    }, [activeBeadId, completedBeadIds, burstNonce]);

    useEffect(() => {
      sceneRef.current?.setCameraMode(cameraMode);
    }, [cameraMode]);

    return (
      <div className="fixed inset-0 z-0 select-none">
        <div
          ref={containerRef}
          className="w-full h-full"
          aria-label="Santo Rosario interactivo en 3D"
        />

        {/* Subtle radial atmospheric vignette overlay */}
        <div
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(circle at 35% 45%, transparent 32%, rgba(5, 7, 18, 0.56) 100%)',
          }}
        />

        {/* Floating 3D Bead Hover Tooltip */}
        {hoveredInfo && (
          <div
            className="pointer-events-none fixed z-40 px-3 py-1.5 rounded-xl glass-pill text-xs shadow-xl border border-white/15 transition-opacity duration-150"
            style={{
              left: Math.min(hoveredInfo.x + 16, window.innerWidth - 240),
              top: Math.max(hoveredInfo.y - 46, 16),
            }}
          >
            <div className="font-semibold text-amber-100 leading-tight">{hoveredInfo.label}</div>
            <div className="text-[11px] text-slate-300/80 truncate max-w-[210px]">
              {hoveredInfo.sub} · Clic para ir
            </div>
          </div>
        )}
      </div>
    );
  }
);

RosaryCanvas.displayName = 'RosaryCanvas';
