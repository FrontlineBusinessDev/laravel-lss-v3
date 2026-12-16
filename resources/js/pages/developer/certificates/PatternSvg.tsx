import { stageSize } from './citations/templateStage';
import { patternPrimitives } from './templatePattern';

export function PatternSvg({ kind, color, orientation }: { kind: string; color?: string; orientation: 'portrait' | 'landscape' }) {
  const { width, height } = stageSize(orientation);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-full w-full" aria-hidden="true" fill={color} stroke={color}>
      {patternPrimitives(kind, width, height).map((p, i) =>
        p.t === 'c' ? (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={kind === 'dots' ? color : 'none'} strokeWidth={kind === 'dots' ? 0 : 1.5} />
        ) : (
          <line key={i} x1={p.p[0]} y1={p.p[1]} x2={p.p[2]} y2={p.p[3]} strokeWidth={1.5} />
        ),
      )}
    </svg>
  );
}
