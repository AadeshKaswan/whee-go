import { cn } from '@/lib/utils';

export function HeroMobilityArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 680 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Nocturnal campus-to-city route visualization showing live shared ride corridor in Jaipur"
          className="aspect-[4/3] h-auto w-full bg-[#0B0B0E]"
        >
          <defs>
            <radialGradient id="hero-rad-1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(500 130) rotate(135) scale(380)">
              <stop stopColor="#F43F70" stopOpacity="0.22" />
              <stop offset="0.55" stopColor="#FF7996" stopOpacity="0.06" />
              <stop offset="1" stopColor="#0B0B0E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hero-rad-2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(140 380) rotate(45) scale(260)">
              <stop stopColor="#F43F70" stopOpacity="0.14" />
              <stop offset="1" stopColor="#0B0B0E" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-route-line" x1="110" y1="382" x2="565" y2="145" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7F4F5" />
              <stop offset="45%" stopColor="#FF7996" />
              <stop offset="100%" stopColor="#F43F70" />
            </linearGradient>
            <linearGradient id="car-shell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F7F4F5" />
              <stop offset="100%" stopColor="#B8B8C4" />
            </linearGradient>
            <filter id="rose-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Deep Obsidian Canvas */}
          <rect width="680" height="500" fill="#0B0B0E" />
          <rect width="680" height="500" fill="url(#hero-rad-1)" />
          <rect width="680" height="500" fill="url(#hero-rad-2)" />

          {/* Night Map Street Topology */}
          <g stroke="#1C1C22" strokeWidth="1.2">
            <path d="M-20 86H700M-20 172H700M-20 258H700M-20 344H700M-20 430H700" />
            <path d="M90 -20V520M210 -20V520M330 -20V520M450 -20V520M570 -20V520" />
          </g>
          <g stroke="#24242D" strokeWidth="5" strokeLinecap="round" opacity="0.65">
            <path d="M-10 410C150 370 250 300 390 290C510 282 590 215 700 185" />
            <path d="M165 -10C195 140 245 230 330 310C410 385 450 440 490 520" />
            <path d="M40 160C180 155 290 120 450 65" />
          </g>

          {/* Extruded Isometric Architectural Blocks */}
          <g fill="#121217" stroke="#262630" strokeWidth="1">
            <path d="M52 108L142 74L212 104L122 138L52 108Z" fill="#18181F" />
            <path d="M52 108L122 138V166L52 136V108Z" fill="#111115" />
            <path d="M122 138L212 104V132L122 166V138Z" fill="#14141A" />

            <path d="M462 72L566 36L636 68L532 104L462 72Z" fill="#18181F" />
            <path d="M462 72L532 104V138L462 106V72Z" fill="#111115" />
            <path d="M532 104L636 68V102L532 138V104Z" fill="#14141A" />

            <path d="M358 320L452 284L542 322L448 358L358 320Z" fill="#18181F" />
            <path d="M358 320L448 358V394L358 356V320Z" fill="#111115" />
            <path d="M448 358L542 322V358L448 394V358Z" fill="#14141A" />
          </g>

          {/* Radar Topographic Rings around Origin & Destination */}
          <circle cx="122" cy="382" r="56" stroke="#30303A" strokeOpacity="0.45" strokeDasharray="3 5" />
          <circle cx="122" cy="382" r="32" stroke="#F43F70" strokeOpacity="0.25" />
          <circle cx="548" cy="144" r="64" stroke="#F43F70" strokeOpacity="0.18" strokeDasharray="4 6" />
          <circle cx="548" cy="144" r="36" stroke="#F43F70" strokeOpacity="0.32" />

          {/* Glowing Transit Corridor Curve */}
          <path
            d="M122 382C195 362 232 252 332 246C422 240 462 172 548 144"
            stroke="#F43F70"
            strokeOpacity="0.26"
            strokeWidth="18"
            strokeLinecap="round"
            filter="url(#rose-glow)"
          />
          <path
            d="M122 382C195 362 232 252 332 246C422 240 462 172 548 144"
            stroke="url(#hero-route-line)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M122 382C195 362 232 252 332 246C422 240 462 172 548 144"
            stroke="#0B0B0E"
            strokeWidth="1.6"
            strokeDasharray="6 9"
            strokeLinecap="round"
            className="animate-route-dash"
          />

          {/* Sleek Isometric Vehicle on Route */}
          <g transform="translate(306, 206) rotate(-14)">
            <ellipse cx="46" cy="40" rx="44" ry="12" fill="#000000" fillOpacity="0.65" />
            <path d="M8 24C8 18 14 13 24 11L40 4C46 2 56 2 64 4L78 12C84 15 88 20 88 26V31C88 34 85 36 81 36H13C10 36 8 34 8 30V24Z" fill="url(#car-shell)" />
            <path d="M26 14L40 6H58L70 14H26Z" fill="#16161C" />
            {/* Rose Taillight & Headlight Beams */}
            <rect x="7" y="23" width="10" height="4" rx="2" fill="#F43F70" />
            <path d="M86 22L122 14V34L86 28Z" fill="#FF7996" fillOpacity="0.16" />
            <circle cx="24" cy="35" r="7" fill="#111114" stroke="#30303A" strokeWidth="2" />
            <circle cx="71" cy="35" r="7" fill="#111114" stroke="#30303A" strokeWidth="2" />
          </g>

          {/* Origin Marker & Pill */}
          <circle cx="122" cy="382" r="10" fill="#F7F4F5" stroke="#0B0B0E" strokeWidth="3.5" />
          <g transform="translate(56, 314)">
            <rect width="136" height="34" rx="17" fill="#16161B" stroke="#30303A" />
            <circle cx="18" cy="17" r="4" fill="#F7F4F5" />
            <text x="30" y="21" fill="#F7F4F5" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11.5" fontWeight="600">
              JECRC Gate 1
            </text>
          </g>

          {/* Destination Marker & Pill */}
          <circle cx="548" cy="144" r="11" fill="#F43F70" stroke="#F7F4F5" strokeWidth="3" filter="url(#rose-glow)" />
          <g transform="translate(466, 86)">
            <rect width="146" height="34" rx="17" fill="#16161B" stroke="#F43F70" strokeOpacity="0.45" />
            <circle cx="18" cy="17" r="4" fill="#F43F70" />
            <text x="30" y="21" fill="#F7F4F5" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11.5" fontWeight="600">
              Jaipur Station
            </text>
          </g>

          {/* Live Peer Connection Telemetry Chip */}
          <g transform="translate(42, 42)">
            <rect width="206" height="58" rx="16" fill="#16161B" fillOpacity="0.92" stroke="#30303A" />
            <circle cx="28" cy="29" r="11" fill="#F43F70" fillOpacity="0.18" />
            <circle cx="28" cy="29" r="4.5" fill="#F43F70" />
            <text x="48" y="26" fill="#F7F4F5" fontFamily="Outfit, sans-serif" fontSize="12.5" fontWeight="700">
              3 Verified Peers Nearby
            </text>
            <text x="48" y="43" fill="#8E8E9B" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="10.5">
              Sitapura → City Corridor
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function CampusGroupArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 800 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Nocturnal campus mobility network connecting students and faculty across Jaipur corridors"
          className="aspect-[16/9] h-auto w-full bg-[#0B0B0E]"
        >
          <defs>
            <radialGradient id="comm-rad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(400 225) rotate(90) scale(240 380)">
              <stop stopColor="#F43F70" stopOpacity="0.2" />
              <stop offset="1" stopColor="#0B0B0E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="450" fill="#0B0B0E" />
          <rect width="800" height="450" fill="url(#comm-rad)" />

          {/* Architectural Horizon Silhouettes */}
          <g fill="#121217" stroke="#262630" strokeWidth="1.2">
            <rect x="44" y="138" width="126" height="190" rx="10" />
            <rect x="190" y="96" width="150" height="232" rx="10" />
            <path d="M235 96C235 72 295 72 295 96" fill="#16161C" />
            <rect x="470" y="114" width="136" height="214" rx="10" />
            <rect x="626" y="152" width="130" height="176" rx="10" />
          </g>

          {/* Subtle Architectural Window Highlights */}
          <g fill="#FF7996" fillOpacity="0.32">
            <rect x="220" y="134" width="14" height="20" rx="3" />
            <rect x="258" y="134" width="14" height="20" rx="3" />
            <rect x="296" y="134" width="14" height="20" rx="3" />
            <rect x="502" y="152" width="18" height="10" rx="2" />
            <rect x="536" y="152" width="18" height="10" rx="2" />
          </g>

          {/* Elevated Mesh Network Arcs Connecting Peers */}
          <path d="M160 280C260 190 360 190 420 240C490 295 575 265 655 210" stroke="#F43F70" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M160 280C260 190 360 190 420 240C490 295 575 265 655 210" stroke="#F7F4F5" strokeWidth="1.5" strokeDasharray="5 8" className="animate-route-dash" />
          <path d="M230 330C330 295 450 265 565 320" stroke="#30303A" strokeWidth="2.5" strokeDasharray="4 6" />

          {/* Peer Avatar Nodes on Network */}
          {[
            { cx: 160, cy: 280, label: 'A', fill: '#F43F70' },
            { cx: 325, cy: 210, label: 'M', fill: '#1C1C22' },
            { cx: 455, cy: 262, label: 'K', fill: '#1C1C22' },
            { cx: 655, cy: 210, label: 'R', fill: '#F43F70' },
          ].map((node, i) => (
            <g key={i} transform={`translate(${node.cx}, ${node.cy})`}>
              <circle r="24" fill="#F43F70" fillOpacity="0.14" />
              <circle r="17" fill={node.fill} stroke="#30303A" strokeWidth="2" />
              <text y="4.5" textAnchor="middle" fill="#F7F4F5" fontFamily="Outfit, sans-serif" fontSize="13" fontWeight="700">
                {node.label}
              </text>
            </g>
          ))}

          {/* Ground Horizon Bar */}
          <rect x="0" y="348" width="800" height="102" fill="#0E0E12" />
          <line x1="0" y1="348" x2="800" y2="348" stroke="#30303A" strokeOpacity="0.6" />
          <g transform="translate(290, 376)">
            <rect width="220" height="38" rx="19" fill="#16161B" stroke="#30303A" />
            <circle cx="22" cy="19" r="5" fill="#F43F70" />
            <text x="38" y="23" fill="#F7F4F5" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="12" fontWeight="600">
              Verified JECRC Network
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function JaipurCorridorsArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 800 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Dark architectural corridor map connecting JECRC campus, airport, old city, and railway station"
          className="aspect-[16/9] h-auto w-full bg-[#0B0B0E]"
        >
          <defs>
            <linearGradient id="iso-corridor" x1="110" y1="265" x2="690" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7F4F5" />
              <stop offset="45%" stopColor="#F43F70" />
              <stop offset="100%" stopColor="#FF7996" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="#0B0B0E" />

          {/* Fine Isometric Map Grid */}
          <g stroke="#1C1C22" strokeWidth="1.1">
            <path d="M0 90L800 330M0 190L800 430M120 0L800 204M0 290L530 450" />
            <path d="M800 90L0 330M800 190L0 430M680 0L0 204M800 290L270 450" />
          </g>

          {/* Extruded City District Blocks */}
          <g fill="#121217" stroke="#24242D" strokeWidth="1">
            <polygon points="74,235 130,206 186,235 130,264" fill="#18181F" />
            <polygon points="256,126 322,94 388,126 322,158" fill="#18181F" />
            <polygon points="454,114 522,80 590,114 522,148" fill="#18181F" />
            <polygon points="622,226 688,194 754,226 688,258" fill="#18181F" />
          </g>

          {/* Subtle Landmark Symbols */}
          <path d="M114 236V218H146V236" stroke="#F7F4F5" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
          <path d="M300 128L322 114L344 128" stroke="#FF7996" strokeWidth="2" strokeLinecap="round" />
          <path d="M496 118C496 98 548 98 548 118" stroke="#F43F70" strokeWidth="2.2" />
          <rect x="676" y="206" width="24" height="32" rx="4" stroke="#F7F4F5" strokeOpacity="0.85" strokeWidth="1.8" />

          {/* Glowing Expressway Ribbon */}
          <path
            d="M130 278C218 332 268 188 334 176C414 162 448 264 522 248C594 232 630 286 688 274"
            stroke="#F43F70"
            strokeOpacity="0.22"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M130 278C218 332 268 188 334 176C414 162 448 264 522 248C594 232 630 286 688 274"
            stroke="url(#iso-corridor)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M130 278C218 332 268 188 334 176C414 162 448 264 522 248C594 232 630 286 688 274"
            stroke="#0B0B0E"
            strokeWidth="1.8"
            strokeDasharray="7 9"
            strokeLinecap="round"
            className="animate-route-dash"
          />

          {/* Shared Car Beacon */}
          <g transform="translate(476, 230)">
            <rect width="42" height="22" rx="11" fill="#F7F4F5" />
            <rect x="11" y="4.5" width="20" height="7" rx="3.5" fill="#16161B" />
            <circle cx="6.5" cy="11" r="2.5" fill="#F43F70" />
          </g>

          {/* Corridor Pins */}
          {[
            { x: 130, y: 278, fill: '#F7F4F5' },
            { x: 334, y: 176, fill: '#F43F70' },
            { x: 522, y: 248, fill: '#FF7996' },
            { x: 688, y: 274, fill: '#F43F70' },
          ].map((pin, idx) => (
            <g key={idx}>
              <circle cx={pin.x} cy={pin.y} r="16" fill={pin.fill} fillOpacity="0.16" />
              <circle cx={pin.x} cy={pin.y} r="7.5" fill={pin.fill} stroke="#0B0B0E" strokeWidth="2.5" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export function PickupBayArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-[20px] border border-[#30303A]/70 bg-[#111114] p-1', className)}>
      <svg
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Dark minimalist pickup bay with sleek car silhouette and glowing rose pin"
        className="aspect-[4/3] h-auto w-full rounded-[16px] bg-[#0B0B0E]"
      >
        <defs>
          <radialGradient id="bay-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(260 155) rotate(90) scale(110)">
            <stop stopColor="#F43F70" stopOpacity="0.22" />
            <stop offset="1" stopColor="#0B0B0E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="#0B0B0E" />
        <rect width="400" height="300" fill="url(#bay-glow)" />

        <ellipse cx="200" cy="218" rx="146" ry="42" fill="#131318" stroke="#262630" strokeWidth="1.2" />

        {/* Sleek Canopy Shelter */}
        <path d="M88 122L200 76L312 122L200 164L88 122Z" fill="#1A1A21" stroke="#30303A" strokeWidth="1.4" />
        <path d="M114 134L200 166L286 134" stroke="#F43F70" strokeOpacity="0.55" strokeWidth="2" />
        <line x1="126" y1="136" x2="126" y2="206" stroke="#2A2A34" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="274" y1="136" x2="274" y2="206" stroke="#2A2A34" strokeWidth="4.5" strokeLinecap="round" />

        {/* Sleek Car */}
        <g transform="translate(114, 168)">
          <rect x="0" y="16" width="114" height="34" rx="13" fill="#F7F4F5" />
          <path d="M22 16L37 3H77L92 16H22Z" fill="#16161B" stroke="#F7F4F5" strokeWidth="1.8" />
          <rect x="6" y="27" width="14" height="4.5" rx="2.25" fill="#F43F70" />
          <circle cx="25" cy="50" r="10" fill="#0B0B0E" stroke="#30303A" strokeWidth="2.5" />
          <circle cx="89" cy="50" r="10" fill="#0B0B0E" stroke="#30303A" strokeWidth="2.5" />
        </g>

        {/* Glowing Map Pin */}
        <g transform="translate(264, 134)">
          <path d="M22 66C35 50 44 37 44 24C44 11.8 34.1 2 22 2C9.9 2 0 11.8 0 24C0 37 9 50 22 66Z" fill="#F43F70" />
          <circle cx="22" cy="24" r="8" fill="#F7F4F5" />
        </g>

        {/* Minimal Frosted Chat Pills */}
        <rect x="66" y="54" width="76" height="28" rx="14" fill="#16161B" stroke="#30303A" />
        <line x1="82" y1="68" x2="126" y2="68" stroke="#9E9EA9" strokeWidth="2.6" strokeLinecap="round" />

        <rect x="248" y="42" width="84" height="28" rx="14" fill="#F43F70" />
        <line x1="266" y1="56" x2="314" y2="56" stroke="#F7F4F5" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function WelcomeTravelerArtwork({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'hidden overflow-hidden rounded-2xl border border-[#30303A]/70 bg-[#111114] p-1 shadow-card sm:block',
        className
      )}
    >
      <svg viewBox="0 0 180 112" fill="none" className="h-24 w-40 rounded-xl bg-[#0B0B0E]" aria-hidden="true">
        <path d="M18 88C60 44 118 88 162 28" stroke="#F43F70" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M18 88C60 44 118 88 162 28" stroke="#F7F4F5" strokeWidth="1.4" strokeDasharray="4 6" strokeLinecap="round" />
        <circle cx="18" cy="88" r="5.5" fill="#F7F4F5" />
        <circle cx="162" cy="28" r="6.5" fill="#F43F70" stroke="#F7F4F5" strokeWidth="2" />
        <rect x="68" y="42" width="44" height="22" rx="10" fill="#16161B" stroke="#30303A" />
        <circle cx="90" cy="53" r="4" fill="#FF7996" />
      </svg>
    </div>
  );
}

export function EmptyRouteArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-[#30303A]/70 bg-[#111114] p-1 shadow-sm', className)}>
      <svg viewBox="0 0 220 130" fill="none" className="h-28 w-44 rounded-xl bg-[#0B0B0E]" aria-hidden="true">
        <rect width="220" height="130" fill="#0B0B0E" />
        <path d="M0 95C70 72 150 72 220 95V130H0V95Z" fill="#14141A" />
        <path d="M36 122C84 94 134 78 166 48" stroke="#F43F70" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="66" cy="96" r="10" fill="#F7F4F5" />
        <circle cx="66" cy="96" r="4" fill="#0B0B0E" />
        <circle cx="164" cy="48" r="9" fill="#F43F70" stroke="#F7F4F5" strokeWidth="2" />
      </svg>
    </div>
  );
}

export function IdCardVerifyArtwork({ className }: { className?: string }) {
  return (
    <div className={cn('double-bezel', className)}>
      <div className="double-bezel-inner overflow-hidden">
        <svg
          viewBox="0 0 400 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Dark smoked-glass campus ID pass with sculpted rose verified shield badge"
          className="aspect-[4/3] h-auto w-full max-w-[340px] bg-[#0B0B0E]"
        >
          <defs>
            <radialGradient id="id-rad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(260 155) rotate(90) scale(135)">
              <stop stopColor="#F43F70" stopOpacity="0.25" />
              <stop offset="1" stopColor="#0B0B0E" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="glass-pass" x1="82" y1="72" x2="318" y2="228" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#262630" />
              <stop offset="100%" stopColor="#14141A" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="#0B0B0E" />
          <rect width="400" height="300" fill="url(#id-rad)" />

          {/* Back Layer Card */}
          <rect x="64" y="64" width="232" height="156" rx="22" transform="rotate(-7 180 142)" fill="#16161B" stroke="#282832" strokeWidth="1.5" />

          {/* Smoked Glass Front ID Pass */}
          <rect x="82" y="72" width="236" height="156" rx="22" fill="url(#glass-pass)" stroke="#F7F4F5" strokeOpacity="0.16" strokeWidth="1.3" />
          <path d="M104 72H296" stroke="#F43F70" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />

          <circle cx="144" cy="148" r="32" fill="#0B0B0E" stroke="#30303A" strokeWidth="1.5" />
          <circle cx="144" cy="139" r="10" fill="#F7F4F5" fillOpacity="0.9" />
          <path d="M126 168C126 157 134 152 144 152C154 152 162 157 162 168" fill="#F7F4F5" fillOpacity="0.9" />

          <rect x="194" y="124" width="92" height="10" rx="5" fill="#F7F4F5" fillOpacity="0.88" />
          <rect x="194" y="144" width="66" height="8" rx="4" fill="#8E8E9B" fillOpacity="0.6" />
          <rect x="194" y="162" width="78" height="8" rx="4" fill="#30303A" />

          {/* Rose Verified Shield */}
          <g transform="translate(274, 162)">
            <path d="M32 4L60 15V34C60 51 48 64 32 70C16 64 4 51 4 34V15L32 4Z" fill="#F43F70" stroke="#0B0B0E" strokeWidth="3" />
            <path d="M21 37L29 45L44 28" stroke="#F7F4F5" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export function JourneyCompletedArtwork({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 56" fill="none" className={cn('h-10 w-16 shrink-0', className)} aria-hidden="true">
      <rect width="96" height="56" rx="12" fill="#0B0B0E" stroke="#30303A" />
      <path d="M14 38C34 18 58 38 82 18" stroke="#F43F70" strokeWidth="3" strokeLinecap="round" />
      <circle cx="14" cy="38" r="4" fill="#F7F4F5" />
      <circle cx="82" cy="18" r="4.5" fill="#FF7996" />
      <circle cx="48" cy="28" r="10" fill="#F43F70" />
      <path d="M44 28.5L46.8 31.3L52.5 25.5" stroke="#F7F4F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AssistantMascotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn('h-8 w-8', className)} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#F43F70" />
      <path d="M10 15L15.5 27L20 17L24.5 27L30 15" stroke="#F7F4F5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="15" r="2.2" fill="#FF7996" />
      <circle cx="30" cy="15" r="2.2" fill="#F7F4F5" />
    </svg>
  );
}
