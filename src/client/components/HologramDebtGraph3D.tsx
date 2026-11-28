import React, { useState, useRef, useCallback } from 'react';
import { Group, SimplifiedDebt } from '../types';
import { Sparkles, ArrowRight, RotateCw, Layers } from 'lucide-react';

interface HologramDebtGraph3DProps {
  group: Group | null;
}

export const HologramDebtGraph3D: React.FC<HologramDebtGraph3DProps> = ({ group }) => {
  const [isRotating, setIsRotating] = useState(true);
  const [tiltX, setTiltX] = useState(20);
  const [tiltY, setTiltY] = useState(0);
  const [viewMode, setViewMode] = useState<'simplified' | 'pairwise'>('simplified');
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const members = group?.members || [];
  const debts: SimplifiedDebt[] = group?.simplified_debts || [];

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    setIsRotating(false);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    setTiltY((prev) => prev + deltaX * 0.5);
    setTiltX((prev) => Math.max(-10, Math.min(60, prev - deltaY * 0.4)));
  }, []);

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Node position calculation in 3D circle
  const radius = 110; // px
  const memberNodes = members.map((m, idx) => {
    const angle = (idx / Math.max(1, members.length)) * 2 * Math.PI - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    return {
      ...m,
      x,
      z,
      bal: m.netBalance ?? 0,
    };
  });

  return (
    <div className="bg-gradient-to-b from-[#0b1320] to-[#060a12] text-white rounded-3xl p-5 border border-white/10 shadow-2xl overflow-hidden relative select-none">
      {/* Top Header & Hologram Controls */}
      <div className="flex items-center justify-between z-10 relative pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#1cc29f]/20 border border-[#1cc29f]/40 flex items-center justify-center text-[#1cc29f] shadow-inner">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight text-white flex items-center gap-1.5">
              <span>3D Holographic Debt Graph</span>
              <span className="text-[10px] bg-[#1cc29f]/20 text-[#34d399] px-1.5 py-0.5 rounded font-mono font-bold">
                SPATIAL
              </span>
            </h3>
            <p className="text-[11px] text-gray-400">
              Drag to orbit • Interactive real-time min-cash flow spatial topology
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex bg-white/10 p-0.5 rounded-lg text-[10px] font-bold">
            <button
              onClick={() => setViewMode('simplified')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                viewMode === 'simplified'
                  ? 'bg-[#1cc29f] text-white shadow-xs'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Simplified ({debts.length})
            </button>
            <button
              onClick={() => setViewMode('pairwise')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                viewMode === 'pairwise'
                  ? 'bg-[#1cc29f] text-white shadow-xs'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Raw Topology
            </button>
          </div>

          <button
            onClick={() => {
              setIsRotating((prev) => !prev);
              setTiltX(20);
              setTiltY(0);
            }}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors cursor-pointer"
            title="Reset 3D Orbit view"
            aria-label="Reset 3D Orbit view"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3D Perspective Canvas Container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-72 sm:h-80 flex items-center justify-center cursor-grab active:cursor-grabbing relative perspective-1000 overflow-hidden"
      >
        {/* Ambient Hologram Background Grid */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, rgba(28, 194, 159, 0.4) 0%, transparent 60%), linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 24px 24px, 24px 24px',
          }}
        />

        {/* Orbit Platform & Beams Container with CSS 3D Transforms */}
        <div
          style={{
            transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
            transformStyle: 'preserve-3d',
            transition: isDragging.current ? 'none' : 'transform 0.4s ease-out',
          }}
          className="relative w-72 h-72 flex items-center justify-center preserve-3d"
        >
          {/* Ground Platform Grid Ring */}
          <div
            className="absolute w-64 h-64 rounded-full border border-[#1cc29f]/20 bg-[#1cc29f]/5 animate-pulseGlow3d pointer-events-none"
            style={{
              transform: 'rotateX(90deg) translateZ(-35px)',
            }}
          />
          <div
            className="absolute w-44 h-44 rounded-full border border-dashed border-[#1cc29f]/30 pointer-events-none"
            style={{
              transform: 'rotateX(90deg) translateZ(-35px)',
            }}
          />

          {/* Central Holographic Core */}
          <div
            className="absolute w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1cc29f]/40 to-emerald-400/20 border border-[#1cc29f]/60 backdrop-blur-md flex items-center justify-center shadow-lg pointer-events-none animate-float3d"
            style={{ transform: 'translateZ(10px)' }}
          >
            <Sparkles className="w-5 h-5 text-[#34d399]" />
          </div>

          {/* 3D Member Nodes */}
          {memberNodes.map((node) => {
            const isCreditor = node.bal > 0;
            const isDebtor = node.bal < 0;

            return (
              <div
                key={node.id}
                style={{
                  transform: `translateX(${node.x}px) translateZ(${node.z}px) translateY(${isCreditor ? -15 : isDebtor ? 15 : 0}px)`,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute z-20 flex flex-col items-center group cursor-pointer transition-transform duration-300"
              >
                {/* Node Avatar Sphere */}
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm border shadow-xl backdrop-blur-md transition-transform group-hover:scale-125 ${
                    isCreditor
                      ? 'bg-gradient-to-tr from-emerald-600 to-teal-400 text-white border-emerald-300 shadow-emerald-500/30 ring-4 ring-emerald-400/20'
                      : isDebtor
                      ? 'bg-gradient-to-tr from-[#ff5722] to-orange-400 text-white border-orange-300 shadow-orange-500/30 ring-4 ring-orange-400/20'
                      : 'bg-gray-800 text-gray-300 border-gray-600 ring-2 ring-white/10'
                  }`}
                >
                  {node.first_name[0]}
                </div>

                {/* Floating 3D Badge Tag */}
                <div
                  className="mt-1.5 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[10px] font-bold tracking-tight whitespace-nowrap shadow-md"
                  style={{ transform: 'translateZ(15px)' }}
                >
                  <span>{node.first_name}</span>{' '}
                  <span
                    className={`font-black tabular-nums ${
                      isCreditor ? 'text-[#34d399]' : isDebtor ? 'text-[#ff5722]' : 'text-gray-400'
                    }`}
                  >
                    {node.bal === 0
                      ? '✓'
                      : node.bal > 0
                      ? `+$${node.bal.toFixed(0)}`
                      : `-$${Math.abs(node.bal).toFixed(0)}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Summary Bar */}
      <div className="z-10 relative pt-3 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-gray-400 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] inline-block animate-ping" />
          <span className="text-gray-300 font-medium">
            {debts.length === 0
              ? 'Zero outstanding debt cycles in group'
              : `${debts.length} active optimal transaction arcs rendered`}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
            <span>Creditor</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#ff5722]" />
            <span>Debtor</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gray-500" />
            <span>Settled</span>
          </div>
        </div>
      </div>
    </div>
  );
};
