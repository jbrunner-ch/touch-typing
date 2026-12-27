import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export type MascotMood = 'idle' | 'happy' | 'focused' | 'oops';

/**
 * Warm retro Claude-inspired pixel terminal/keycap mascot ("Byte")
 */
export const PixelMascot: React.FC<{ size?: number; mood?: MascotMood; className?: string }> = ({
  size = 56,
  mood = 'idle',
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Antenna / key stem */}
      <rect x="7" y="1" width="2" height="1" fill="#E0B15A" />
      <rect x="7" y="2" width="2" height="1" fill="#9B4C32" />

      {/* Outer silhouette - warm terracotta body */}
      <rect x="3" y="3" width="10" height="1" fill="#F09B7E" />
      <rect x="2" y="4" width="12" height="7" fill="#D97757" />
      <rect x="2" y="11" width="12" height="2" fill="#9B4C32" />
      {/* Side pixel ears/tabs */}
      <rect x="1" y="6" width="1" height="3" fill="#B55D40" />
      <rect x="14" y="6" width="1" height="3" fill="#B55D40" />

      {/* Inner terminal screen face */}
      <rect x="4" y="5" width="8" height="5" fill="#1C1B18" />
      <rect x="4" y="5" width="8" height="1" fill="#262521" />

      {/* Eyes & mouth based on mood */}
      {mood === 'idle' && (
        <>
          <rect x="5" y="6" width="2" height="2" fill="#E8E4DC" />
          <rect x="9" y="6" width="2" height="2" fill="#E8E4DC" />
          <rect x="6" y="7" width="1" height="1" fill="#1C1B18" />
          <rect x="10" y="7" width="1" height="1" fill="#1C1B18" />
          <rect x="7" y="9" width="2" height="1" fill="#D97757" />
        </>
      )}

      {mood === 'happy' && (
        <>
          {/* Happy squinting pixel arcs */}
          <rect x="5" y="6" width="2" height="1" fill="#E0B15A" />
          <rect x="9" y="6" width="2" height="1" fill="#E0B15A" />
          <rect x="6" y="8" width="4" height="1" fill="#6B9E5E" />
          <rect x="7" y="9" width="2" height="1" fill="#6B9E5E" />
        </>
      )}

      {mood === 'focused' && (
        <>
          <rect x="5" y="7" width="2" height="1" fill="#6E9EC9" />
          <rect x="9" y="7" width="2" height="1" fill="#6E9EC9" />
          <rect x="7" y="9" width="2" height="1" fill="#9C978C" />
        </>
      )}

      {mood === 'oops' && (
        <>
          <rect x="5" y="6" width="1" height="1" fill="#D9534F" />
          <rect x="6" y="7" width="1" height="1" fill="#D9534F" />
          <rect x="10" y="6" width="1" height="1" fill="#D9534F" />
          <rect x="9" y="7" width="1" height="1" fill="#D9534F" />
          <rect x="7" y="9" width="2" height="1" fill="#D9534F" />
        </>
      )}

      {/* Little pixel feet */}
      <rect x="4" y="13" width="2" height="2" fill="#3E3D37" />
      <rect x="10" y="13" width="2" height="2" fill="#3E3D37" />
    </svg>
  );
};

export const PixelFlameIcon: React.FC<IconProps & { active?: boolean }> = ({
  size = 20,
  active = true,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="1" fill={active ? '#D97757' : '#545249'} />
    <rect x="4" y="2" width="3" height="2" fill={active ? '#D97757' : '#545249'} />
    <rect x="3" y="4" width="6" height="2" fill={active ? '#D97757' : '#545249'} />
    <rect x="2" y="6" width="8" height="3" fill={active ? '#D97757' : '#545249'} />
    <rect x="3" y="9" width="6" height="2" fill={active ? '#B55D40' : '#3E3D37'} />
    <rect x="5" y="5" width="2" height="2" fill={active ? '#E0B15A' : '#6B675E'} />
    <rect x="4" y="7" width="4" height="2" fill={active ? '#E0B15A' : '#6B675E'} />
    <rect x="5" y="8" width="2" height="2" fill={active ? '#F5E6B8' : '#7C786E'} />
  </svg>
);

export const PixelStarIcon: React.FC<IconProps & { filled?: boolean }> = ({
  size = 18,
  filled = true,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="2" fill={filled ? '#E0B15A' : '#3E3D37'} />
    <rect x="4" y="3" width="4" height="1" fill={filled ? '#E0B15A' : '#3E3D37'} />
    <rect x="1" y="4" width="10" height="2" fill={filled ? '#E0B15A' : '#3E3D37'} />
    <rect x="2" y="6" width="8" height="1" fill={filled ? '#D4A043' : '#32312C'} />
    <rect x="3" y="7" width="6" height="2" fill={filled ? '#D4A043' : '#32312C'} />
    <rect x="2" y="9" width="3" height="2" fill={filled ? '#B8842E' : '#2C2B27'} />
    <rect x="7" y="9" width="3" height="2" fill={filled ? '#B8842E' : '#2C2B27'} />
    {filled && <rect x="5" y="4" width="2" height="2" fill="#F5E6B8" />}
  </svg>
);

export const PixelBoltIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="6" y="1" width="3" height="1" fill="#E0B15A" />
    <rect x="5" y="2" width="3" height="1" fill="#E0B15A" />
    <rect x="4" y="3" width="3" height="2" fill="#E0B15A" />
    <rect x="3" y="5" width="7" height="2" fill="#F5E6B8" />
    <rect x="5" y="7" width="3" height="2" fill="#E0B15A" />
    <rect x="4" y="9" width="3" height="1" fill="#D4A043" />
    <rect x="3" y="10" width="2" height="1" fill="#B8842E" />
  </svg>
);

export const PixelLockIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="1" width="4" height="1" fill="#7D796F" />
    <rect x="3" y="2" width="1" height="3" fill="#7D796F" />
    <rect x="8" y="2" width="1" height="3" fill="#7D796F" />
    <rect x="2" y="5" width="8" height="6" fill="#545249" />
    <rect x="3" y="6" width="6" height="4" fill="#3E3D37" />
    <rect x="5" y="7" width="2" height="2" fill="#9C978C" />
  </svg>
);

