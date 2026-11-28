import React, { useRef, useState, useCallback } from 'react';

interface Spatial3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
  scale?: number;
}

export const Spatial3DCard: React.FC<Spatial3DCardProps> = ({
  children,
  className = '',
  maxTilt = 8,
  glare = true,
  scale = 1.02,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transformStyle, setTransformStyle] = useState<string>('');
  const [glarePosition, setGlarePosition] = useState<{ x: string; y: string; opacity: number }>({
    x: '50%',
    y: '50%',
    opacity: 0,
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles (-maxTilt to +maxTilt)
      const rotateX = ((y - centerY) / centerY) * -maxTilt;
      const rotateY = ((x - centerX) / centerX) * maxTilt;

      const mouseXPct = `${((x / rect.width) * 100).toFixed(1)}%`;
      const mouseYPct = `${((y / rect.height) * 100).toFixed(1)}%`;

      setTransformStyle(
        `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`
      );

      if (glare) {
        setGlarePosition({
          x: mouseXPct,
          y: mouseYPct,
          opacity: 0.18,
        });
      }
    },
    [maxTilt, glare, scale]
  );

  const handleMouseLeave = useCallback(() => {
    // Spring return to neutral
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformStyle || undefined,
        transformStyle: 'preserve-3d',
      }}
      className={`relative tilt-card transition-transform duration-200 ease-out ${className}`}
    >
      {/* Specular Holographic Glare Layer */}
      {glare && (
        <div
          className="absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300 z-10"
          style={{
            opacity: glarePosition.opacity,
            background: `radial-gradient(circle at ${glarePosition.x} ${glarePosition.y}, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.05) 50%, transparent 80%)`,
          }}
        />
      )}
      {/* Card Content with subtle 3D pop */}
      <div style={{ transform: 'translateZ(12px)', transformStyle: 'preserve-3d' }}>
        {children}
      </div>
    </div>
  );
};
