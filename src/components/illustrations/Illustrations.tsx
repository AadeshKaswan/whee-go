import { cn } from '@/lib/utils';
import {
  IsoHawaMahal,
  IsoJaipurAirport,
  IsoJaipurJunction,
  IsoJecrcCampus,
  IsoPatrikaGate,
  IsoTree,
} from './isoArchitecture';
import { makeIso } from './isoMath';

/* ============================================================================
 * 1. HERO MOBILITY ARTWORK — Mathematically Aligned Sitapura -> Jaipur Iso World
 * ========================================================================== */
export function HeroMobilityArtwork({ className }: { className?: string }) {
  // Unified world coordinate frame (680x500)
  const p = makeIso(340, 245, 1);

  // Exact entrance/plaza anchor points derived directly from the world grid
  const jecrcGate = p(-10, 213); // JECRC Campus front gate plaza -> [117, 346.5]
  const sitapuraCorner = p(115, 213); // Sitapura x Tonk Rd corner -> [242, 409]
  const patrikaOuterS = p(115, 134); // Ring road entry south of Patrika Circle -> [321, 369.5]
  const patrikaOuterE = p(164, 90); // Sweeping bypass east side of Jawahar Circle
  const tonkJln = p(115, 42); // Tonk Rd x JLN Airport Road junction -> [413, 323.5]
  const cityCorner = p(115, -96); // Old City Badi Chaupar turn -> [551, 254.5]
  const hawaPlaza = p(55, -96); // Hawa Mahal palace square arrival -> [491, 224.5]
  const airportGate = p(-128, 42); // Jaipur Airport T2 terminal forecourt -> [170, 202]

  const tonkRouteD = [
    `M ${jecrcGate[0].toFixed(1)} ${jecrcGate[1].toFixed(1)}`,
    `L ${(sitapuraCorner[0] - 18).toFixed(1)} ${(sitapuraCorner[1] - 9).toFixed(1)}`,
    `Q ${sitapuraCorner[0].toFixed(1)} ${sitapuraCorner[1].toFixed(1)} ${(sitapuraCorner[0] + 18).toFixed(1)} ${(sitapuraCorner[1] - 9).toFixed(1)}`,
    `L ${patrikaOuterS[0].toFixed(1)} ${patrikaOuterS[1].toFixed(1)}`,
    `Q ${patrikaOuterE[0].toFixed(1)} ${patrikaOuterE[1].toFixed(1)} ${tonkJln[0].toFixed(1)} ${tonkJln[1].toFixed(1)}`,
    `L ${(cityCorner[0] - 14).toFixed(1)} ${(cityCorner[1] + 7).toFixed(1)}`,
    `Q ${cityCorner[0].toFixed(1)} ${cityCorner[1].toFixed(1)} ${(cityCorner[0] - 14).toFixed(1)} ${(cityCorner[1] - 7).toFixed(1)}`,
    `L ${hawaPlaza[0].toFixed(1)} ${hawaPlaza[1].toFixed(1)}`,
  ].join(' ');

  const airportSpurD = `M ${airportGate[0].toFixed(1)} ${airportGate[1].toFixed(1)} L ${tonkJln[0].toFixed(1)} ${tonkJln[1].toFixed(1)}`;
  const roadContinueNE = p(115, -185);
  const roadContinueSW = p(-120, 213);

  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 680 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Architectural 3D isometric map of JECRC University Sitapura connecting along Tonk Road past Patrika Gate and Jaipur Airport to Hawa Mahal"
          className="aspect-[4/3] h-auto w-full"
          style={{ backgroundColor: 'var(--ill-bg)' }}
        >
          <defs>
            <radialGradient
              id="hero-amb-ne"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(530 130) rotate(135) scale(390)"
            >
              <stop stopColor="#F43F70" stopOpacity="0.2" />
              <stop offset="0.55" stopColor="#FF7996" stopOpacity="0.06" />
              <stop offset="1" stopColor="#F43F70" stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hero-amb-sw"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(150 380) rotate(45) scale(290)"
            >
              <stop stopColor="#F43F70" stopOpacity="0.16" />
              <stop offset="1" stopColor="#F43F70" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-main-grad" x1="117" y1="347" x2="491" y2="225" gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'var(--ill-ink)' }} />
              <stop offset="48%" stopColor="#FF7996" />
              <stop offset="100%" stopColor="#F43F70" />
            </linearGradient>
            <linearGradient id="hero-headlight-cone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF7996" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FF7996" stopOpacity="0" />
            </linearGradient>
            <filter id="hero-coral-bloom" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <path id="hero-tonk-corridor" d={tonkRouteD} />
            <path id="hero-airport-spur" d={airportSpurD} />
          </defs>

          <rect width="680" height="500" fill="var(--ill-bg)" />
          <rect width="680" height="500" fill="url(#hero-amb-ne)" />
          <rect width="680" height="500" fill="url(#hero-amb-sw)" />

          {/* Exact 2:1 Isometric Street Grid */}
          <g stroke="var(--ill-grid)" strokeWidth="0.9">
            {[-240, -180, -120, -60, 0, 60, 120, 180, 240, 300].map((u) => {
              const a = p(u, -240);
              const b = p(u, 280);
              return <line key={`gu-${u}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
            })}
            {[-200, -140, -80, -20, 40, 100, 160, 220, 280].map((v) => {
              const a = p(-280, v);
              const b = p(280, v);
              return <line key={`gv-${v}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
            })}
          </g>

          {/* True Paved Isometric Road Network aligned strictly along World Streets */}
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Sitapura Axis + Tonk Rd Extension */}
            <line
              x1={roadContinueSW[0]}
              y1={roadContinueSW[1]}
              x2={sitapuraCorner[0]}
              y2={sitapuraCorner[1]}
              stroke="var(--ill-road)"
              strokeWidth="16"
            />
            <line
              x1={sitapuraCorner[0]}
              y1={sitapuraCorner[1]}
              x2={roadContinueNE[0]}
              y2={roadContinueNE[1]}
              stroke="var(--ill-road)"
              strokeWidth="16"
            />
            {/* Airport JLN Boulevard Feeder */}
            <line
              x1={airportGate[0]}
              y1={airportGate[1]}
              x2={tonkJln[0]}
              y2={tonkJln[1]}
              stroke="var(--ill-road)"
              strokeWidth="12"
            />
            {/* Old City Palace Square Approach */}
            <line
              x1={cityCorner[0]}
              y1={cityCorner[1]}
              x2={hawaPlaza[0]}
              y2={hawaPlaza[1]}
              stroke="var(--ill-road)"
              strokeWidth="14"
            />
          </g>

          {/* Architectural Landmarks Placed Strictly Within Clear Map Sectors */}
          {/* 1. Jaipur Airport T2 (Mid-West block, clear below top-left HUD) */}
          <IsoJaipurAirport ox={p(-150, 0)[0]} oy={p(-150, 0)[1]} scale={1.02} />

          {/* 2. Hawa Mahal & Pink City Quarter (NE block) */}
          <IsoHawaMahal ox={p(55, -142)[0]} oy={p(55, -142)[1]} scale={1.08} />

          {/* 3. Patrika Gate & Jawahar Circle Plaza (SE roundabout junction) */}
          <IsoPatrikaGate ox={p(115, 90)[0]} oy={p(115, 90)[1]} scale={1.05} />
          <IsoTree cx={p(78, 134)[0]} cy={p(78, 134)[1]} size={0.95} />
          <IsoTree cx={p(156, 44)[0]} cy={p(156, 44)[1]} size={0.95} />

          {/* 4. JECRC University Sitapura Campus (SW block) */}
          <IsoJecrcCampus ox={p(-10, 165)[0]} oy={p(-10, 165)[1]} scale={1.02} />

          {/* Feeder Airport Link */}
          <use href="#hero-airport-spur" stroke="var(--ill-border)" strokeWidth="2.2" strokeDasharray="4 6" strokeLinecap="round" />
          <circle r="3" fill="#FF7996" opacity="0.9">
            <animateMotion dur="4.2s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1">
              <mpath href="#hero-airport-spur" />
            </animateMotion>
          </circle>

          {/* Beacon Ripples Anchored Strictly on Gate & Square Waypoints */}
          <circle cx={jecrcGate[0]} cy={jecrcGate[1]} r="20" stroke="#F43F70" strokeOpacity="0.45">
            <animate attributeName="r" values="14;40" dur="2.9s" repeatCount="indefinite" />
            <animate attributeName="stroke-opacity" values="0.6;0" dur="2.9s" repeatCount="indefinite" />
          </circle>
          <circle cx={hawaPlaza[0]} cy={hawaPlaza[1]} r="20" stroke="#F43F70" strokeOpacity="0.5">
            <animate attributeName="r" values="14;42" dur="3.1s" begin="0.8s" repeatCount="indefinite" />
            <animate attributeName="stroke-opacity" values="0.65;0" dur="3.1s" begin="0.8s" repeatCount="indefinite" />
          </circle>

          {/* Luminous Express Corridor */}
          <use
            href="#hero-tonk-corridor"
            stroke="#F43F70"
            strokeOpacity="0.24"
            strokeWidth="15"
            strokeLinecap="round"
            filter="url(#hero-coral-bloom)"
          />
          <use
            href="#hero-tonk-corridor"
            stroke="url(#hero-main-grad)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <use
            href="#hero-tonk-corridor"
            stroke="var(--ill-bg)"
            strokeWidth="1.3"
            strokeDasharray="6 9"
            strokeLinecap="round"
            className="animate-route-dash"
          />

          {/* 3D Animated Sedan Following Exact Roadway */}
          <g>
            <animateMotion dur="7.4s" repeatCount="indefinite" rotate="auto">
              <mpath href="#hero-tonk-corridor" />
            </animateMotion>
            <path d="M15 -5L56 -15V15L15 5Z" fill="url(#hero-headlight-cone)" />
            <ellipse cx="0" cy="3" rx="20" ry="10.5" fill="var(--ill-iso-shadow)" opacity="0.58" />
            <rect x="-17" y="-8.5" width="34" height="17" rx="7" fill="var(--ill-car-side)" stroke="var(--ill-bg)" strokeWidth="1.1" />
            <rect x="-15" y="-8" width="30" height="14.5" rx="6" fill="var(--ill-car-top)" />
            <rect x="-7" y="-5.2" width="16" height="9.2" rx="2.8" fill="var(--ill-car-glass)" />
            <rect x="-16" y="-5" width="3" height="3.5" rx="1" fill="#F43F70" />
            <rect x="-16" y="1" width="3" height="3.5" rx="1" fill="#F43F70" />
          </g>

          {/* Junction Dots & Non-Overlapping Callout Badges */}
          {/* 1. JECRC Origin Pin + Leader Line to open SW corner */}
          <line x1={jecrcGate[0]} y1={jecrcGate[1]} x2="88" y2="410" stroke="var(--ill-border)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={jecrcGate[0]} cy={jecrcGate[1]} r="8.5" fill="var(--ill-ink)" stroke="var(--ill-bg)" strokeWidth="2.8" />
          <g transform="translate(24, 410)">
            <rect width="136" height="32" rx="16" fill="var(--ill-card)" fillOpacity="0.97" stroke="var(--ill-border)" />
            <circle cx="16" cy="16" r="4" fill="#F43F70" />
            <text x="27" y="20" fill="var(--ill-ink)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fontWeight="700">
              JECRC Sitapura
            </text>
          </g>

          {/* 2. Patrika / Airport Junction Dot + Leader Below Circle */}
          <line x1={tonkJln[0]} y1={tonkJln[1]} x2="413" y2="392" stroke="var(--ill-border)" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={tonkJln[0]} cy={tonkJln[1]} r="6.5" fill="var(--ill-card)" stroke="#FF7996" strokeWidth="2.4" />
          <g transform="translate(362, 392)">
            <rect width="114" height="28" rx="14" fill="var(--ill-card)" fillOpacity="0.96" stroke="var(--ill-border)" />
            <text x="57" y="17.5" textAnchor="middle" fill="var(--ill-ink-soft)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10" fontWeight="700">
              Patrika · Airport
            </text>
          </g>

          {/* 3. Hawa Mahal / Old City Arrival Pin + Leader into Open East Area */}
          <line x1={hawaPlaza[0]} y1={hawaPlaza[1]} x2="544" y2="302" stroke="#F43F70" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx={hawaPlaza[0]} cy={hawaPlaza[1]} r="9" fill="#F43F70" stroke="var(--ill-card)" strokeWidth="2.8" filter="url(#hero-coral-bloom)" />
          <g transform="translate(494, 302)">
            <rect width="148" height="32" rx="16" fill="var(--ill-card)" fillOpacity="0.97" stroke="#F43F70" strokeOpacity="0.5" />
            <circle cx="16" cy="16" r="4" fill="#F43F70" />
            <text x="27" y="20" fill="var(--ill-ink)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fontWeight="700">
              Hawa Mahal · Jn
            </text>
          </g>

          {/* Unobstructed Top-Left Telemetry HUD */}
          <g transform="translate(26, 26)">
            <rect width="228" height="54" rx="16" fill="var(--ill-card)" fillOpacity="0.97" stroke="var(--ill-border)" />
            <circle cx="26" cy="27" r="10.5" fill="#F43F70" fillOpacity="0.16" />
            <circle cx="26" cy="27" r="4.2" fill="#F43F70">
              <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
            </circle>
            <text x="44" y="24" fill="var(--ill-ink)" fontFamily="Outfit, sans-serif" fontSize="12" fontWeight="700">
              3 Verified Peers Nearby
            </text>
            <text x="44" y="40" fill="var(--ill-muted)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10">
              Tonk Road Express (IST)
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. CAMPUS GROUP ARTWORK — Architectural JECRC Campus + Elevated Peer Sky Mesh
 * ========================================================================== */
export function CampusGroupArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 800 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Detailed 3D isometric model of JECRC University campus quadrangle with elevated verified peer connection arc"
          className="aspect-[16/9] h-auto w-full"
          style={{ backgroundColor: 'var(--ill-bg)' }}
        >
          <defs>
            <radialGradient
              id="comm-rad"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(400 240) rotate(90) scale(230 390)"
            >
              <stop stopColor="#F43F70" stopOpacity="0.18" />
              <stop offset="1" stopColor="#F43F70" stopOpacity="0" />
            </radialGradient>
            {/* Dedicated elevated sky arc strictly above rotunda dome (y=162) */}
            <path id="comm-arc-1" d="M150 118C260 54 340 48 400 62C460 76 540 54 650 118" />
          </defs>
          <rect width="800" height="450" fill="var(--ill-bg)" />
          <rect width="800" height="450" fill="url(#comm-rad)" />

          {/* Clean Isometric Grid Base */}
          <g stroke="var(--ill-grid)" strokeWidth="0.85">
            {[-100, 0, 100, 200, 300, 400, 500, 600, 700].map((offset) => (
              <path key={`cg-u-${offset}`} d={`M ${offset} 90 L ${offset + 720} 450`} />
            ))}
            {[100, 200, 300, 400, 500, 600, 700, 800].map((offset) => (
              <path key={`cg-v-${offset}`} d={`M ${offset} 90 L ${offset - 720} 450`} />
            ))}
          </g>

          {/* True Scale 3D Isometric JECRC University Quad positioned cleanly at oy=272 */}
          <IsoJecrcCampus ox={400} oy={272} scale={2.12} />

          {/* Vertical Anchor Signal Rays tying elevated sky peer nodes cleanly down to campus wings */}
          {[
            { nx: 150, ny: 118, tx: 300, ty: 242 },
            { nx: 325, ny: 62, tx: 400, ty: 162 },
            { nx: 475, ny: 68, tx: 492, ty: 240 },
            { nx: 650, ny: 118, tx: 400, ty: 325 },
          ].map((ray, idx) => (
            <line
              key={idx}
              x1={ray.nx}
              y1={ray.ny + 18}
              x2={ray.tx}
              y2={ray.ty}
              stroke="#F43F70"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />
          ))}

          {/* Elevated Peer Sky Network Trajectory (Unobstructed Sky Zone y=48..136) */}
          <use href="#comm-arc-1" stroke="#F43F70" strokeOpacity="0.2" strokeWidth="12" strokeLinecap="round" />
          <use href="#comm-arc-1" stroke="#F43F70" strokeWidth="3.2" strokeLinecap="round" />
          <use
            href="#comm-arc-1"
            stroke="var(--ill-ink)"
            strokeWidth="1.3"
            strokeDasharray="6 8"
            className="animate-route-dash"
          />

          <circle r="4.2" fill="var(--ill-ink)">
            <animateMotion dur="3.8s" repeatCount="indefinite">
              <mpath href="#comm-arc-1" />
            </animateMotion>
          </circle>
          <circle r="3.4" fill="#FF7996">
            <animateMotion dur="3.8s" begin="1.9s" repeatCount="indefinite">
              <mpath href="#comm-arc-1" />
            </animateMotion>
          </circle>

          {/* Verified Peer Avatars Cleanly Placed Along the Sky Arc */}
          {[
            { cx: 150, cy: 118, initials: 'AS', tag: 'Student', accent: '#F43F70', text: '#F7F4F5' },
            { cx: 325, cy: 62, initials: 'MR', tag: 'Faculty', accent: 'var(--ill-card)', text: 'var(--ill-ink)' },
            { cx: 475, cy: 68, initials: 'KV', tag: 'Student', accent: 'var(--ill-card)', text: 'var(--ill-ink)' },
            { cx: 650, cy: 118, initials: 'RS', tag: 'Verified', accent: '#F43F70', text: '#F7F4F5' },
          ].map((node, i) => (
            <g key={i} transform={`translate(${node.cx}, ${node.cy})`}>
              <circle r="22" fill="#F43F70" fillOpacity="0.16" className="animate-breathe-glow" />
              <circle r="16" fill={node.accent} stroke="var(--ill-border)" strokeWidth="1.6" />
              <text y="4.5" textAnchor="middle" fill={node.text} fontFamily="Outfit, sans-serif" fontSize="10.5" fontWeight="700">
                {node.initials}
              </text>
              <g transform="translate(-25, 20)">
                <rect width="50" height="16" rx="8" fill="var(--ill-card)" fillOpacity="0.96" stroke="var(--ill-border)" />
                <text x="25" y="11" textAnchor="middle" fill="var(--ill-muted)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="7.8" fontWeight="700">
                  {node.tag}
                </text>
              </g>
            </g>
          ))}

          {/* Ground Status Bar */}
          <rect x="0" y="392" width="800" height="58" fill="var(--ill-bg-alt)" fillOpacity="0.92" />
          <line x1="0" y1="392" x2="800" y2="392" stroke="var(--ill-border)" strokeOpacity="0.65" />
          <g transform="translate(262, 403)">
            <rect width="276" height="34" rx="17" fill="var(--ill-card)" stroke="var(--ill-border)" />
            <circle cx="20" cy="17" r="4.2" fill="#F43F70">
              <animate attributeName="opacity" values="1;0.35;1" dur="2.1s" repeatCount="indefinite" />
            </circle>
            <text x="34" y="21" fill="var(--ill-ink)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11.5" fontWeight="700">
              JECRC Sitapura · Verified Campus Circle
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. JAIPUR CORRIDORS ARTWORK — 4-Monument Forecourt-Aligned Corridor Relief
 * ========================================================================== */
export function JaipurCorridorsArtwork({ className }: { className?: string }) {
  // Exact monument plinth origins in 800x450 canvas
  const jecrcOx = 132;
  const jecrcOy = 236;
  const airOx = 318;
  const airOy = 152;
  const hawaOx = 508;
  const hawaOy = 148;
  const stnOx = 672;
  const stnOy = 234;

  // Compute exact front gate / forecourt anchor points directly at the edge of each monument!
  const fJecrc = makeIso(jecrcOx, jecrcOy, 1.04)(0, 48); // [82, 261] -> shift right onto SE avenue corner:
  const ptJecrc = makeIso(jecrcOx, jecrcOy, 1.04)(26, 48); // [109, 274.5] right beside gate exit!
  const ptAir = makeIso(airOx, airOy, 1.0)(0, 38); // [280, 171] Airport runway south forecourt!
  const ptHawa = makeIso(hawaOx, hawaOy, 1.08)(0, 34); // [471, 166] Hawa Mahal palace plinth plaza!
  const ptStn = makeIso(stnOx, stnOy, 1.02)(-12, 32); // [627, 244] Jaipur Jn rail concourse forecourt!

  const corridorD = [
    `M ${ptJecrc[0].toFixed(1)} ${ptJecrc[1].toFixed(1)}`,
    `C ${(ptJecrc[0] + 64).toFixed(1)} ${(ptJecrc[1] + 24).toFixed(1)}, ${(ptAir[0] - 58).toFixed(1)} ${(ptAir[1] + 46).toFixed(1)}, ${ptAir[0].toFixed(1)} ${ptAir[1].toFixed(1)}`,
    `C ${(ptAir[0] + 68).toFixed(1)} ${(ptAir[1] - 30).toFixed(1)}, ${(ptHawa[0] - 64).toFixed(1)} ${(ptHawa[1] + 26).toFixed(1)}, ${ptHawa[0].toFixed(1)} ${ptHawa[1].toFixed(1)}`,
    `C ${(ptHawa[0] + 58).toFixed(1)} ${(ptHawa[1] - 12).toFixed(1)}, ${(ptStn[0] - 52).toFixed(1)} ${(ptStn[1] + 28).toFixed(1)}, ${ptStn[0].toFixed(1)} ${ptStn[1].toFixed(1)}`,
  ].join(' ');

  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 800 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Detailed 3D isometric diorama connecting JECRC Sitapura, Jaipur Airport, Hawa Mahal, and Jaipur Railway Station"
          className="aspect-[16/9] h-auto w-full"
          style={{ backgroundColor: 'var(--ill-bg)' }}
        >
          <defs>
            <linearGradient id="iso-corridor" x1={ptJecrc[0]} y1={ptJecrc[1]} x2={ptStn[0]} y2={ptStn[1]} gradientUnits="userSpaceOnUse">
              <stop offset="0%" style={{ stopColor: 'var(--ill-ink)' }} />
              <stop offset="45%" stopColor="#F43F70" />
              <stop offset="100%" stopColor="#FF7996" />
            </linearGradient>
            <path id="jaipur-corridor-spline" d={corridorD} />
          </defs>
          <rect width="800" height="450" fill="var(--ill-bg)" />

          {/* Clean Isometric Map Grid */}
          <g stroke="var(--ill-grid)" strokeWidth="0.9">
            {[-80, 20, 120, 220, 320, 420, 520, 620, 720].map((offset) => (
              <path key={`jc-u-${offset}`} d={`M ${offset} 0 L ${offset + 820} 410`} />
            ))}
            {[80, 180, 280, 380, 480, 580, 680, 780, 880].map((offset) => (
              <path key={`jc-v-${offset}`} d={`M ${offset} 0 L ${offset - 820} 410`} />
            ))}
          </g>

          {/* Subtle Approach Connector from Gate Center to Forecourt */}
          <line x1={fJecrc[0]} y1={fJecrc[1]} x2={ptJecrc[0]} y2={ptJecrc[1]} stroke="var(--ill-road)" strokeWidth="10" strokeLinecap="round" />

          {/* Road Surface Beneath Expressway Spline */}
          <use href="#jaipur-corridor-spline" stroke="var(--ill-road)" strokeWidth="18" strokeLinecap="round" />
          <use href="#jaipur-corridor-spline" stroke="#F43F70" strokeOpacity="0.2" strokeWidth="16" strokeLinecap="round" />

          {/* Render Rear Row Monuments First (Airport, Hawa Mahal), then Front Monuments (JECRC, Station) for clean Painter's Z-order */}
          <IsoJaipurAirport ox={airOx} oy={airOy} scale={1.0} />
          <IsoHawaMahal ox={hawaOx} oy={hawaOy} scale={1.08} />
          <IsoJecrcCampus ox={jecrcOx} oy={jecrcOy} scale={1.04} />
          <IsoJaipurJunction ox={stnOx} oy={stnOy} scale={1.02} />

          {/* Glowing Expressway Ribbon Overlay */}
          <use href="#jaipur-corridor-spline" stroke="url(#iso-corridor)" strokeWidth="4.2" strokeLinecap="round" />
          <use
            href="#jaipur-corridor-spline"
            stroke="var(--ill-bg)"
            strokeWidth="1.4"
            strokeDasharray="6 9"
            strokeLinecap="round"
            className="animate-route-dash"
          />

          {/* Live Gliding 3D Car along Jaipur Expressway */}
          <g>
            <animateMotion dur="7.6s" repeatCount="indefinite" rotate="auto">
              <mpath href="#jaipur-corridor-spline" />
            </animateMotion>
            <ellipse cx="0" cy="3" rx="18" ry="9" fill="var(--ill-iso-shadow)" opacity="0.55" />
            <rect x="-16" y="-8" width="32" height="16" rx="6.5" fill="var(--ill-car-top)" stroke="var(--ill-bg)" strokeWidth="1.2" />
            <rect x="-6.5" y="-4.8" width="15" height="9.6" rx="2.8" fill="var(--ill-car-glass)" />
            <rect x="-14" y="-4.5" width="3" height="3.2" rx="1" fill="#F43F70" />
            <rect x="-14" y="1.3" width="3" height="3.2" rx="1" fill="#F43F70" />
          </g>

          {/* Four Forecourt Hub Pins Anchored Strictly at Monument Plinth Edges */}
          {[
            { pt: ptJecrc, fill: 'var(--ill-ink)', label: 'JECRC Sitapura', lx: -48, ly: 22 },
            { pt: ptAir, fill: '#F43F70', label: 'Airport T2', lx: -42, ly: 20 },
            { pt: ptHawa, fill: '#FF7996', label: 'Hawa Mahal', lx: -45, ly: 20 },
            { pt: ptStn, fill: '#F43F70', label: 'Jaipur Jn', lx: -42, ly: 22 },
          ].map((hub, idx) => (
            <g key={idx}>
              <circle cx={hub.pt[0]} cy={hub.pt[1]} r="14" fill="#F43F70" fillOpacity="0.16">
                <animate attributeName="r" values="10;18;10" dur="3.4s" begin={`${idx * 0.6}s`} repeatCount="indefinite" />
              </circle>
              <circle cx={hub.pt[0]} cy={hub.pt[1]} r="6.5" fill={hub.fill} stroke="var(--ill-bg)" strokeWidth="2.4" />
              <g transform={`translate(${(hub.pt[0] + hub.lx).toFixed(1)}, ${(hub.pt[1] + hub.ly).toFixed(1)})`}>
                <rect width="94" height="24" rx="12" fill="var(--ill-card)" fillOpacity="0.96" stroke="var(--ill-border)" />
                <text x="47" y="15.5" textAnchor="middle" fill="var(--ill-ink)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700">
                  {hub.label}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. PICKUP BAY ARTWORK — Unified Eye-Level Gate 1 Shelter & Grounded 3D Sedan
 * ========================================================================== */
export function PickupBayArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-[20px] border border-[#30303A]/70 bg-[#111114] p-1', className)}>
      <svg
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Clean eye-level architectural scene of JECRC Gate 1 pickup bay canopy with a sleek sedan and waiting student"
        className="aspect-[4/3] h-auto w-full rounded-[16px]"
        style={{ backgroundColor: 'var(--ill-bg)' }}
      >
        <defs>
          <radialGradient id="bay-amb" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(220 155) scale(185)">
            <stop stopColor="#F43F70" stopOpacity="0.16" />
            <stop offset="1" stopColor="#F43F70" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bay-car-body" x1="48" y1="176" x2="216" y2="216" gradientUnits="userSpaceOnUse">
            <stop offset="0%" style={{ stopColor: 'var(--ill-car-top)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--ill-car-side)' }} />
          </linearGradient>
          <linearGradient id="bay-headlight-wash" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF7996" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FF7996" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="400" height="300" fill="var(--ill-bg)" />
        <rect width="400" height="300" fill="url(#bay-amb)" />

        {/* Subtle Architectural Drafting Grid */}
        <g stroke="var(--ill-grid)" strokeWidth="0.75">
          <path d="M0 90H400M0 156H400M80 0V300M160 0V300M240 0V300M320 0V300" />
        </g>

        {/* Distant Sitapura Campus Wall & Arch Backdrop grounded at y=224 */}
        <path d="M26 224V158H346V224" fill="var(--ill-bg-alt)" fillOpacity="0.55" stroke="var(--ill-border)" strokeWidth="0.9" />
        {[66, 126, 186, 246].map((px) => (
          <line key={px} x1={px} y1="158" x2={px} y2="224" stroke="var(--ill-border)" strokeWidth="0.9" strokeOpacity="0.45" />
        ))}
        {/* Flanking Botanical Trees Behind Curb */}
        <IsoTree cx={32} cy={218} size={1.15} />
        <IsoTree cx={372} cy={218} size={1.1} />

        {/* Unified Asphalt Horizon Floor strictly at y=224 */}
        <rect x="0" y="224" width="400" height="76" fill="var(--ill-road)" />
        <line x1="0" y1="224" x2="400" y2="224" stroke="var(--ill-border)" strokeWidth="1.5" />
        {/* Dashed Lane Markers */}
        <line x1="20" y1="258" x2="380" y2="258" stroke="#F43F70" strokeOpacity="0.35" strokeWidth="1.6" strokeDasharray="14 10" />

        {/* Sleek Flat-Perspective Architectural Shelter on Right Side (grounded cleanly at y=224) */}
        <g>
          {/* Curb Platform beneath Shelter */}
          <rect x="234" y="216" width="136" height="8" rx="2" fill="var(--ill-iso-left)" stroke="var(--ill-border)" strokeWidth="0.9" />
          {/* Steel Shelter Piers */}
          <rect x="252" y="128" width="6" height="88" fill="var(--ill-iso-right)" stroke="var(--ill-border)" strokeWidth="0.9" />
          <rect x="344" y="128" width="6" height="88" fill="var(--ill-iso-right)" stroke="var(--ill-border)" strokeWidth="0.9" />
          {/* Back Frosted Glass Windbreak Screen */}
          <rect x="258" y="138" width="86" height="62" fill="var(--ill-car-glass)" fillOpacity="0.32" stroke="var(--ill-border)" strokeWidth="0.9" />
          <line x1="301" y1="138" x2="301" y2="200" stroke="var(--ill-border)" strokeWidth="0.9" />
          {/* Sandstone & Steel Overhanging Shelter Roof */}
          <rect x="226" y="116" width="144" height="12" rx="3" fill="var(--ill-stone-top)" stroke="var(--ill-stone-arch)" strokeWidth="1" />
          <rect x="226" y="124" width="144" height="4" fill="#F43F70" fillOpacity="0.7" />
          {/* Gate Marker Plaque */}
          <rect x="260" y="96" width="84" height="18" rx="9" fill="var(--ill-card)" stroke="var(--ill-border)" />
          <circle cx="272" cy="105" r="2.8" fill="#F43F70" />
          <text x="307" y="108.5" textAnchor="middle" fill="var(--ill-ink)" fontFamily="Outfit, sans-serif" fontSize="8" fontWeight="700">
            GATE 1 · BAY B
          </text>
        </g>

        {/* Commuter Waiting Under Shelter on Curb (grounded cleanly at y=216) */}
        <g transform="translate(278, 166)">
          <path d="M6 31L4 49M12 31L13 49" stroke="var(--ill-ink-soft)" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="0" y="14" width="4.5" height="14" rx="2" fill="var(--ill-stone-arch)" />
          <path d="M4 13C4 10 14 10 14 13L15 32H3L4 13Z" fill="var(--ill-ink)" />
          <circle cx="9" cy="6" r="4.2" fill="var(--ill-ink)" />
        </g>

        {/* Grounded Precision Sedan Resting Firmly on y=224 Asphalt (No detached bobbing!) */}
        <g>
          {/* Tyre Contact Ground Shadow */}
          <ellipse cx="132" cy="224" rx="78" ry="4.5" fill="var(--ill-iso-shadow)" opacity="0.65" />
          {/* Volumetric Headlight Pool Casting Forward onto Pickup Curb */}
          <path d="M214 202L286 191V221L214 212Z" fill="url(#bay-headlight-wash)">
            <animate attributeName="opacity" values="0.75;1;0.75" dur="3.4s" repeatCount="indefinite" />
          </path>
          {/* Main Body Shell anchored cleanly at bottom edge y=217 */}
          <path
            d="M48 214C48 205 55 199 68 197L86 179C94 173 108 171 132 171C150 171 163 175 178 189L206 194C213 196 218 202 218 210V217H48V214Z"
            fill="url(#bay-car-body)"
            stroke="var(--ill-border)"
            strokeWidth="1"
          />
          {/* Body Highlight Shoulder Crease */}
          <path d="M58 202H208" stroke="var(--ill-sheen)" strokeWidth="1.2" strokeLinecap="round" />
          {/* Greenhouse Tinted Glass Cabin + A/B/C Pillars + Diagonal Specular Sheen */}
          <path d="M84 189L97 175H136L165 189H84Z" fill="var(--ill-car-glass)" stroke="var(--ill-car-side)" strokeWidth="1" />
          <line x1="122" y1="175" x2="121" y2="189" stroke="var(--ill-car-top)" strokeWidth="2.2" />
          <path d="M93 188L102 176H110L101 188Z" fill="var(--ill-sheen)" opacity="0.55" />
          {/* Door Line & Flush Handles */}
          <line x1="122" y1="190" x2="122" y2="215" stroke="var(--ill-border)" strokeWidth="0.8" strokeOpacity="0.6" />
          <line x1="108" y1="196" x2="115" y2="196" stroke="var(--ill-border)" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="140" y1="196" x2="147" y2="196" stroke="var(--ill-border)" strokeWidth="1.5" strokeLinecap="round" />
          {/* Crimson LED Tail Bar & DRL Headlight */}
          <rect x="49" y="199" width="12" height="3.5" rx="1.75" fill="#F43F70" />
          <path d="M204 198H215L213 202H205Z" fill="#FF7996" />

          {/* Twin 5-Spoke Alloy Wheels tangent strictly on y=224 (cy=211.5, r=12.5) */}
          {[76, 182].map((wx) => (
            <g key={wx}>
              <path d={`M ${wx - 15} 217 A 15 15 0 0 1 ${wx + 15} 217 Z`} fill="var(--ill-bg)" />
              <circle cx={wx} cy="211.5" r="12.5" fill="var(--ill-car-side)" stroke="var(--ill-bg)" strokeWidth="2" />
              <circle cx={wx} cy="211.5" r="7.5" fill="var(--ill-card)" stroke="var(--ill-border)" strokeWidth="0.9" />
              <circle cx={wx} cy="211.5" r="2.4" fill="#F43F70" />
            </g>
          ))}
        </g>

        {/* Clean Unobstructed Chat Pills in Top Sky Band */}
        <g transform="translate(26, 26)">
          <rect width="136" height="30" rx="15" fill="var(--ill-card)" stroke="var(--ill-border)" />
          <circle cx="16" cy="15" r="4" fill="#F43F70" />
          <text x="27" y="18.5" fill="var(--ill-ink)" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700">
            Waiting at Bay B
          </text>
        </g>

        <g transform="translate(274, 26)">
          <rect width="98" height="30" rx="15" fill="#F43F70" />
          <circle cx="33" cy="15" r="3" fill="#F7F4F5" className="animate-typing-1" />
          <circle cx="49" cy="15" r="3" fill="#F7F4F5" className="animate-typing-2" />
          <circle cx="65" cy="15" r="3" fill="#F7F4F5" className="animate-typing-3" />
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 5. WELCOME TRAVELER ARTWORK — Grounded Mini Sitapura -> City Horizon
 * ========================================================================== */
export function WelcomeTravelerArtwork({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'hidden overflow-hidden rounded-2xl border border-[#30303A]/75 bg-[#111114] p-1 shadow-card sm:block',
        className
      )}
    >
      <svg
        viewBox="0 0 220 120"
        fill="none"
        className="h-24 w-44 rounded-xl"
        style={{ backgroundColor: 'var(--ill-bg)' }}
        aria-hidden="true"
      >
        <defs>
          <path id="welcome-arc" d="M26 92C76 48 140 86 192 42" />
        </defs>
        <rect width="220" height="120" fill="var(--ill-bg)" />
        <g stroke="var(--ill-grid)" strokeWidth="0.7">
          <path d="M0 98H220M55 0V120M110 0V120M165 0V120" />
        </g>
        {/* Left: JECRC Campus Gate grounded strictly on y=98 */}
        <path d="M12 98V80H20V74H34V80H42V98Z" fill="var(--ill-iso-left)" stroke="var(--ill-border)" strokeWidth="0.9" />
        <line x1="8" y1="98" x2="46" y2="98" stroke="var(--ill-border)" strokeWidth="1.2" />
        {/* Right: Jaipur Hawa Mahal Silhouette grounded cleanly on terrace ledge */}
        <path
          d="M156 48V34H166V26C166 21 176 21 176 26V34H186V22C186 17 196 17 196 22V34H206V48Z"
          fill="var(--ill-stone-top)"
          stroke="var(--ill-stone-arch)"
          strokeWidth="0.9"
        />
        <line x1="150" y1="48" x2="212" y2="48" stroke="var(--ill-stone-arch)" strokeOpacity="0.65" strokeWidth="1.2" />
        <use href="#welcome-arc" stroke="#F43F70" strokeOpacity="0.2" strokeWidth="10" strokeLinecap="round" />
        <use href="#welcome-arc" stroke="#F43F70" strokeWidth="3.2" strokeLinecap="round" />
        <use
          href="#welcome-arc"
          stroke="var(--ill-ink)"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          strokeLinecap="round"
          className="animate-route-dash"
        />
        <circle cx="26" cy="92" r="4.5" fill="var(--ill-ink)" />
        <circle cx="192" cy="42" r="5.5" fill="#F43F70" stroke="var(--ill-card)" strokeWidth="1.8" />
        <g>
          <animateMotion dur="4.2s" repeatCount="indefinite" rotate="auto">
            <mpath href="#welcome-arc" />
          </animateMotion>
          <rect x="-10" y="-5" width="20" height="10" rx="5" fill="var(--ill-car-top)" stroke="var(--ill-bg)" strokeWidth="1.1" />
          <rect x="-4" y="-3" width="8" height="6" rx="1.8" fill="var(--ill-car-glass)" />
          <circle cx="-7" cy="0" r="1.5" fill="#F43F70" />
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 6. EMPTY ROUTE ARTWORK — Architectural Horizon Radar & Skyline
 * ========================================================================== */
export function EmptyRouteArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-[#30303A]/75 bg-[#111114] p-1 shadow-sm', className)}>
      <svg
        viewBox="0 0 240 140"
        fill="none"
        className="h-32 w-52 rounded-xl"
        style={{ backgroundColor: 'var(--ill-bg)' }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="empty-radar-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 72) scale(95)">
            <stop stopColor="#F43F70" stopOpacity="0.16" />
            <stop offset="1" stopColor="#F43F70" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="140" fill="var(--ill-bg)" />
        <rect width="240" height="140" fill="url(#empty-radar-glow)" />
        <g stroke="var(--ill-grid)" strokeWidth="0.7">
          <path d="M0 98H240M60 0V140M120 0V140M180 0V140" />
        </g>
        <path
          d="M158 98V80H168V70C168 65 178 65 178 70V80H192V66C192 60 204 60 204 66V80H216V98"
          fill="var(--ill-stone-top)"
          fillOpacity="0.65"
          stroke="var(--ill-stone-arch)"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        <circle cx="120" cy="70" r="24" stroke="var(--ill-border)" strokeDasharray="3 4" />
        <circle cx="120" cy="70" r="46" stroke="#F43F70" strokeOpacity="0.32">
          <animate attributeName="r" values="20;56" dur="2.8s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.5;0" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <g transform="translate(120, 70)">
          <path d="M 0 0 L 40 -14 A 42 42 0 0 1 40 14 Z" fill="#F43F70" fillOpacity="0.18">
            <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="5.5s" repeatCount="indefinite" />
          </path>
        </g>
        <path d="M24 118C84 82 148 92 214 42" stroke="var(--ill-road)" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M24 118C84 82 148 92 214 42"
          stroke="#F43F70"
          strokeWidth="2.8"
          strokeDasharray="6 8"
          strokeLinecap="round"
          className="animate-route-dash"
        />
        <circle cx="64" cy="96" r="7.5" fill="var(--ill-ink)" stroke="var(--ill-bg)" strokeWidth="2.4" />
        <circle cx="176" cy="64" r="7.5" fill="#F43F70" stroke="var(--ill-card)" strokeWidth="2" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * 7. ID CARD VERIFY ARTWORK — Studio Smart-Pass with Clean Recessed Shield Slot
 * ========================================================================== */
export function IdCardVerifyArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 400 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Precision 3D JECRC University Jaipur smart campus ID pass with EMV chip, guilloché wave, QR matrix, and laser scanner"
          className="aspect-[4/3] h-auto w-full max-w-[340px]"
          style={{ backgroundColor: 'var(--ill-bg)' }}
        >
          <defs>
            <radialGradient
              id="id-rad"
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(240 150) rotate(90) scale(140)"
            >
              <stop stopColor="#F43F70" stopOpacity="0.2" />
              <stop offset="1" stopColor="#F43F70" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="scan-beam-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F43F70" stopOpacity="0" />
              <stop offset="50%" stopColor="#FF7996" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F43F70" stopOpacity="0" />
            </linearGradient>
            <pattern id="id-guilloche" width="24" height="12" patternUnits="userSpaceOnUse">
              <path d="M0 6 Q6 0 12 6 T24 6" fill="none" stroke="#F43F70" strokeOpacity="0.11" strokeWidth="0.7" />
              <path d="M0 10 Q6 4 12 10 T24 10" fill="none" stroke="var(--ill-border)" strokeOpacity="0.22" strokeWidth="0.6" />
            </pattern>
            <clipPath id="id-card-clip">
              <rect x="74" y="66" width="246" height="164" rx="20" />
            </clipPath>
          </defs>
          <rect width="400" height="300" fill="var(--ill-bg)" />
          <rect width="400" height="300" fill="url(#id-rad)" />

          {/* Woven Lanyard Ribbon & Metallic Clasp Assembly */}
          <path d="M178 -6L191 50H203L216 -6" fill="var(--ill-iso-left)" stroke="var(--ill-border)" strokeWidth="1" />
          <line x1="182" y1="-6" x2="194" y2="50" stroke="#F43F70" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="184" y="46" width="26" height="12" rx="4" fill="var(--ill-iso-right)" stroke="var(--ill-border)" strokeWidth="1.2" />
          <rect x="169" y="58" width="56" height="12" rx="6" fill="var(--ill-card-2)" stroke="var(--ill-border)" strokeWidth="1.2" />

          {/* Secondary Backing Credential cleanly offset left */}
          <rect
            x="58"
            y="68"
            width="238"
            height="158"
            rx="20"
            transform="rotate(-5 177 147)"
            fill="var(--ill-iso-left)"
            stroke="var(--ill-border)"
            strokeWidth="1.4"
          />

          {/* Primary Smart Campus ID Credential */}
          <rect
            x="74"
            y="66"
            width="246"
            height="164"
            rx="20"
            fill="var(--ill-card)"
            stroke="var(--ill-border)"
            strokeWidth="1.5"
          />
          <rect x="74" y="66" width="246" height="164" rx="20" fill="url(#id-guilloche)" />

          {/* Institutional Rose Header Bar */}
          <path d="M74 86C74 75 83 66 94 66H300C311 66 320 75 320 86V98H74V86Z" fill="#F43F70" fillOpacity="0.14" />
          <line x1="90" y1="66.8" x2="304" y2="66.8" stroke="var(--ill-sheen)" strokeWidth="1.5" strokeLinecap="round" />

          <path d="M92 88V77L99 73L106 77V88H92Z" fill="var(--ill-stone-top)" stroke="#F43F70" strokeWidth="1.1" />
          <text x="114" y="86" fill="var(--ill-pink)" fontFamily="Outfit, sans-serif" fontSize="9.2" fontWeight="800" letterSpacing="1.2">
            JECRC UNIVERSITY · JAIPUR
          </text>

          {/* Animated Optical Scanner Laser Clipped Inside Card */}
          <g clipPath="url(#id-card-clip)">
            <g className="animate-scan-beam">
              <rect x="74" y="70" width="246" height="3" fill="url(#scan-beam-grad)" />
              <rect x="74" y="58" width="246" height="16" fill="#F43F70" fillOpacity="0.1" />
            </g>
          </g>

          {/* Left Portrait Frame */}
          <rect x="92" y="114" width="64" height="82" rx="12" fill="var(--ill-bg-alt)" stroke="var(--ill-border)" strokeWidth="1.3" />
          <circle cx="124" cy="144" r="10.5" fill="var(--ill-ink-soft)" />
          <path d="M103 185C103 169 112 162 124 162C136 162 145 169 145 185" fill="var(--ill-ink-soft)" />

          {/* Center Column: ISO 8-Pad Gold EMV Chip + Contactless + Credential Bars */}
          <g transform="translate(172, 114)">
            <rect width="26" height="19" rx="4" fill="var(--ill-chip)" fillOpacity="0.88" stroke="var(--ill-chip-line)" strokeWidth="0.9" />
            <line x1="9" y1="0" x2="9" y2="19" stroke="var(--ill-chip-line)" strokeWidth="0.8" />
            <line x1="17" y1="0" x2="17" y2="19" stroke="var(--ill-chip-line)" strokeWidth="0.8" />
            <line x1="0" y1="6.5" x2="9" y2="6.5" stroke="var(--ill-chip-line)" strokeWidth="0.8" />
            <line x1="17" y1="6.5" x2="26" y2="6.5" stroke="var(--ill-chip-line)" strokeWidth="0.8" />
            <line x1="0" y1="12.5" x2="9" y2="12.5" stroke="var(--ill-chip-line)" strokeWidth="0.8" />
            <line x1="17" y1="12.5" x2="26" y2="12.5" stroke="var(--ill-chip-line)" strokeWidth="0.8" />
          </g>
          <g stroke="var(--ill-muted)" strokeWidth="1.3" strokeLinecap="round" fill="none">
            <path d="M207 120A5 5 0 0 1 207 128" />
            <path d="M211 117A9 9 0 0 1 211 131" />
          </g>
          <rect x="172" y="145" width="90" height="9" rx="4.5" fill="var(--ill-ink)" fillOpacity="0.9" />
          <rect x="172" y="161" width="60" height="7" rx="3.5" fill="var(--ill-muted)" fillOpacity="0.6" />
          <rect x="172" y="176" width="76" height="6" rx="3" fill="var(--ill-border)" />
          <text x="172" y="199" fill="var(--ill-muted)" fontFamily="Outfit, sans-serif" fontSize="8" fontWeight="700" letterSpacing="0.8">
            SITAPURA · ID VERIFIED
          </text>

          {/* Upper-Right Clean Micro QR Dot Matrix */}
          <g transform="translate(278, 114)" fill="var(--ill-ink)" fillOpacity="0.62">
            <rect x="0" y="0" width="8" height="8" rx="1.5" />
            <rect x="14" y="0" width="8" height="8" rx="1.5" />
            <rect x="0" y="14" width="8" height="8" rx="1.5" />
            <rect x="10" y="10" width="4" height="4" rx="1" />
            <rect x="16" y="14" width="6" height="6" rx="1" />
          </g>

          {/* Bottom-Right Recessed Security Verification Shield Seal (Zero overlap with text!) */}
          <g transform="translate(276, 178)">
            <circle cx="30" cy="34" r="34" fill="#F43F70" fillOpacity="0.16" className="animate-breathe-glow" />
            <path d="M30 4L56 14V32C56 48 45 60 30 66C15 60 4 48 4 32V14L30 4Z" fill="#F43F70" stroke="var(--ill-bg)" strokeWidth="3" />
            <path d="M30 4L56 14V32C56 48 45 60 30 66V4Z" fill="#000000" fillOpacity="0.12" />
            <path d="M20 35L27 42L41 26" stroke="#F7F4F5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. JOURNEY COMPLETED & ASSISTANT MASCOT
 * ========================================================================== */
export function JourneyCompletedArtwork({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 60"
      fill="none"
      className={cn('h-11 w-20 shrink-0 rounded-xl border border-[#30303A]', className)}
      style={{ backgroundColor: 'var(--ill-bg)' }}
      aria-hidden="true"
    >
      <rect width="112" height="60" rx="12" fill="var(--ill-bg)" />
      <g stroke="var(--ill-grid)" strokeWidth="0.6">
        <path d="M0 30H112M36 0V60M76 0V60" />
      </g>
      <path d="M16 42C38 18 72 44 96 18" stroke="#F43F70" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="42" r="4.5" fill="var(--ill-ink)" />
      <circle cx="96" cy="18" r="5" fill="#FF7996" />
      <circle cx="56" cy="30" r="14" fill="#F43F70" fillOpacity="0.2" />
      <circle cx="56" cy="30" r="10.5" fill="#F43F70" stroke="var(--ill-bg)" strokeWidth="2" />
      <path d="M51.5 30.5L54.6 33.5L60.8 27" stroke="#F7F4F5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AssistantMascotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn('h-8 w-8', className)} aria-hidden="true">
      <defs>
        <linearGradient id="asst-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F43F70" />
          <stop offset="100%" stopColor="#C82252" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#asst-grad)" />
      <rect x="1.5" y="1.5" width="37" height="37" rx="10.5" stroke="#FF7996" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M10 15L15.5 27L20 17L24.5 27L30 15" stroke="#F7F4F5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="15" r="2.2" fill="#FF7996" />
      <circle cx="30" cy="15" r="2.2" fill="#F7F4F5" />
    </svg>
  );
}

/* ============================================================================
 * 9. HOW IT WORKS STEP ARTWORK — Clean Architectural Micro-Scenes
 * ========================================================================== */
export function StepWorkflowArtwork({
  step,
  className,
}: {
  step: 'verify' | 'route' | 'request' | 'chat';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 94"
      fill="none"
      className={cn('h-[94px] w-full rounded-xl border border-[#30303A]/60', className)}
      style={{ backgroundColor: 'var(--ill-bg)' }}
      aria-hidden="true"
    >
      <rect width="200" height="94" rx="11" fill="var(--ill-bg)" />
      <g stroke="var(--ill-grid)" strokeWidth="0.6">
        <path d="M0 47H200M50 0V94M100 0V94M150 0V94" />
      </g>
      {step === 'verify' && (
        <>
          <rect x="34" y="16" width="112" height="60" rx="11" transform="rotate(-4.5 90 46)" fill="var(--ill-iso-left)" stroke="var(--ill-border)" />
          <rect x="44" y="18" width="114" height="60" rx="11" fill="var(--ill-card)" stroke="var(--ill-border)" />
          <path d="M44 29C44 22.9 48.9 18 55 18H147C153.1 18 158 22.9 158 29V31H44V29Z" fill="#F43F70" fillOpacity="0.16" />
          <rect x="54" y="38" width="24" height="30" rx="5" fill="var(--ill-bg-alt)" stroke="var(--ill-border)" />
          <circle cx="66" cy="49" r="4.5" fill="var(--ill-ink-soft)" />
          <path d="M58 64C58 58 61 56 66 56C71 56 74 58 74 64" fill="var(--ill-ink-soft)" />
          <rect x="86" y="40" width="14" height="10" rx="2" fill="var(--ill-chip)" fillOpacity="0.85" />
          <rect x="106" y="42" width="38" height="5" rx="2.5" fill="var(--ill-ink)" fillOpacity="0.85" />
          <rect x="86" y="57" width="44" height="4" rx="2" fill="var(--ill-muted)" fillOpacity="0.6" />
          <path d="M150 49L166 55V64C166 73 159 80 150 83C141 80 134 73 134 64V55L150 49Z" fill="#F43F70" stroke="var(--ill-bg)" strokeWidth="2.5" />
          <path d="M144 66L148 70L156 61" stroke="#F7F4F5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {step === 'route' && (
        <>
          <path d="M146 38V24H156V16C156 11 168 11 168 16V24H178V38Z" fill="var(--ill-stone-top)" stroke="var(--ill-stone-arch)" strokeWidth="0.9" />
          <path d="M24 72C68 32 122 68 172 28" stroke="#F43F70" strokeOpacity="0.2" strokeWidth="10" strokeLinecap="round" />
          <path d="M24 72C68 32 122 68 172 28" stroke="#F43F70" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M24 72C68 32 122 68 172 28" stroke="var(--ill-ink)" strokeWidth="1.2" strokeDasharray="4 6" className="animate-route-dash" />
          <circle cx="24" cy="72" r="5" fill="var(--ill-ink)" />
          <circle cx="172" cy="28" r="6" fill="#F43F70" stroke="var(--ill-card)" strokeWidth="1.8" />
          <g transform="translate(80, 38)">
            <rect width="38" height="19" rx="9" fill="var(--ill-car-top)" stroke="var(--ill-border)" />
            <rect x="11" y="4" width="17" height="8.5" rx="3" fill="var(--ill-car-glass)" />
            <circle cx="6" cy="9.5" r="2" fill="#F43F70" />
          </g>
        </>
      )}
      {step === 'request' && (
        <>
          <rect x="26" y="18" width="148" height="58" rx="16" fill="var(--ill-card)" stroke="var(--ill-border)" />
          <path d="M38 18H162" stroke="#F43F70" strokeOpacity="0.4" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${44 + i * 28}, 31)`}>
              <rect
                width="20"
                height="32"
                rx="7"
                fill={i < 3 ? '#F43F70' : 'var(--ill-bg-alt)'}
                fillOpacity={i < 3 ? 0.16 : 1}
                stroke={i < 3 ? '#F43F70' : 'var(--ill-border)'}
                strokeWidth="1.3"
              />
              <circle cx="10" cy="11" r="4" fill={i < 3 ? '#F43F70' : 'var(--ill-muted)'} fillOpacity={i < 3 ? 1 : 0.4} />
              <path d="M4 25C4 20 7 18 10 18C13 18 16 20 16 25" fill={i < 3 ? '#F43F70' : 'var(--ill-muted)'} fillOpacity={i < 3 ? 0.85 : 0.3} />
            </g>
          ))}
        </>
      )}
      {step === 'chat' && (
        <>
          <rect x="24" y="16" width="110" height="28" rx="13" fill="var(--ill-card)" stroke="var(--ill-border)" />
          <circle cx="38" cy="30" r="5" fill="var(--ill-ink-soft)" />
          <rect x="49" y="27" width="68" height="5" rx="2.5" fill="var(--ill-muted)" fillOpacity="0.65" />
          <rect x="68" y="50" width="108" height="28" rx="13" fill="#F43F70" />
          <circle cx="108" cy="64" r="3" fill="#F7F4F5" className="animate-typing-1" />
          <circle cx="122" cy="64" r="3" fill="#F7F4F5" className="animate-typing-2" />
          <circle cx="136" cy="64" r="3" fill="#F7F4F5" className="animate-typing-3" />
        </>
      )}
    </svg>
  );
}

/* ============================================================================
 * 10. LIVE ROUTE PREVIEW ARTWORK — Adaptive Architectural Route Preview
 * ========================================================================== */
export function LiveRoutePreviewArtwork({
  hasStart,
  hasDest,
  maxGroupSize,
  className,
}: {
  hasStart: boolean;
  hasDest: boolean;
  maxGroupSize: number;
  className?: string;
}) {
  const clampedSeats = Math.max(2, Math.min(8, maxGroupSize));
  return (
    <svg
      viewBox="0 0 320 144"
      fill="none"
      className={cn('w-full rounded-2xl border border-[#30303A]/75', className)}
      style={{ backgroundColor: 'var(--ill-bg)' }}
      aria-hidden="true"
    >
      <defs>
        <path id="post-preview-arc" d="M40 100C108 38 210 96 280 38" />
      </defs>
      <rect width="320" height="144" fill="var(--ill-bg)" />
      <g stroke="var(--ill-grid)" strokeWidth="0.9">
        <path d="M0 48H320M0 96H320M80 0V144M160 0V144M240 0V144" />
      </g>
      <path d="M22 108V88H30V80H48V88H56V108" fill="var(--ill-iso-left)" stroke="var(--ill-border)" strokeWidth="0.8" />
      <path d="M254 44V26H266V17H294V26H306V44" fill="var(--ill-stone-top)" stroke="var(--ill-stone-arch)" strokeOpacity="0.6" />

      <use
        href="#post-preview-arc"
        stroke="#F43F70"
        strokeOpacity={hasStart && hasDest ? 0.25 : 0.08}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <use
        href="#post-preview-arc"
        stroke={hasStart && hasDest ? '#F43F70' : 'var(--ill-border)'}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <use
        href="#post-preview-arc"
        stroke="var(--ill-ink)"
        strokeOpacity={hasStart && hasDest ? 0.85 : 0.25}
        strokeWidth="1.2"
        strokeDasharray="5 7"
        className="animate-route-dash"
      />

      {hasStart && hasDest && (
        <g>
          <animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto">
            <mpath href="#post-preview-arc" />
          </animateMotion>
          <rect x="-10" y="-5" width="20" height="10" rx="5" fill="var(--ill-car-top)" stroke="var(--ill-bg)" strokeWidth="1" />
          <rect x="-4" y="-3" width="8" height="6" rx="1.8" fill="var(--ill-car-glass)" />
        </g>
      )}

      <circle cx="40" cy="100" r="6" fill={hasStart ? 'var(--ill-ink)' : 'var(--ill-border)'} stroke="var(--ill-bg)" strokeWidth="2" />
      <circle cx="280" cy="38" r="7" fill={hasDest ? '#F43F70' : 'var(--ill-border)'} stroke="var(--ill-card)" strokeWidth="2" />

      <g transform="translate(20, 118)">
        {Array.from({ length: clampedSeats }).map((_, idx) => (
          <circle
            key={idx}
            cx={idx * 14}
            cy="6"
            r="4.2"
            fill={idx === 0 ? '#F43F70' : 'var(--ill-card)'}
            stroke={idx === 0 ? '#FF7996' : 'var(--ill-border)'}
            strokeWidth="1.3"
          />
        ))}
      </g>
    </svg>
  );
}

/* ============================================================================
 * 11. MESSAGES EMPTY ARTWORK — Connected Campus Member Boarding Cards
 * ========================================================================== */
export function MessagesEmptyArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-[#30303A]/75 bg-[#111114] p-1', className)}>
      <svg
        viewBox="0 0 260 140"
        fill="none"
        className="h-32 w-60 rounded-xl"
        style={{ backgroundColor: 'var(--ill-bg)' }}
        aria-hidden="true"
      >
        <rect width="260" height="140" fill="var(--ill-bg)" />
        <g stroke="var(--ill-grid)" strokeWidth="0.7">
          <path d="M0 70H260M65 0V140M130 0V140M195 0V140" />
        </g>
        <path
          d="M78 70C106 46 154 94 182 70"
          stroke="#F43F70"
          strokeWidth="2.6"
          strokeDasharray="4 6"
          className="animate-route-dash"
        />
        <rect x="20" y="38" width="62" height="64" rx="14" fill="var(--ill-card)" stroke="var(--ill-border)" strokeWidth="1.2" />
        <rect x="30" y="48" width="42" height="6" rx="3" fill="#F43F70" fillOpacity="0.2" />
        <circle cx="51" cy="68" r="8" fill="var(--ill-ink)" />
        <rect x="34" y="84" width="34" height="5" rx="2.5" fill="var(--ill-muted)" fillOpacity="0.6" />

        <rect x="178" y="38" width="62" height="64" rx="14" fill="var(--ill-card)" stroke="#F43F70" strokeOpacity="0.55" strokeWidth="1.2" />
        <rect x="188" y="48" width="42" height="6" rx="3" fill="#F43F70" fillOpacity="0.25" />
        <circle cx="209" cy="68" r="8" fill="#F43F70" />
        <rect x="192" y="84" width="34" height="5" rx="2.5" fill="var(--ill-pink)" fillOpacity="0.65" />

        <circle cx="130" cy="70" r="16" fill="#F43F70" fillOpacity="0.16" />
        <circle cx="123" cy="70" r="2.5" fill="var(--ill-pink)" className="animate-typing-1" />
        <circle cx="130" cy="70" r="2.5" fill="var(--ill-pink)" className="animate-typing-2" />
        <circle cx="137" cy="70" r="2.5" fill="var(--ill-pink)" className="animate-typing-3" />
      </svg>
    </div>
  );
}