export const PixelCheckIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="9" y="2" width="2" height="2" fill="currentColor" />
    <rect x="8" y="4" width="2" height="1" fill="currentColor" />
    <rect x="7" y="5" width="2" height="1" fill="currentColor" />
    <rect x="6" y="6" width="2" height="1" fill="currentColor" />
    <rect x="5" y="7" width="2" height="2" fill="currentColor" />
    <rect x="4" y="8" width="2" height="2" fill="currentColor" />
    <rect x="3" y="7" width="2" height="2" fill="currentColor" />
    <rect x="1" y="5" width="2" height="2" fill="currentColor" />
    <rect x="2" y="6" width="2" height="2" fill="currentColor" />
  </svg>
);

export const PixelCrownIcon: React.FC<IconProps> = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 14 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="3" width="2" height="6" fill="#E0B15A" />
    <rect x="6" y="1" width="2" height="8" fill="#E0B15A" />
    <rect x="11" y="3" width="2" height="6" fill="#E0B15A" />
    <rect x="3" y="5" width="3" height="4" fill="#D4A043" />
    <rect x="8" y="5" width="3" height="4" fill="#D4A043" />
    <rect x="1" y="9" width="12" height="2" fill="#B8842E" />
    <rect x="6" y="6" width="2" height="2" fill="#D97757" />
  </svg>
);

export const PixelKeyboardIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="2" width="14" height="8" fill="#3E3D37" />
    <rect x="2" y="3" width="12" height="6" fill="#262521" />
    <rect x="3" y="4" width="1" height="1" fill="#E8E4DC" />
    <rect x="5" y="4" width="1" height="1" fill="#E8E4DC" />
    <rect x="7" y="4" width="1" height="1" fill="#E8E4DC" />
    <rect x="9" y="4" width="1" height="1" fill="#E8E4DC" />
    <rect x="11" y="4" width="2" height="1" fill="#D97757" />
    <rect x="3" y="6" width="1" height="1" fill="#9C978C" />
    <rect x="5" y="6" width="1" height="1" fill="#D97757" />
    <rect x="7" y="6" width="1" height="1" fill="#9C978C" />
    <rect x="9" y="6" width="1" height="1" fill="#D97757" />
    <rect x="11" y="6" width="2" height="1" fill="#9C978C" />
    <rect x="5" y="8" width="6" height="1" fill="#6E9EC9" />
  </svg>
);

export const PixelPlayIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="2" width="2" height="8" fill="currentColor" />
    <rect x="5" y="3" width="2" height="6" fill="currentColor" />
    <rect x="7" y="4" width="2" height="4" fill="currentColor" />
    <rect x="9" y="5" width="1" height="2" fill="currentColor" />
  </svg>
);

export const PixelTargetIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    fill="none"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="1" width="6" height="1" fill="#D97757" />
    <rect x="3" y="10" width="6" height="1" fill="#D97757" />
    <rect x="1" y="3" width="1" height="6" fill="#D97757" />
    <rect x="10" y="3" width="1" height="6" fill="#D97757" />
    <rect x="2" y="2" width="1" height="1" fill="#D97757" />
    <rect x="9" y="2" width="1" height="1" fill="#D97757" />
    <rect x="2" y="9" width="1" height="1" fill="#D97757" />
    <rect x="9" y="9" width="1" height="1" fill="#D97757" />
    <rect x="4" y="3" width="4" height="1" fill="#E8E4DC" />
    <rect x="4" y="8" width="4" height="1" fill="#E8E4DC" />
    <rect x="3" y="4" width="1" height="4" fill="#E8E4DC" />
    <rect x="8" y="4" width="1" height="4" fill="#E8E4DC" />
    <rect x="5" y="5" width="2" height="2" fill="#D97757" />
  </svg>
);

/**
 * Interactive 10-finger pixel hands diagram.
 * Used both in Onboarding Step 3 (lighting up N fingers) and VirtualKeyboard (highlighting a specific finger).
 */
