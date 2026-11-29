import type { ReactNode } from 'react';
import { makeIso, pts } from './isoMath';

interface IsoPrismProps {
  ox: number;
  oy: number;
  scale?: number;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  z0?: number;
  z1: number;
  sandstone?: boolean;
  topFill?: string;
  strokeOpacity?: number;
  parapet?: number;
  children?: ReactNode;
}

/**
 * Clean 3D isometric architectural volume with optional roof parapet recess.
 */
export function IsoPrism({
  ox,
  oy,
  scale = 1,
  u0,
  v0,
  u1,
  v1,
  z0 = 0,
  z1,
  sandstone = false,
  topFill,
  strokeOpacity = 0.85,
  parapet = 0,
  children,
}: IsoPrismProps) {
  const p = makeIso(ox, oy, scale);
  const topCol = topFill ?? (sandstone ? 'var(--ill-stone-top)' : 'var(--ill-iso-top)');
  const leftCol = sandstone ? 'var(--ill-stone-left)' : 'var(--ill-iso-left)';
  const rightCol = sandstone ? 'var(--ill-stone-right)' : 'var(--ill-iso-right)';
  const strokeCol = sandstone ? 'var(--ill-stone-arch)' : 'var(--ill-border)';

  const topFace = pts([p(u0, v0, z1), p(u1, v0, z1), p(u1, v1, z1), p(u0, v1, z1)]);
  const leftFace = pts([p(u0, v1, z1), p(u1, v1, z1), p(u1, v1, z0), p(u0, v1, z0)]);
  const rightFace = pts([p(u1, v1, z1), p(u1, v0, z1), p(u1, v0, z0), p(u1, v1, z0)]);
  const shadowFace = pts([
    p(u0 + 2, v0 + 2, z0),
    p(u1 + 6, v0 + 2, z0),
    p(u1 + 6, v1 + 5, z0),
    p(u0 + 2, v1 + 5, z0),
  ]);

  return (
    <g>
      <polygon points={shadowFace} fill="var(--ill-iso-shadow)" opacity="0.45" />
      <polygon points={leftFace} fill={leftCol} stroke={strokeCol} strokeOpacity={strokeOpacity} strokeWidth="0.9" strokeLinejoin="round" />
      <polygon points={rightFace} fill={rightCol} stroke={strokeCol} strokeOpacity={strokeOpacity} strokeWidth="0.9" strokeLinejoin="round" />
      <polygon points={topFace} fill={topCol} stroke={strokeCol} strokeOpacity={strokeOpacity} strokeWidth="0.9" strokeLinejoin="round" />
      {/* Sunward highlight edge */}
      <polyline
        points={pts([p(u0, v1, z1), p(u0, v0, z1), p(u1, v0, z1)])}
        fill="none"
        stroke="var(--ill-sheen)"
        strokeWidth="1"
      />
      {parapet > 0 && u1 - u0 > parapet * 3 && v1 - v0 > parapet * 3 && (
        <polygon
          points={pts([
            p(u0 + parapet, v0 + parapet, z1),
            p(u1 - parapet, v0 + parapet, z1),
            p(u1 - parapet, v1 - parapet, z1),
            p(u0 + parapet, v1 - parapet, z1),
          ])}
          fill="var(--ill-bg-alt)"
          fillOpacity="0.55"
          stroke={strokeCol}
          strokeOpacity="0.4"
          strokeWidth="0.7"
        />
      )}
      {children}
    </g>
  );
}

/**
 * Flush 2:1 isometric window ribbon array along either the Left (v=const) or Right (u=const) facade.
 */
