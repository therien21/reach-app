/**
 * REACHRing — SVG segmented arc ring showing 5 pillar completion.
 *
 * Each of the 5 arcs occupies 72° (360/5) with a small gap between.
 * Completed pillars show full color; incomplete show a light gray.
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { G, Path, Circle, Text as SvgText } from 'react-native-svg';
import { REACH_PILLARS, REACH_COLORS } from '@/constants/reach';
import type { PillarKey } from '@/types';

interface Props {
  /** Set of completed pillar keys */
  completed: Set<PillarKey>;
  size?: number;
}

const GAP_DEG    = 6;   // degrees of gap between each arc
const ARC_DEG    = 360 / 5 - GAP_DEG;
const STROKE_W   = 14;
const INNER_LABEL_OFFSET = 0;

// Convert polar coordinates to Cartesian
const polarToCartesian = (
  cx: number, cy: number, r: number, angleDeg: number
): { x: number; y: number } => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
};

// Build an SVG arc path
const describeArc = (
  cx: number, cy: number, r: number,
  startAngle: number, endAngle: number
): string => {
  const start    = polarToCartesian(cx, cy, r, endAngle);
  const end      = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
};

export const REACHRing: React.FC<Props> = ({ completed, size = 180 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r  = (size - STROKE_W * 2) / 2;

  const completedCount = completed.size;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* Background circle */}
        <Circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={REACH_COLORS.border}
          strokeWidth={STROKE_W}
        />

        {/* 5 pillar arcs */}
        {REACH_PILLARS.map((pillar, i) => {
          const startAngle = i * (ARC_DEG + GAP_DEG) + GAP_DEG / 2;
          const endAngle   = startAngle + ARC_DEG;
          const isComplete = completed.has(pillar.key);

          return (
            <G key={pillar.key}>
              {/* Track (always visible) */}
              <Path
                d={describeArc(cx, cy, r, startAngle, endAngle)}
                stroke={REACH_COLORS.border}
                strokeWidth={STROKE_W}
                strokeLinecap="round"
                fill="none"
              />
              {/* Colored fill when complete */}
              {isComplete && (
                <Path
                  d={describeArc(cx, cy, r, startAngle, endAngle)}
                  stroke={pillar.color}
                  strokeWidth={STROKE_W}
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </G>
          );
        })}

        {/* Center label */}
        <SvgText
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fontSize={size * 0.22}
          fontWeight="800"
          fill={REACH_COLORS.textPrimary}
        >
          {completedCount}/5
        </SvgText>
        <SvgText
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fontSize={size * 0.08}
          fill={REACH_COLORS.textSecondary}
          fontWeight="600"
          letterSpacing={1}
        >
          REACH
        </SvgText>
      </Svg>
    </View>
  );
};
