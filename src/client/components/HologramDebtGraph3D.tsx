import React, { useState, useRef, useCallback } from 'react';
import { Group, SimplifiedDebt } from '../types';
import { Sparkles, RotateCw, Layers, ChevronDown, Compass, Eye, ArrowRight, CheckCircle2, Maximize2, Shield, Lock } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface HologramDebtGraph3DProps {
  groups?: Group[];
  group?: Group | null;
  activeCurrency?: string;
}

export const HologramDebtGraph3D: React.FC<HologramDebtGraph3DProps> = ({
  groups = [],
  group = null,
  activeCurrency = 'INR',
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(() => {
    return group?.id || (groups.length > 0 ? groups[0].id : null);
  });

  // Visualization mode: '2d' (clean planar diagram) or '3d' (spatial holographic orbit)
  const [viewProjection, setViewProjection] = useState<'2d' | '3d'>('2d');
  
  // 3D camera angles
  const [tiltX, setTiltX] = useState(52); // 52deg default provides clear vertical separation without extreme flattening
  const [tiltY, setTiltY] = useState(0);

  // Interaction highlights
  const [highlightedDebtKey, setHighlightedDebtKey] = useState<string | null>(null);
  const [hoveredUserId, setHoveredUserId] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const activeGroup = (groups.length > 0 ? groups.find((g) => g.id === selectedGroupId) : null) || group || groups[0] || null;
  const members = activeGroup?.members || [];
  const debts: SimplifiedDebt[] = activeGroup?.simplified_debts || [];

  // Drag controls for 3D orbit
  const handleMouseDown = (e: React.MouseEvent) => {
    if (viewProjection !== '3d') return;
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current || viewProjection !== '3d') return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    setTiltY((prev) => prev + deltaX * 0.5);
    setTiltX((prev) => Math.max(15, Math.min(80, prev - deltaY * 0.4)));
  }, [viewProjection]);

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // 2D Diagram coordinate calculations (SVG viewBox 0 0 600 350)
  const svgWidth = 600;
  const svgHeight = 350;
  const center2DX = 300;
  const center2DY = 175;
  const radius2D = 125;

  const memberNodes2D = members.map((m, idx) => {
    const angle = (idx / Math.max(1, members.length)) * 2 * Math.PI - Math.PI / 2;
    const x = Math.round(center2DX + Math.cos(angle) * radius2D);
    const y = Math.round(center2DY + Math.sin(angle) * radius2D);
    const bal = m.netBalance ?? 0;
    return {
      ...m,
      x,
      y,
      bal,
    };
  });

  // 3D Spatial coordinate calculations
  const radius3D = 145; // Increased radius for wide separation
  const memberNodes3D = members.map((m, idx) => {
    const angle = (idx / Math.max(1, members.length)) * 2 * Math.PI - Math.PI / 2;
    const x = Math.round(Math.cos(angle) * radius3D);
    const z = Math.round(Math.sin(angle) * radius3D);
    const bal = m.netBalance ?? 0;
    return {
      ...m,
      x,
      z,
      bal,
    };
  });

  return (
    <div className="bg-gradient-to-b from-[#0b1320] via-[#09101b] to-[#060a12] text-white rounded-3xl p-5 sm:p-6 border border-white/10 shadow-2xl overflow-hidden relative select-none transition-all">
      {/* Top Header & Hologram Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 z-10 relative pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1cc29f]/20 border border-[#1cc29f]/40 flex items-center justify-center text-[#1cc29f] shadow-inner">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black tracking-tight text-white flex items-center gap-1.5">
                <span>Debt Flow Topology</span>
                <span className="text-[10px] bg-[#1cc29f]/20 text-[#34d399] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                  {viewProjection === '2d' ? '2D Clarity' : '3D Spatial Orbit'}
                </span>
                {activeGroup?.privacy_mode === 'private_bilateral' && (
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                    <Shield className="w-3 h-3 text-amber-400" />
                    <span>Indian Privacy Active</span>
                  </span>
                )}
              </h3>
            </div>
            <p className="text-xs text-gray-400">
              {viewProjection === '2d'
                ? 'Crystal-clear directional settlement network • Non-distorted'
                : 'Interactive spatial orbit • Drag to rotate camera • Billboarded tags'}
              {activeGroup?.privacy_mode === 'private_bilateral' && ' • Third-party peer debts masked'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* View Projection Switcher (2D Clarity vs 3D Spatial Orbit) */}
          <div className="flex bg-white/10 p-1 rounded-xl text-xs font-bold border border-white/10">
            <button
              onClick={() => setViewProjection('2d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewProjection === '2d'
                  ? 'bg-[#1cc29f] text-white shadow-md font-black'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>2D Clarity</span>
            </button>
            <button
              onClick={() => setViewProjection('3d')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewProjection === '3d'
                  ? 'bg-[#1cc29f] text-white shadow-md font-black'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>3D Orbit</span>
            </button>
          </div>

          {/* Group Selector Dropdown */}
          {groups.length > 1 && (
            <div className="relative">
              <select
                value={selectedGroupId || ''}
                onChange={(e) => setSelectedGroupId(Number(e.target.value))}
                className="bg-white/10 text-white text-xs font-bold rounded-xl px-3 py-2 pr-7 border border-white/15 focus:outline-none focus:ring-2 focus:ring-[#1cc29f] cursor-pointer appearance-none"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id} className="bg-[#111827] text-white">
                    {g.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}

          {/* 3D Camera Controls */}
          {viewProjection === '3d' && (
            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => {
                  setTiltX(70);
                  setTiltY(0);
                }}
                className="px-2 py-1 text-[11px] font-bold text-gray-300 hover:text-white rounded-md hover:bg-white/10"
                title="Top-down perspective"
              >
                Top
              </button>
              <button
                onClick={() => {
                  setTiltX(45);
                  setTiltY(-35);
                }}
                className="px-2 py-1 text-[11px] font-bold text-gray-300 hover:text-white rounded-md hover:bg-white/10"
                title="Isometric perspective"
              >
                Iso
              </button>
              <button
                onClick={() => {
                  setTiltX(52);
                  setTiltY(0);
                }}
                className="p-1 rounded-md text-gray-300 hover:text-white hover:bg-white/10"
                title="Reset Camera"
                aria-label="Reset Camera"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Visualization Canvas */}
      <div className="relative min-h-[380px] sm:min-h-[420px] flex items-center justify-center overflow-hidden my-2">
        {/* Ambient Cosmic Background */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, rgba(28, 194, 159, 0.45) 0%, transparent 65%), linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 28px 28px, 28px 28px',
          }}
        />

        {/* ----------------- 2D PLANAR CLARITY DIAGRAM ----------------- */}
        {viewProjection === '2d' && (
          <div className="w-full h-full relative flex items-center justify-center p-2">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto max-h-[390px] select-none"
              style={{ overflow: 'visible' }}
            >
              <defs>
                <marker
                  id="clarity-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#1cc29f" />
                </marker>

                <linearGradient id="clarityArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff5722" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>

                <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Central Ambient Ring */}
              <circle
                cx={center2DX}
                cy={center2DY}
                r={radius2D}
                fill="rgba(28, 194, 159, 0.03)"
                stroke="rgba(28, 194, 159, 0.2)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Central Core Emblem */}
              <g transform={`translate(${center2DX - 20}, ${center2DY - 20})`}>
                <rect
                  width="40"
                  height="40"
                  rx="12"
                  fill="#0b1320"
                  stroke="#1cc29f"
                  strokeWidth="1.5"
                  className="animate-pulseGlow3d"
                />
                <Sparkles className="w-5 h-5 text-[#34d399] translate-x-2.5 translate-y-2.5" />
              </g>

              {/* 2D Transaction Arcs */}
              {debts.map((debt, idx) => {
                const fromNode = memberNodes2D.find((n) => n.id === debt.fromUserId);
                const toNode = memberNodes2D.find((n) => n.id === debt.toUserId);
                if (!fromNode || !toNode) return null;

                const debtKey = `${debt.fromUserId}-${debt.toUserId}`;
                const isDebtHighlighted = highlightedDebtKey === debtKey;
                const isUserConnected =
                  hoveredUserId !== null && (hoveredUserId === debt.fromUserId || hoveredUserId === debt.toUserId);
                const isDimmed =
                  (highlightedDebtKey !== null && !isDebtHighlighted) ||
                  (hoveredUserId !== null && !isUserConnected);

                // Start and End with radial offset so arrows don't collide with avatar circle (r=26)
                const dx = toNode.x - fromNode.x;
                const dy = toNode.y - fromNode.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Control point pulls toward center
                const midX = (fromNode.x + toNode.x) / 2;
                const midY = (fromNode.y + toNode.y) / 2;
                const cpx = midX + (center2DX - midX) * 0.4;
                const cpy = midY + (center2DY - midY) * 0.4;

                // Bezier midpoint for amount badge
                const badgeX = 0.25 * fromNode.x + 0.5 * cpx + 0.25 * toNode.x;
                const badgeY = 0.25 * fromNode.y + 0.5 * cpy + 0.25 * toNode.y;

                // Tangent offsets at endpoints
                const startOffset = 30;
                const endOffset = 32;
                const startX = fromNode.x + ((cpx - fromNode.x) / Math.max(1, Math.hypot(cpx - fromNode.x, cpy - fromNode.y))) * startOffset;
                const startY = fromNode.y + ((cpy - fromNode.y) / Math.max(1, Math.hypot(cpx - fromNode.x, cpy - fromNode.y))) * startOffset;
                const endX = toNode.x - ((toNode.x - cpx) / Math.max(1, Math.hypot(toNode.x - cpx, toNode.y - cpy))) * endOffset;
                const endY = toNode.y - ((toNode.y - cpy) / Math.max(1, Math.hypot(toNode.x - cpx, toNode.y - cpy))) * endOffset;

                return (
                  <g
                    key={idx}
                    className="cursor-pointer transition-opacity duration-300"
                    opacity={isDimmed ? 0.15 : 1}
                    onMouseEnter={() => setHighlightedDebtKey(debtKey)}
                    onMouseLeave={() => setHighlightedDebtKey(null)}
                  >
                    {/* Wider transparent hit zone */}
                    <path
                      d={`M ${startX} ${startY} Q ${cpx} ${cpy} ${endX} ${endY}`}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="20"
                    />

                    {/* Outer glow arc */}
                    <path
                      d={`M ${startX} ${startY} Q ${cpx} ${cpy} ${endX} ${endY}`}
                      fill="none"
                      stroke={isDebtHighlighted ? '#34d399' : '#1cc29f'}
                      strokeWidth={isDebtHighlighted ? '6' : '3'}
                      strokeOpacity={isDebtHighlighted ? 0.6 : 0.25}
                      filter="url(#glowFilter)"
                    />

                    {/* Animated dashed foreground flow arc */}
                    <path
                      d={`M ${startX} ${startY} Q ${cpx} ${cpy} ${endX} ${endY}`}
                      fill="none"
                      stroke="url(#clarityArcGrad)"
                      strokeWidth={isDebtHighlighted ? '3.5' : '2.5'}
                      strokeDasharray="8 5"
                      className="animate-svgDashFlow"
                      markerEnd="url(#clarity-arrow)"
                    />

                    {/* Amount Pill at Arc Midpoint */}
                    <g
                      transform={`translate(${badgeX}, ${badgeY})`}
                      className="transition-transform duration-200"
                      style={{
                        transform: isDebtHighlighted ? `translate(${badgeX}px, ${badgeY}px) scale(1.15)` : undefined,
                      }}
                    >
                      <rect
                        x="-30"
                        y="-12"
                        width="60"
                        height="24"
                        rx="12"
                        fill="#0b1320"
                        stroke={isDebtHighlighted ? '#34d399' : '#1cc29f'}
                        strokeWidth={isDebtHighlighted ? '2' : '1.2'}
                        filter="drop-shadow(0px 2px 6px rgba(0,0,0,0.6))"
                      />
                      <text
                        x="0"
                        y="4.5"
                        fill={isDebtHighlighted ? '#ffffff' : '#34d399'}
                        fontSize="11"
                        fontWeight="900"
                        textAnchor="middle"
                        className="tabular-nums"
                      >
                        {formatCurrency(debt.amount, activeCurrency)}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 2D Member Nodes */}
              {memberNodes2D.map((node) => {
                const isCreditor = node.bal > 0;
                const isDebtor = node.bal < 0;
                const isHovered = hoveredUserId === node.id;
                const isConnectedToHoveredDebt =
                  highlightedDebtKey !== null &&
                  (highlightedDebtKey.startsWith(`${node.id}-`) || highlightedDebtKey.endsWith(`-${node.id}`));
                const isDimmed =
                  (highlightedDebtKey !== null && !isConnectedToHoveredDebt) ||
                  (hoveredUserId !== null && hoveredUserId !== node.id);

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer transition-all duration-300"
                    opacity={isDimmed ? 0.35 : 1}
                    onMouseEnter={() => setHoveredUserId(node.id)}
                    onMouseLeave={() => setHoveredUserId(null)}
                  >
                    {/* Outer Status Halo */}
                    <circle
                      r={isHovered ? 32 : 28}
                      fill={isCreditor ? 'rgba(16, 185, 129, 0.15)' : isDebtor ? 'rgba(255, 87, 34, 0.15)' : 'rgba(255, 255, 255, 0.05)'}
                      stroke={isCreditor ? '#34d399' : isDebtor ? '#ff7a50' : '#6b7280'}
                      strokeWidth={isHovered ? 2.5 : 1.5}
                      strokeDasharray={isCreditor || isDebtor ? undefined : '3 3'}
                    />

                    {/* Avatar Core Circle */}
                    <circle
                      r="22"
                      fill={
                        isCreditor
                          ? 'url(#creditorGrad)'
                          : isDebtor
                          ? 'url(#debtorGrad)'
                          : '#1f2937'
                      }
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      strokeOpacity="0.4"
                    />

                    {/* Member Initial */}
                    <text
                      x="0"
                      y="5"
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="14"
                      fontWeight="900"
                    >
                      {(node.first_name || 'U')[0]}
                    </text>

                    {/* Name Label */}
                    <text
                      x="0"
                      y="39"
                      textAnchor="middle"
                      fill="#f3f4f6"
                      fontSize="12"
                      fontWeight="800"
                      filter="drop-shadow(0px 1px 2px rgba(0,0,0,0.8))"
                    >
                      {node.first_name}
                    </text>

                    {/* Balance Chip */}
                    <g transform="translate(0, 52)">
                      <rect
                        x="-36"
                        y="-9"
                        width="72"
                        height="18"
                        rx="9"
                        fill={isCreditor ? '#064e3b' : isDebtor ? '#7c2d12' : '#1f2937'}
                        stroke={isCreditor ? '#34d399' : isDebtor ? '#ff7a50' : '#4b5563'}
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fill={isCreditor ? '#a7f3d0' : isDebtor ? '#fed7aa' : '#9ca3af'}
                        fontSize="9.5"
                        fontWeight="800"
                        className="tabular-nums"
                      >
                        {node.bal === 0
                          ? '✓ Settled'
                          : node.bal > 0
                          ? `+${formatCurrency(node.bal, activeCurrency)}`
                          : `-${formatCurrency(Math.abs(node.bal), activeCurrency)}`}
                      </text>
                    </g>
                  </g>
                );
              })}

              <defs>
                <linearGradient id="creditorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
                <linearGradient id="debtorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ea580c" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}

        {/* ----------------- 3D SPATIAL ORBIT VIEW ----------------- */}
        {viewProjection === '3d' && (
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full h-80 sm:h-96 flex items-center justify-center cursor-grab active:cursor-grabbing relative perspective-1000 overflow-hidden"
          >
            {/* Orbit Platform & Beams Container with CSS 3D Transforms */}
            <div
              style={{
                transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
                transformStyle: 'preserve-3d',
                transition: isDragging.current ? 'none' : 'transform 0.3s ease-out',
              }}
              className="relative w-96 h-96 flex items-center justify-center preserve-3d"
            >
              {/* Ground Platform Grid Ring */}
              <div
                className="absolute w-80 h-80 rounded-full border border-[#1cc29f]/25 bg-[#1cc29f]/5 animate-pulseGlow3d pointer-events-none"
                style={{
                  transform: 'rotateX(90deg) translateZ(-35px)',
                }}
              />
              <div
                className="absolute w-56 h-56 rounded-full border border-dashed border-[#1cc29f]/30 pointer-events-none"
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

              {/* 3D Flow Arcs Layer (on ground plane) */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{
                  transform: 'rotateX(90deg) translateZ(-34px)',
                  overflow: 'visible',
                }}
                viewBox="0 0 384 384"
              >
                <defs>
                  <marker
                    id="debt-arrow-3d"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#1cc29f" />
                  </marker>
                  <linearGradient id="arcGrad3D" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ff5722" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>

                {debts.map((debt, idx) => {
                  const fromNode = memberNodes3D.find((n) => n.id === debt.fromUserId);
                  const toNode = memberNodes3D.find((n) => n.id === debt.toUserId);
                  if (!fromNode || !toNode) return null;

                  const x1 = 192 + fromNode.x;
                  const y1 = 192 + fromNode.z;
                  const x2 = 192 + toNode.x;
                  const y2 = 192 + toNode.z;

                  const cx = (x1 + x2) / 2 + (192 - (x1 + x2) / 2) * 0.35;
                  const cy = (y1 + y2) / 2 + (192 - (y1 + y2) / 2) * 0.35;

                  const debtKey = `${debt.fromUserId}-${debt.toUserId}`;
                  const isHighlighted = highlightedDebtKey === debtKey;
                  const isDimmed = highlightedDebtKey !== null && !isHighlighted;

                  return (
                    <g key={idx} opacity={isDimmed ? 0.2 : 1} className="transition-opacity duration-200">
                      <path
                        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                        fill="none"
                        stroke={isHighlighted ? '#34d399' : '#1cc29f'}
                        strokeWidth={isHighlighted ? '6' : '3.5'}
                        strokeOpacity={isHighlighted ? 0.8 : 0.25}
                      />
                      <path
                        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                        fill="none"
                        stroke="url(#arcGrad3D)"
                        strokeWidth={isHighlighted ? '3.5' : '2.5'}
                        strokeDasharray="6 3"
                        className="animate-beamFlow"
                        markerEnd="url(#debt-arrow-3d)"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* BILLBOARDED Floating Amount Badges in 3D */}
              {debts.map((debt, idx) => {
                const fromNode = memberNodes3D.find((n) => n.id === debt.fromUserId);
                const toNode = memberNodes3D.find((n) => n.id === debt.toUserId);
                if (!fromNode || !toNode) return null;

                const midX = (fromNode.x + toNode.x) / 2;
                const midZ = (fromNode.z + toNode.z) / 2;
                const debtKey = `${debt.fromUserId}-${debt.toUserId}`;
                const isHighlighted = highlightedDebtKey === debtKey;

                return (
                  <div
                    key={`badge-3d-${idx}`}
                    style={{
                      transform: `translate3d(${midX}px, -15px, ${midZ}px) rotateY(${-tiltY}deg) rotateX(${-tiltX}deg)`,
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute z-30 pointer-events-auto cursor-pointer"
                    onMouseEnter={() => setHighlightedDebtKey(debtKey)}
                    onMouseLeave={() => setHighlightedDebtKey(null)}
                  >
                    <div
                      className={`px-2 py-0.5 rounded-full text-[11px] font-black border tabular-nums shadow-lg backdrop-blur-md transition-all ${
                        isHighlighted
                          ? 'bg-emerald-500 text-white border-white scale-125 ring-4 ring-emerald-400/40'
                          : 'bg-[#060a12]/90 text-[#34d399] border-[#1cc29f]/60 hover:scale-110'
                      }`}
                    >
                      {formatCurrency(debt.amount, activeCurrency)}
                    </div>
                  </div>
                );
              })}

              {/* 3D Member Nodes with Dynamic BILLBOARDING */}
              {memberNodes3D.map((node) => {
                const isCreditor = node.bal > 0;
                const isDebtor = node.bal < 0;
                const isHovered = hoveredUserId === node.id;

                return (
                  <div
                    key={node.id}
                    style={{
                      transform: `translate3d(${node.x}px, ${isCreditor ? -22 : isDebtor ? 22 : 0}px, ${node.z}px)`,
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute z-20 flex flex-col items-center group cursor-pointer"
                    onMouseEnter={() => setHoveredUserId(node.id)}
                    onMouseLeave={() => setHoveredUserId(null)}
                  >
                    {/* Billboarding Wrapper: Counter-rotates so avatar & text always face the camera */}
                    <div
                      style={{
                        transform: `rotateY(${-tiltY}deg) rotateX(${-tiltX}deg)`,
                        transformStyle: 'preserve-3d',
                      }}
                      className="flex flex-col items-center transition-transform duration-200 group-hover:scale-115"
                    >
                      {/* Avatar Sphere */}
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm border shadow-xl backdrop-blur-md ${
                          isCreditor
                            ? 'bg-gradient-to-tr from-emerald-600 to-teal-400 text-white border-emerald-300 shadow-emerald-500/40 ring-4 ring-emerald-400/30'
                            : isDebtor
                            ? 'bg-gradient-to-tr from-[#ff5722] to-orange-400 text-white border-orange-300 shadow-orange-500/40 ring-4 ring-orange-400/30'
                            : 'bg-gray-800 text-gray-300 border-gray-600 ring-2 ring-white/10'
                        }`}
                      >
                        {(node.first_name || 'U')[0]}
                      </div>

                      {/* Name & Balance Chip */}
                      <div
                        className={`mt-1.5 px-2.5 py-0.5 rounded-full backdrop-blur-md border text-[11px] font-extrabold tracking-tight whitespace-nowrap shadow-md ${
                          isCreditor
                            ? 'bg-emerald-950/90 border-emerald-400/60 text-[#34d399]'
                            : isDebtor
                            ? 'bg-orange-950/90 border-orange-400/60 text-[#ff7a50]'
                            : 'bg-black/90 border-white/20 text-gray-300'
                        }`}
                      >
                        <span>{node.first_name}</span>{' '}
                        <span className="font-black tabular-nums">
                          {node.bal === 0
                            ? '✓'
                            : node.bal > 0
                            ? `+${formatCurrency(node.bal, activeCurrency)}`
                            : `-${formatCurrency(Math.abs(node.bal), activeCurrency)}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ----------------- INTERACTIVE REPAYMENT STEP CARDS TRAY ----------------- */}
      <div className="z-10 relative pt-4 border-t border-white/10 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-gray-300">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#1cc29f] animate-ping" />
            <span>Optimal Repayment Schedule ({debts.length} Transfers)</span>
          </div>
          <span className="text-[11px] text-gray-400 font-normal">
            Hover card to illuminate path
          </span>
        </div>

        {debts.length === 0 ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-emerald-400 font-black text-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>All balances fully settled!</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Zero outstanding debts in this group. Everyone is square!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {debts.map((debt, idx) => {
              const debtKey = `${debt.fromUserId}-${debt.toUserId}`;
              const isHighlighted = highlightedDebtKey === debtKey;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHighlightedDebtKey(debtKey)}
                  onMouseLeave={() => setHighlightedDebtKey(null)}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${
                    isHighlighted
                      ? 'bg-[#1cc29f]/25 border-[#1cc29f] shadow-lg shadow-[#1cc29f]/20 scale-[1.02]'
                      : 'bg-white/5 hover:bg-white/10 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex items-center -space-x-2 shrink-0">
                      <div
                        className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff5722] to-orange-400 text-white font-black text-xs flex items-center justify-center ring-2 ring-[#0b1320] shadow-xs"
                        title={debt.fromUserName}
                      >
                        {(debt.fromUserName || 'U')[0]}
                      </div>
                      <div
                        className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 text-white font-black text-xs flex items-center justify-center ring-2 ring-[#0b1320] shadow-xs"
                        title={debt.toUserName}
                      >
                        {(debt.toUserName || 'U')[0]}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-white text-xs flex items-center gap-1.5 truncate">
                        <span>{debt.fromUserName.split(' ')[0]}</span>
                        <ArrowRight className="w-3 h-3 text-[#1cc29f] shrink-0" />
                        <span>{debt.toUserName.split(' ')[0]}</span>
                      </div>
                      <div className="text-[10px] text-gray-400">Direct optimal transfer</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-[#34d399] tabular-nums">
                      {formatCurrency(debt.amount, activeCurrency)}
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                      OPTIMAL
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-gray-400 pt-2 gap-2">
          <span className="text-gray-400">
            Powered by Greedy Priority Queue Min-Cash Flow algorithm
          </span>
          <div className="flex items-center gap-3 font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-emerald-400">Creditor (+)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5722]" />
              <span className="text-orange-400">Debtor (-)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gray-500" />
              <span className="text-gray-400">Settled (✓)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};