export function IsoWindowGrid({
  ox,
  oy,
  scale = 1,
  face,
  fixedCoord,
  spanStart,
  spanEnd,
  zBottom,
  zTop,
  cols,
  rows,
  litMask = 0b101101,
}: {
  ox: number;
  oy: number;
  scale?: number;
  face: 'left' | 'right';
  fixedCoord: number;
  spanStart: number;
  spanEnd: number;
  zBottom: number;
  zTop: number;
  cols: number;
  rows: number;
  litMask?: number;
}) {
  const p = makeIso(ox, oy, scale);
  const colStep = (spanEnd - spanStart) / cols;
  const rowStep = (zTop - zBottom) / rows;
  const padU = colStep * 0.22;
  const padZ = rowStep * 0.22;

  const panes: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a0 = spanStart + c * colStep + padU;
      const a1 = spanStart + (c + 1) * colStep - padU;
      const zb = zBottom + r * rowStep + padZ;
      const zt = zBottom + (r + 1) * rowStep - padZ;
      const isLit = ((litMask >> ((r * cols + c) % 6)) & 1) === 1;
      const quad =
        face === 'left'
          ? pts([p(a0, fixedCoord, zt), p(a1, fixedCoord, zt), p(a1, fixedCoord, zb), p(a0, fixedCoord, zb)])
          : pts([p(fixedCoord, a1, zt), p(fixedCoord, a0, zt), p(fixedCoord, a0, zb), p(fixedCoord, a1, zb)]);
      panes.push(
        <polygon
          key={`${r}-${c}`}
          points={quad}
          fill={isLit ? 'var(--ill-pink)' : 'var(--ill-car-glass)'}
          fillOpacity={isLit ? 0.52 : 0.72}
          stroke="var(--ill-border)"
          strokeOpacity="0.45"
          strokeWidth="0.45"
        />
      );
    }
  }
  return <g>{panes}</g>;
}

/**
 * Slope-aligned isometric arch cutout along the South-West wall (v = fixedV) spanning u0..u1.
 */
function IsoWallArch({
  p,
  uCenter,
  halfWidth,
  fixedV,
  zBase = 0,
  zSpring,
  zCrown,
}: {
  p: (u: number, v: number, z?: number) => [number, number];
  uCenter: number;
  halfWidth: number;
  fixedV: number;
  zBase?: number;
  zSpring: number;
  zCrown: number;
}) {
  const [xL0, yL0] = p(uCenter - halfWidth, fixedV, zBase);
  const [xLs, yLs] = p(uCenter - halfWidth, fixedV, zSpring);
  const [xTop, yTop] = p(uCenter, fixedV, zCrown);
  const [xRs, yRs] = p(uCenter + halfWidth, fixedV, zSpring);
  const [xR0, yR0] = p(uCenter + halfWidth, fixedV, zBase);
  return (
    <path
      d={`M ${xL0.toFixed(1)} ${yL0.toFixed(1)} L ${xLs.toFixed(1)} ${yLs.toFixed(1)} Q ${xTop.toFixed(1)} ${yTop.toFixed(1)} ${xRs.toFixed(1)} ${yRs.toFixed(1)} L ${xR0.toFixed(1)} ${yR0.toFixed(1)} Z`}
      fill="var(--ill-bg)"
      stroke="var(--ill-stone-arch)"
      strokeWidth="0.7"
    />
  );
}

/**
 * Sculpted isometric Rajput Chhatri Dome resting on a true octagonal base ellipse.
 */
function IsoDome({
  cx,
  cy,
  radius,
  accent = 'var(--ill-rose)',
  opacity = 0.9,
}: {
  cx: number;
  cy: number;
  radius: number;
  accent?: string;
  opacity?: number;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={radius} ry={radius * 0.48} fill="var(--ill-stone-left)" stroke="var(--ill-stone-arch)" strokeWidth="0.75" />
      <path
        d={`M ${cx - radius} ${cy} C ${cx - radius} ${cy - radius * 1.45}, ${cx + radius} ${cy - radius * 1.45}, ${cx + radius} ${cy} Z`}
        fill={accent}
        fillOpacity={opacity}
        stroke="var(--ill-stone-arch)"
        strokeWidth="0.85"
      />
      <line x1={cx} y1={cy - radius * 1.12} x2={cx} y2={cy - radius * 1.65} stroke="var(--ill-ink)" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx={cx} cy={cy - radius * 1.7} r={radius * 0.16} fill="#FF7996" />
    </g>
  );
}

/**
 * Layered architectural botanical canopy tree in isometric perspective with ground shadow.
 */