export const PixelHandsDiagram: React.FC<{
  activeFingers?: string[];
  fingerCount?: number;
  compact?: boolean;
}> = ({ activeFingers, fingerCount, compact = false }) => {
  // Order in which people typically add fingers from 2 -> 10:
  // 2: L_INDEX, R_INDEX
  // 3: + THUMB_R
  // 4: + L_MIDDLE, R_MIDDLE (wait: 3 -> L_INDEX, R_INDEX, THUMB_R; 4 -> L_INDEX, R_INDEX, L_MIDDLE, R_MIDDLE; etc.)
  const getCountActiveSet = (count: number): Set<string> => {
    const order = [
      'L_INDEX',
      'R_INDEX',
      'R_THUMB',
      'L_MIDDLE',
      'R_MIDDLE',
      'L_RING',
      'R_RING',
      'L_THUMB',
      'L_PINKY',
      'R_PINKY',
    ];
    return new Set(order.slice(0, Math.max(0, Math.min(10, count))));
  };

  const activeSet = activeFingers
    ? new Set(
        activeFingers.flatMap((f) => (f === 'THUMB' ? ['L_THUMB', 'R_THUMB'] : [f]))
      )
    : fingerCount !== undefined
      ? getCountActiveSet(fingerCount)
      : new Set<string>();

  const colorFor = (fingerKey: string, highlightColor: string) =>
    activeSet.has(fingerKey) ? highlightColor : '#3A3832';
  const capColorFor = (fingerKey: string, highlightColor: string) =>
    activeSet.has(fingerKey) ? highlightColor : '#4D4B43';

  const width = compact ? 196 : 280;
  const height = compact ? 64 : 92;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 56 20"
      fill="none"
      shapeRendering="crispEdges"
      aria-label="Ten-finger hand guide"
    >
      {/* LEFT HAND */}
      {/* Left Pinky */}
      <rect x="3" y="6" width="3" height="6" fill={colorFor('L_PINKY', '#D97757')} />
      <rect x="3" y="5" width="3" height="1" fill={capColorFor('L_PINKY', '#F09B7E')} />
      {/* Left Ring */}
      <rect x="7" y="3" width="3" height="9" fill={colorFor('L_RING', '#E0B15A')} />
      <rect x="7" y="2" width="3" height="1" fill={capColorFor('L_RING', '#F2CB7E')} />
      {/* Left Middle */}
      <rect x="11" y="2" width="3" height="10" fill={colorFor('L_MIDDLE', '#6B9E5E')} />
      <rect x="11" y="1" width="3" height="1" fill={capColorFor('L_MIDDLE', '#8FC082')} />
      {/* Left Index */}
      <rect x="15" y="4" width="3" height="8" fill={colorFor('L_INDEX', '#6E9EC9')} />
      <rect x="15" y="3" width="3" height="1" fill={capColorFor('L_INDEX', '#93BEE3')} />
      {/* Left Thumb */}
      <rect x="19" y="11" width="5" height="3" fill={colorFor('L_THUMB', '#C28A7A')} />
      <rect x="23" y="11" width="1" height="3" fill={capColorFor('L_THUMB', '#DFAC9D')} />
      {/* Left Palm */}
      <rect x="4" y="12" width="15" height="6" fill="#2E2D28" />
      <rect x="5" y="13" width="13" height="4" fill="#262521" />

      {/* CENTER DIVIDER DOT */}
      <rect x="27" y="9" width="2" height="2" fill="#3E3D37" />

      {/* RIGHT HAND */}
      {/* Right Thumb */}
      <rect x="32" y="11" width="5" height="3" fill={colorFor('R_THUMB', '#C28A7A')} />
      <rect x="32" y="11" width="1" height="3" fill={capColorFor('R_THUMB', '#DFAC9D')} />
      {/* Right Index */}
      <rect x="38" y="4" width="3" height="8" fill={colorFor('R_INDEX', '#6E9EC9')} />
      <rect x="38" y="3" width="3" height="1" fill={capColorFor('R_INDEX', '#93BEE3')} />
      {/* Right Middle */}
      <rect x="42" y="2" width="3" height="10" fill={colorFor('R_MIDDLE', '#6B9E5E')} />
      <rect x="42" y="1" width="3" height="1" fill={capColorFor('R_MIDDLE', '#8FC082')} />
      {/* Right Ring */}
      <rect x="46" y="3" width="3" height="9" fill={colorFor('R_RING', '#E0B15A')} />
      <rect x="46" y="2" width="3" height="1" fill={capColorFor('R_RING', '#F2CB7E')} />
      {/* Right Pinky */}
      <rect x="50" y="6" width="3" height="6" fill={colorFor('R_PINKY', '#D97757')} />
      <rect x="50" y="5" width="3" height="1" fill={capColorFor('R_PINKY', '#F09B7E')} />
      {/* Right Palm */}
      <rect x="37" y="12" width="15" height="6" fill="#2E2D28" />
      <rect x="38" y="13" width="13" height="4" fill="#262521" />
    </svg>
  );
};
