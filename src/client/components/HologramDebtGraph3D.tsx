import React, { useState, useRef, useCallback } from 'react';
import { Group, SimplifiedDebt } from '../types';
import { Sparkles, RotateCw, Layers, ChevronDown } from 'lucide-react';

interface HologramDebtGraph3DProps {
  groups?: Group[];
  group?: Group | null;
}

export const HologramDebtGraph3D: React.FC<HologramDebtGraph3DProps> = ({ groups = [], group = null }) => {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(() => {
    return group?.id || (groups.length > 0 ? groups[0].id : null);
  });
  const [isRotating, setIsRotating] = useState(false);
  const [tiltX, setTiltX] = useState(25);
  const [tiltY, setTiltY] = useState(0);
  const [viewMode, setViewMode] = useState<'simplified' | 'pairwise'>('simplified');
  const [hoveredDebt, setHoveredDebt] = useState<SimplifiedDebt | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const activeGroup = (groups.length > 0 ? groups.find((g) => g.id === selectedGroupId) : null) || group || groups[0] || null;
  const members = activeGroup?.members || [];
  const debts: SimplifiedDebt[] = activeGroup?.simplified_debts || [];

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
    setTiltX((prev) => Math.max(-10, Math.min(65, prev - deltaY * 0.4)));
  }, []);

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Node position calculation in 3D circle
  const radius = 105; // px radius
  const memberNodes = members.map((m, idx) => {
    const angle = (idx / Math.max(1, members.length)) * 2 * Math.PI - Math.PI / 2;
    const x = Math.round(Math.cos(angle) * radius);
    const z = Math.round(Math.sin(angle) * radius);
    const bal = m.netBalance ?? 0;
    return {
      ...m,
      x,
      z,
      bal,
    };
  });

  return (
    <div className="bg-gradient-to-b from-[#0b1320] to-[#060a12] text-white rounded-3xl p-5 border border-white/10 shadow-2xl overflow-hidden relative select-none">
      {/* Top Header & Hologram Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 z-10 relative pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#1cc29f]/20 border border-[#1cc29f]/40 flex items-center justify-center text-[#1cc29f] shadow-inner">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black tracking-tight text-white flex items-center gap-1.5">
                <span>3D Holographic Debt Graph</span>
                <span className="text-[10px] bg-[#1cc29f]/20 text-[#34d399] px-1.5 py-0.5 rounded font-mono font-bold">
                  SPATIAL
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-gray-400">
              Drag to orbit • Real-time min-cash flow spatial topology
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Group Selector Dropdown */}
          {groups.length > 1 && (
            <div className="relative">
              <select
                value={selectedGroupId || ''}
                onChange={(e) => setSelectedGroupId(Number(e.target.value))}
                className="bg-white/10 text-white text-xs font-bold rounded-lg px-2.5 py-1 pr-6 border border-white/15 focus:outline-none focus:ring-1 focus:ring-[#1cc29f] cursor-pointer appearance-none"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id} className="bg-[#111827] text-white">
                    {g.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}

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

          {/* Reset Orbit Button */}
          <button
            onClick={() => {
              setIsRotating(false);
              setTiltX(25);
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
            className="absolute w-64 h-64 rounded-full border border-[#1cc29f]/25 bg-[#1cc29f]/5 animate-pulseGlow3d pointer-events-none"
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

          {/* SVG DEBT TRANSACTION ARCS LAYER (Curved glowing flow paths) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{
              transform: 'rotateX(90deg) translateZ(-34px)',
              overflow: 'visible',
            }}
            viewBox="0 0 288 288"
          >
            <defs>
              <marker
                id="debt-arrow"
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#1cc29f" />
              </marker>
              <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff5722" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>

            {debts.map((debt, idx) => {
              const fromNode = memberNodes.find((n) => n.id === debt.fromUserId);
              const toNode = memberNodes.find((n) => n.id === debt.toUserId);
              if (!fromNode || !toNode) return null;

              const x1 = 144 + fromNode.x;
              const y1 = 144 + fromNode.z;
              const x2 = 144 + toNode.x;
              const y2 = 144 + toNode.z;

              // Quadratic bezier curve pulled slightly toward the center
              const cx = (x1 + x2) / 2 + (144 - (x1 + x2) / 2) * 0.4;
              const cy = (y1 + y2) / 2 + (144 - (y1 + y2) / 2) * 0.4;

              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2;

              return (
                <g key={idx}>
                  {/* Glowing background arc */}
                  <path
                    d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                    fill="none"
                    stroke="#1cc29f"
                    strokeWidth="4"
                    strokeOpacity="0.25"
                  />
                  {/* Foreground animated dashed arc */}
                  <path
                    d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                    fill="none"
                    stroke="url(#arcGrad)"
                    strokeWidth="2.5"
                    strokeDasharray="6 3"
                    className="animate-beamFlow"
                    markerEnd="url(#debt-arrow)"
                  />
                  {/* Amount Badge at Arc Midpoint */}
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x="-20"
                      y="-10"
                      width="40"
                      height="20"
                      rx="6"
                      fill="#060a12"
                      stroke="#1cc29f"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="4"
                      fill="#34d399"
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      ${debt.amount.toFixed(0)}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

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
                  transform: `translateX(${node.x}px) translateZ(${node.z}px) translateY(${isCreditor ? -16 : isDebtor ? 16 : 0}px)`,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute z-20 flex flex-col items-center group cursor-pointer transition-transform duration-300"
              >
                {/* Node Avatar Sphere with High-Contrast Status Lighting */}
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm border shadow-xl backdrop-blur-md transition-transform group-hover:scale-125 ${
                    isCreditor
                      ? 'bg-gradient-to-tr from-emerald-600 to-teal-400 text-white border-emerald-300 shadow-emerald-500/40 ring-4 ring-emerald-400/30'
                      : isDebtor
                      ? 'bg-gradient-to-tr from-[#ff5722] to-orange-400 text-white border-orange-300 shadow-orange-500/40 ring-4 ring-orange-400/30'
                      : 'bg-gray-800 text-gray-300 border-gray-600 ring-2 ring-white/10'
                  }`}
                >
                  {node.first_name[0]}
                </div>

                {/* Floating 3D Badge Tag */}
                <div
                  className={`mt-1.5 px-2.5 py-0.5 rounded-full backdrop-blur-md border text-[10px] font-extrabold tracking-tight whitespace-nowrap shadow-md ${
                    isCreditor
                      ? 'bg-emerald-950/80 border-emerald-400/50 text-[#34d399]'
                      : isDebtor
                      ? 'bg-orange-950/80 border-orange-400/50 text-[#ff7a50]'
                      : 'bg-black/80 border-white/20 text-gray-400'
                  }`}
                  style={{ transform: 'translateZ(15px)' }}
                >
                  <span>{node.first_name}</span>{' '}
                  <span className="font-black tabular-nums">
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
          <span className="text-gray-300 font-semibold">
            {debts.length === 0
              ? 'Zero outstanding debt cycles in group'
              : `${debts.length} active optimal transaction arcs rendered`}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs" />
            <span className="text-emerald-400">Creditor (+)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5722] shadow-xs" />
            <span className="text-orange-400">Debtor (-)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-500" />
            <span className="text-gray-400">Settled (✓)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