export function IsoTree({ cx, cy, size = 1 }: { cx: number; cy: number; size?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${size})`}>
      <ellipse cx="4" cy="3.5" rx="8" ry="4" fill="var(--ill-iso-shadow)" opacity="0.48" />
      <rect x="-1.3" y="-6" width="2.6" height="7" rx="1" fill="var(--ill-border)" />
      <ellipse cx="-2.4" cy="-8" rx="6" ry="4.6" fill="var(--ill-tree)" />
      <ellipse cx="2.8" cy="-8.8" rx="5.5" ry="4.4" fill="var(--ill-tree)" />
      <ellipse cx="0" cy="-11.5" rx="6" ry="4.6" fill="var(--ill-tree-top)" />
    </g>
  );
}

/**
 * Detailed 3D Isometric Hawa Mahal & Rajput Sandstone Palace Pavilion
 */
export function IsoHawaMahal({ ox, oy, scale = 1 }: { ox: number; oy: number; scale?: number }) {
  const p = makeIso(ox, oy, scale);
  const wingL = p(-21, -5, 39.2);
  const crown = p(0, -7, 49.2);
  const wingR = p(21, -5, 39.2);

  return (
    <g>
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-46} v0={-34} u1={46} v1={34} z1={6} sandstone parapet={3} />
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-38} v0={-22} u1={38} v1={16} z0={6} z1={24} sandstone>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={16} spanStart={-34} spanEnd={34} zBottom={8.5} zTop={22} cols={6} rows={2} litMask={0b110110} />
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="right" fixedCoord={38} spanStart={-18} spanEnd={14} zBottom={8.5} zTop={22} cols={3} rows={2} litMask={0b101011} />
      </IsoPrism>
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-28} v0={-16} u1={28} v1={6} z0={24} z1={39} sandstone>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={6} spanStart={-24} spanEnd={24} zBottom={26} zTop={37} cols={5} rows={2} litMask={0b111011} />
      </IsoPrism>
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-14} v0={-14} u1={14} v1={0} z0={39} z1={49} sandstone />
      {/* Three Chhatri Domes planted squarely on the center of their respective roof terraces */}
      <IsoDome cx={wingL[0]} cy={wingL[1]} radius={5 * scale} opacity={0.78} />
      <IsoDome cx={wingR[0]} cy={wingR[1]} radius={5 * scale} opacity={0.78} />
      <IsoDome cx={crown[0]} cy={crown[1]} radius={7.5 * scale} opacity={0.94} />
    </g>
  );
}

/**
 * Detailed 3D Isometric JECRC University Sitapura Campus Complex
 */
export function IsoJecrcCampus({ ox, oy, scale = 1 }: { ox: number; oy: number; scale?: number }) {
  const p = makeIso(ox, oy, scale);
  const lawn = pts([p(-56, -42, 0), p(56, -42, 0), p(56, 50, 0), p(-56, 50, 0)]);
  const drive = pts([p(-9, -4, 0.2), p(9, -4, 0.2), p(9, 52, 0.2), p(-9, 52, 0.2)]);
  // Center of the Administrative Rotunda (u:-18..18, v:-38..-2, z:32) is strictly p(0, -20, 32)
  const [rotX, rotY] = p(0, -20, 32.5);
  // Center of Courtyard Fountain Circle along paved entrance boulevard
  const [fntX, fntY] = p(0, 19, 0.4);

  return (
    <g>
      <polygon points={lawn} fill="var(--ill-lawn)" stroke="var(--ill-lawn-border)" strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points={drive} fill="var(--ill-road)" stroke="var(--ill-border)" strokeWidth="0.7" />
      <ellipse cx={fntX} cy={fntY} rx={14 * scale} ry={7 * scale} fill="var(--ill-card)" stroke="var(--ill-border)" strokeWidth="1" />
      <ellipse cx={fntX} cy={fntY} rx={7.5 * scale} ry={3.8 * scale} fill="#F43F70" fillOpacity="0.28" />

      {/* Left Academic Wing (Engg / CSE) */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-48} v0={-34} u1={-16} v1={14} z1={23} parapet={2.5}>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={14} spanStart={-44} spanEnd={-20} zBottom={4} zTop={20} cols={3} rows={3} litMask={0b101101} />
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="right" fixedCoord={-16} spanStart={-30} spanEnd={10} zBottom={4} zTop={20} cols={4} rows={3} litMask={0b110101} />
      </IsoPrism>

      {/* Right Academic Wing (Science / Library) */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={16} v0={-34} u1={48} v1={14} z1={22} parapet={2.5}>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={14} spanStart={20} spanEnd={44} zBottom={4} zTop={19} cols={3} rows={3} litMask={0b111010} />
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="right" fixedCoord={48} spanStart={-30} spanEnd={10} zBottom={4} zTop={19} cols={4} rows={3} litMask={0b101110} />
      </IsoPrism>

      {/* Central JECRC Sandstone Administrative Rotunda + Clock Dome */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-18} v0={-38} u1={18} v1={-2} z1={32} sandstone parapet={2}>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={-2} spanStart={-14} spanEnd={14} zBottom={6} zTop={28} cols={3} rows={3} litMask={0b111111} />
      </IsoPrism>
      <IsoDome cx={rotX} cy={rotY} radius={11.5 * scale} />

      {/* Triple-Arch Main Entry Gate Pavilion straddling Entrance Drive */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-22} v0={38} u1={22} v1={46} z1={14} sandstone>
        <IsoWallArch p={p} uCenter={0} halfWidth={6} fixedV={46.1} zSpring={6} zCrown={13} />
        <IsoWallArch p={p} uCenter={-13} halfWidth={3.5} fixedV={46.1} zSpring={4.5} zCrown={10.5} />
        <IsoWallArch p={p} uCenter={13} halfWidth={3.5} fixedV={46.1} zSpring={4.5} zCrown={10.5} />
      </IsoPrism>

      {/* Campus Trees cleanly set along perimeter courtyard corners */}
      <IsoTree cx={p(-44, 30)[0]} cy={p(-44, 30)[1]} size={0.85 * scale} />
      <IsoTree cx={p(42, 30)[0]} cy={p(42, 30)[1]} size={0.85 * scale} />
      <IsoTree cx={p(-34, 42)[0]} cy={p(-34, 42)[1]} size={0.75 * scale} />
      <IsoTree cx={p(34, 42)[0]} cy={p(34, 42)[1]} size={0.75 * scale} />
    </g>
  );
}

/**
 * Detailed 3D Isometric Jaipur International Airport T2 + Rotating Radar
 */
export function IsoJaipurAirport({ ox, oy, scale = 1 }: { ox: number; oy: number; scale?: number }) {
  const p = makeIso(ox, oy, scale);
  const apron = pts([p(-54, -34, 0), p(54, -34, 0), p(54, 38, 0), p(-54, 38, 0)]);
  const runway = pts([p(-50, 14, 0.2), p(50, 14, 0.2), p(50, 32, 0.2), p(-50, 32, 0.2)]);
  // ATC Tower spans u=28..42, v=-30..-16, so center is strictly p(35, -23)
  const [atcX, atcY] = p(35, -23, 36.5);
  // True isometric jetliner aligned strictly along runway heading (+u at v=23)
  const nose = p(6, 23, 2);
  const tail = p(-24, 23, 2);
  const wingL = p(-14, 7, 2);
  const wingR = p(-14, 39, 2);
  const fuselageW = p(-12, 20.5, 2);
  const fuselageE = p(-12, 25.5, 2);
  const tailFin = p(-26, 23, 10);

  return (
    <g>
      <polygon points={apron} fill="var(--ill-bg-alt)" stroke="var(--ill-border)" strokeWidth="1" />
      <polygon points={runway} fill="var(--ill-road)" />
      <line
        x1={p(-42, 23, 0.3)[0]}
        y1={p(-42, 23, 0.3)[1]}
        x2={p(42, 23, 0.3)[0]}
        y2={p(42, 23, 0.3)[1]}
        stroke="var(--ill-ink)"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeDasharray="6 6"
      />

      {/* Curving Glass Concourse Hall + Floating Tensile Canopy Above z=17 */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-42} v0={-26} u1={16} v1={2} z1={17}>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={2} spanStart={-38} spanEnd={12} zBottom={3} zTop={14} cols={6} rows={2} litMask={0b111111} />
        <polygon
          points={pts([p(-46, -28, 21), p(20, -28, 21), p(20, 6, 18.5), p(-46, 6, 18.5)])}
          fill="var(--ill-iso-top)"
          stroke="var(--ill-pink)"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      </IsoPrism>

      {/* ATC Control Tower */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={28} v0={-30} u1={42} v1={-16} z1={35} />
      <ellipse cx={atcX} cy={atcY} rx={10 * scale} ry={5 * scale} fill="var(--ill-car-glass)" stroke="#F43F70" strokeWidth="1.2" />
      <g transform={`translate(${atcX}, ${atcY - 5 * scale})`}>
        <circle r={3.2 * scale} fill="#F43F70" />
        <path d="M 0 0 L 14 -6 A 15 15 0 0 1 14 6 Z" fill="#F43F70" fillOpacity="0.28">
          <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="4.2s" repeatCount="indefinite" />
        </path>
      </g>

      {/* True 2:1 Isometric Jetliner on Runway */}
      <g>
        <polygon points={pts([p(-20, 23, 0.3), p(4, 23, 0.3), p(-10, 35, 0.3)])} fill="var(--ill-iso-shadow)" opacity="0.45" />
        <polygon points={pts([wingL, p(-4, 23, 2), wingR, p(-18, 23, 2)])} fill="var(--ill-car-side)" stroke="var(--ill-border)" strokeWidth="0.6" />
        <polygon points={pts([tail, fuselageW, nose, fuselageE])} fill="var(--ill-car-top)" stroke="var(--ill-border)" strokeWidth="0.6" />
        <polygon points={pts([tail, p(-18, 23, 2), tailFin])} fill="#F43F70" />
      </g>
    </g>
  );
}

/**
 * Detailed 3D Isometric Jaipur Junction Terminus + Clock Tower + Platform Shed
 */
export function IsoJaipurJunction({ ox, oy, scale = 1 }: { ox: number; oy: number; scale?: number }) {
  const p = makeIso(ox, oy, scale);
  // Clock Tower spans u=-10..10, v=-22..-2, z=20..36 -> Dome center strictly p(0, -12, 36.2); Dial center strictly p(0, -1.8, 28)
  const [domeX, domeY] = p(0, -12, 36.2);
  const [clkX, clkY] = p(0, -1.8, 28);

  return (
    <g>
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-48} v0={-30} u1={48} v1={32} z1={4} />
      {[18, 25].map((vLine) => (
        <line
          key={vLine}
          x1={p(-44, vLine, 4.3)[0]}
          y1={p(-44, vLine, 4.3)[1]}
          x2={p(44, vLine, 4.3)[0]}
          y2={p(44, vLine, 4.3)[1]}
          stroke="var(--ill-border)"
          strokeWidth="1.4"
        />
      ))}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-38} v0={-22} u1={38} v1={8} z0={4} z1={20} sandstone>
        <IsoWindowGrid ox={ox} oy={oy} scale={scale} face="left" fixedCoord={8} spanStart={-34} spanEnd={34} zBottom={7} zTop={17} cols={6} rows={2} litMask={0b101110} />
      </IsoPrism>
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-10} v0={-22} u1={10} v1={-2} z0={20} z1={36} sandstone />
      <IsoDome cx={domeX} cy={domeY} radius={6.5 * scale} />
      {/* Flush Clock Dial centered squarely on front wall */}
      <g transform={`translate(${clkX.toFixed(1)}, ${clkY.toFixed(1)}) skewY(26.565)`}>
        <ellipse cx="0" cy="0" rx={3.6 * scale} ry={4.6 * scale} fill="var(--ill-card)" stroke="#F43F70" strokeWidth="1.2" />
        <line x1="0" y1="0" x2="0" y2={-2.5 * scale} stroke="var(--ill-ink)" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="0" y1="0" x2={2 * scale} y2={0.6 * scale} stroke="#F43F70" strokeWidth="0.9" strokeLinecap="round" />
      </g>
      {/* Passenger Express Train on Track 1 */}
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-32} v0={14} u1={28} v1={22} z0={4.5} z1={11.5} topFill="#F43F70" />
    </g>
  );
}

/**
 * Detailed 3D Isometric Patrika Gate Pavilion + Jawahar Circle Plaza
 */
export function IsoPatrikaGate({ ox, oy, scale = 1 }: { ox: number; oy: number; scale?: number }) {
  const p = makeIso(ox, oy, scale);
  const [domeX, domeY] = p(0, 0, 20.5);

  return (
    <g>
      <ellipse cx={ox} cy={oy} rx={48 * scale} ry={24 * scale} fill="var(--ill-lawn)" stroke="var(--ill-lawn-border)" strokeWidth="1.2" />
      <ellipse cx={ox} cy={oy} rx={36 * scale} ry={18 * scale} fill="none" stroke="var(--ill-road)" strokeWidth="6.5" />
      <IsoPrism ox={ox} oy={oy} scale={scale} u0={-24} v0={-7} u1={24} v1={7} z1={20} sandstone>
        <IsoWallArch p={p} uCenter={0} halfWidth={4.5} fixedV={7.1} zSpring={6} zCrown={13} />
        <IsoWallArch p={p} uCenter={-13} halfWidth={3} fixedV={7.1} zSpring={4.5} zCrown={10.5} />
        <IsoWallArch p={p} uCenter={13} halfWidth={3} fixedV={7.1} zSpring={4.5} zCrown={10.5} />
      </IsoPrism>
      <IsoDome cx={domeX} cy={domeY} radius={6.8 * scale} />
    </g>
  );
}
