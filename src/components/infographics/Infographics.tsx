import { useState } from 'react';
import { cn } from '@/lib/utils';
import { StepWorkflowArtwork } from '@/components/illustrations/Illustrations';
import type { RideStatus, VerificationStatus } from '@/types/domain';

/* ============================================================================
 * INFOGRAPHIC A — How Whee-Go Works (4-Stage Illustrated Flow)
 * ========================================================================== */
const HOW_STEPS = [
  {
    num: '01',
    art: 'verify' as const,
    title: 'Verify campus ID',
    desc: 'Upload your JECRC student or faculty ID once.',
    accent: 'bg-[#F43F70]/14 text-[#FF7996]',
  },
  {
    num: '02',
    art: 'route' as const,
    title: 'Pick a route',
    desc: 'Browse live rides or post your departure in IST.',
    accent: 'bg-[#22222A] text-[#F7F4F5]',
  },
  {
    num: '03',
    art: 'request' as const,
    title: 'Request a seat',
    desc: 'Send an interest request within group capacity.',
    accent: 'bg-[#F43F70]/14 text-[#FF7996]',
  },
  {
    num: '04',
    art: 'chat' as const,
    title: 'Chat and meet',
    desc: 'Agree on your pickup spot in private 1:1 chat.',
    accent: 'bg-[#F43F70] text-[#F7F4F5]',
  },
];

export function HowItWorksInfographic() {
  return (
    <div className="relative">
      <svg
        viewBox="0 0 1100 44"
        fill="none"
        className="mb-4 hidden w-full lg:block"
        aria-hidden="true"
      >
        <path
          id="how-connector-curve"
          d="M90 22C240 8 340 36 540 22C740 8 850 36 1010 22"
          stroke="#F43F70"
          strokeOpacity="0.4"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <circle r="4.5" fill="#FF7996">
          <animateMotion dur="5s" repeatCount="indefinite">
            <mpath href="#how-connector-curve" />
          </animateMotion>
        </circle>
        <circle cx="90" cy="22" r="5.5" fill="#F43F70" />
        <circle cx="395" cy="24" r="5.5" fill="#FF7996" />
        <circle cx="705" cy="20" r="5.5" fill="#F7F4F5" />
        <circle cx="1010" cy="22" r="5.5" fill="#F43F70" />
      </svg>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_STEPS.map((s) => (
          <div
            key={s.num}
            className="group flex flex-col justify-between rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F43F70]/45"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className={cn('rounded-full px-3 py-1 font-heading text-xs font-semibold', s.accent)}>
                  {s.num}
                </span>
                <span className="h-2 w-2 rounded-full bg-[#F43F70]/60 transition-transform group-hover:scale-125" aria-hidden="true" />
              </div>
              <StepWorkflowArtwork step={s.art} className="mb-3.5" />
              <h3 className="font-heading text-lg font-bold tracking-tight text-[#F7F4F5]">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#8E8E9B]">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC B — Connection Lifecycle Strip
 * ========================================================================== */
export function MatchingProcessDiagram() {
  const nodes = [
    { step: '1', label: 'Post journey', detail: 'Route, IST time & seats', badge: 'bg-[#F43F70]/14 text-[#FF7996]' },
    { step: '2', label: 'Discover route', detail: 'Search by landmark', badge: 'bg-[#22222A] text-[#F7F4F5]' },
    { step: '3', label: 'Send interest', detail: 'One-tap join request', badge: 'bg-[#F43F70]/14 text-[#FF7996]' },
    { step: '4', label: 'Creator accepts', detail: 'Atomic seat check', badge: 'bg-[#22222A] text-[#F7F4F5]' },
    { step: '5', label: 'Private chat opens', detail: '1:1 pickup sync', badge: 'bg-[#F43F70] text-[#F7F4F5]' },
    { step: '6', label: 'Travel together', detail: 'Peer-arranged ride', badge: 'bg-[#F7F4F5] text-[#0B0B0E]' },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      {nodes.map((n, idx) => (
        <div
          key={n.step}
          className="flex flex-col justify-between rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-4 shadow-card"
        >
          <span className={cn('w-fit rounded-full px-2.5 py-0.5 font-heading text-[11px] font-bold', n.badge)}>
            0{n.step}
          </span>
          <div className="mt-3">
            <p className="font-heading text-sm font-bold leading-snug text-[#F7F4F5]">{n.label}</p>
            <p className="mt-1 text-xs text-[#8E8E9B]">{n.detail}</p>
          </div>
          {idx < nodes.length - 1 && (
            <span aria-hidden="true" className="mt-3 hidden text-xs font-semibold text-[#FF7996] lg:block">
              Next →
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC C — Journey Lifecycle Progress Graphic
 * ========================================================================== */
export function JourneyLifecycleGraphic({
  status,
  hasInterest,
  hasAccepted,
}: {
  status: RideStatus;
  hasInterest?: boolean;
  hasAccepted?: boolean;
}) {
  if (status === 'CANCELLED' || status === 'EXPIRED') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#F43F70]/30 bg-[#F43F70]/10 px-3 py-2 text-xs font-semibold text-[#FF7996]">
        <span className="h-2.5 w-2.5 rounded-full bg-[#F43F70]" />
        <span>Lifecycle closed: {status}</span>
      </div>
    );
  }

  const stages = [
    { label: 'CREATED', done: true },
    { label: 'INTEREST', done: Boolean(hasInterest || hasAccepted || status === 'COMPLETED') },
    { label: 'ACCEPTED', done: Boolean(hasAccepted || status === 'FULL' || status === 'COMPLETED') },
    { label: 'COMPLETED', done: status === 'COMPLETED' },
  ];

  return (
    <div className="rounded-xl border border-[#30303A]/75 bg-[#0B0B0E] p-3">
      <div className="flex items-center justify-between gap-1">
        {stages.map((st, idx) => (
          <div key={st.label} className="flex flex-1 items-center">
            <div className="flex flex-col items-center text-center">
              <span
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold',
                  st.done
                    ? 'bg-[#F43F70] text-[#F7F4F5]'
                    : 'border border-[#30303A] bg-[#16161B] text-[#8E8E9B]'
                )}
              >
                {idx + 1}
              </span>
              <span
                className={cn(
                  'mt-1 text-[9px] font-bold tracking-wider',
                  st.done ? 'text-[#F7F4F5]' : 'text-[#8E8E9B]'
                )}
              >
                {st.label}
              </span>
            </div>
            {idx < stages.length - 1 && (
              <div
                className={cn(
                  'mx-1 mb-4 h-0.5 flex-1 rounded',
                  stages[idx + 1].done ? 'bg-[#F43F70]' : 'bg-[#30303A]/70'
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC D — Trust & Verification Workflow
 * ========================================================================== */
export function TrustVerificationDiagram({ currentStatus }: { currentStatus?: VerificationStatus }) {
  const steps = [
    { key: 'REG', title: 'Register', desc: 'Student or faculty account', active: true },
    { key: 'ID', title: 'Upload ID', desc: 'Private university ID photo', active: true },
    {
      key: 'REV',
      title: 'Admin Review',
      desc: 'Manual verification check',
      active: currentStatus !== undefined,
    },
    {
      key: 'VER',
      title: 'Verified',
      desc: 'Unlock posting & chat',
      active: currentStatus === 'VERIFIED',
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-4">
      {steps.map((s, i) => (
        <div
          key={s.key}
          className={cn(
            'rounded-2xl border p-4 transition-all',
            s.active
              ? 'border-[#F43F70]/35 bg-[#16161B] shadow-card'
              : 'border-[#30303A]/75 bg-[#111114] text-[#8E8E9B]'
          )}
        >
          <span
            className={cn(
              'inline-flex h-6 w-6 items-center justify-center rounded-full font-heading text-xs font-bold',
              s.active ? 'bg-[#F43F70] text-[#F7F4F5]' : 'bg-[#22222A] text-[#8E8E9B]'
            )}
          >
            {i + 1}
          </span>
          <p className="mt-2.5 font-heading text-sm font-bold text-[#F7F4F5]">{s.title}</p>
          <p className="mt-0.5 text-xs text-[#8E8E9B]">{s.desc}</p>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC E — Group Capacity Visualizer (Real Seat Positions)
 * ========================================================================== */
export function GroupCapacityGraphic({
  occupied,
  maxGroupSize,
  compact = false,
}: {
  occupied: number;
  maxGroupSize: number;
  compact?: boolean;
}) {
  const safeMax = Math.max(2, Math.min(12, maxGroupSize));
  const safeOccupied = Math.min(safeMax, Math.max(1, occupied));
  const openSeats = Math.max(0, safeMax - safeOccupied);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#8E8E9B]">Seats filled</span>
        <span className="font-heading font-semibold tabular-nums text-[#F7F4F5]">
          {safeOccupied} / {safeMax} {openSeats > 0 ? `(${openSeats} open)` : '(Full)'}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5" aria-label={`${safeOccupied} of ${safeMax} positions occupied`}>
        {Array.from({ length: safeMax }, (_, i) => {
          const isCreator = i === 0;
          const isFilled = i < safeOccupied;
          return (
            <div
              key={i}
              title={isCreator ? 'Organizer' : isFilled ? 'Joined member' : 'Open seat'}
              className={cn(
                'flex items-center justify-center rounded-lg transition-colors',
                compact ? 'h-6 w-6' : 'h-7 w-7',
                isCreator
                  ? 'bg-[#F7F4F5] text-[#0B0B0E]'
                  : isFilled
                    ? 'bg-[#F43F70] text-[#F7F4F5]'
                    : 'border border-dashed border-[#30303A] bg-[#0B0B0E] text-[#8E8E9B]'
              )}
            >
              <span className="text-[10px] font-bold">{isCreator ? '★' : isFilled ? '✓' : '+'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC F — Personal Journey Activity Timeline
 * ========================================================================== */
export function PersonalActivityTimeline({
  postedCount,
  pendingCount,
  acceptedCount,
  upcomingCount,
  completedCount,
}: {
  postedCount: number;
  pendingCount: number;
  acceptedCount: number;
  upcomingCount: number;
  completedCount: number;
}) {
  const milestones = [
    { label: 'Rides Posted', count: postedCount, dot: 'bg-[#F43F70]' },
    { label: 'Pending Requests', count: pendingCount, dot: 'bg-[#FF7996]' },
    { label: 'Accepted Peers', count: acceptedCount, dot: 'bg-[#F7F4F5]' },
    { label: 'Upcoming Trips', count: upcomingCount, dot: 'bg-[#F43F70]' },
    { label: 'Completed', count: completedCount, dot: 'bg-[#30303A]' },
  ];

  return (
    <div className="space-y-2.5">
      {milestones.map((m, idx) => (
        <div key={m.label} className="flex items-center gap-3">
          <div className="relative flex flex-col items-center">
            <span className={cn('h-3 w-3 rounded-full', m.dot)} />
            {idx < milestones.length - 1 && <span className="mt-1 h-4 w-0.5 bg-[#30303A]/70" />}
          </div>
          <div className="flex flex-1 items-center justify-between rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] px-3 py-2 text-xs">
            <span className="font-medium text-[#F7F4F5]">{m.label}</span>
            <span className="font-heading font-bold tabular-nums text-[#FF7996]">{m.count}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC G — Interactive Night Jaipur Corridor Showcase
 * ========================================================================== */
const SCHEMATIC_NODES = [
  { id: 'jecrc', label: 'JECRC University', shortLabel: 'JECRC', x: 96, y: 175, labelPos: 'bottom' as const, sample: 'Campus Main Gate Hub', eta: 'Origin', mode: 'All rides', color: 'var(--ill-ink)' },
  { id: 'airport', label: 'Jaipur Airport', shortLabel: 'Airport', x: 280, y: 235, labelPos: 'bottom' as const, sample: 'Sanganer Terminal Corridor', eta: '~25 min', mode: 'Cab / Auto', color: '#FF7996' },
  { id: 'station', label: 'Jaipur Railway Station', shortLabel: 'Railway Stn', x: 470, y: 112, labelPos: 'top' as const, sample: 'Central Rail & Metro Link', eta: '~40 min', mode: 'Cab / Carpool', color: '#F43F70' },
  { id: 'sindhi', label: 'Sindhi Camp Bus Stand', shortLabel: 'Sindhi Camp', x: 640, y: 215, labelPos: 'bottom' as const, sample: 'Intercity Express Hub', eta: '~45 min', mode: 'Shared Cab', color: '#FF7996' },
  { id: 'hawa', label: 'Hawa Mahal / Old City', shortLabel: 'Old City', x: 780, y: 105, labelPos: 'top' as const, sample: 'Walled City Heritage Corridor', eta: '~42 min', mode: 'Auto / Cab', color: '#F43F70' },
];

export function SchematicJaipurRouteMap({
  onSelectDestination,
}: {
  onSelectDestination?: (dest: string) => void;
}) {
  const [activeId, setActiveId] = useState('station');
  const activeNode = SCHEMATIC_NODES.find((n) => n.id === activeId) ?? SCHEMATIC_NODES[2];

  return (
    <div className="double-bezel">
      <div className="double-bezel-inner p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#F43F70]/12 px-3 py-1 font-heading text-xs font-semibold text-[#FF7996]">
            Interactive Corridor Preview
          </span>
          <span className="text-xs text-[#8E8E9B]">
            Tap any landmark node to inspect the route
          </span>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <svg
              viewBox="0 0 880 320"
              fill="none"
              className="h-auto w-full rounded-2xl border border-[#30303A]/70 p-2"
              style={{ backgroundColor: 'var(--ill-bg)' }}
            >
              <defs>
                <path
                  id="schematic-corridor-path"
                  d="M96 175C165 225 220 240 280 235C360 228 400 130 470 112C545 96 585 215 640 215C700 215 735 125 780 105"
                />
              </defs>

              <g stroke="var(--ill-grid)">
                <line x1="0" y1="78" x2="880" y2="78" />
                <line x1="0" y1="156" x2="880" y2="156" />
                <line x1="0" y1="234" x2="880" y2="234" />
                <line x1="220" y1="0" x2="220" y2="320" />
                <line x1="440" y1="0" x2="440" y2="320" />
                <line x1="660" y1="0" x2="660" y2="320" />
              </g>

              {/* Topographic Concentric Origin & Landmark Halos */}
              <circle cx="96" cy="175" r="46" stroke="var(--ill-border)" strokeOpacity="0.45" strokeDasharray="3 5" />
              <circle cx="780" cy="105" r="48" stroke="#F43F70" strokeOpacity="0.2" strokeDasharray="3 5" />

              {/* Architectural Monument Silhouettes Positioned Opposite Each Hub's Label */}
              {/* JECRC Gate & Dome above (96, 175) — label is bottom */}
              <path d="M74 156V138H86V128H106V138H118V156Z" fill="var(--ill-iso-left)" stroke="var(--ill-border)" strokeWidth="0.9" />
              <line x1="68" y1="156" x2="124" y2="156" stroke="var(--ill-border)" strokeWidth="1" />

              {/* Airport Wing & Control Tower above (280, 235) — label is bottom */}
              <path d="M254 216L280 202L306 216Z" fill="var(--ill-card-2)" stroke="var(--ill-border)" strokeWidth="0.9" />
              <line x1="250" y1="216" x2="310" y2="216" stroke="var(--ill-border)" strokeWidth="1" />

              {/* Railway Station Clock Pavilion below (470, 112) — label is top */}
              <path d="M446 164V142H460V132H480V142H494V164Z" fill="var(--ill-stone-top)" stroke="var(--ill-stone-arch)" strokeWidth="0.9" />
              <circle cx="470" cy="144" r="4" fill="var(--ill-card)" stroke="#F43F70" strokeWidth="1" />

              {/* Sindhi Camp Bus Bays above (640, 215) — label is bottom */}
              <path d="M618 196V180H662V196Z" fill="var(--ill-card-2)" stroke="var(--ill-border)" strokeWidth="0.9" />
              <line x1="614" y1="196" x2="666" y2="196" stroke="var(--ill-border)" strokeWidth="1" />

              {/* Hawa Mahal Jharokha Silhouette below (780, 105) — label is top */}
              <path d="M756 162V144H768V134C768 128 792 128 792 134V144H804V162Z" fill="var(--ill-stone-top)" stroke="var(--ill-stone-arch)" strokeWidth="0.9" />

              <use
                href="#schematic-corridor-path"
                stroke="#F43F70"
                strokeOpacity="0.18"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <use
                href="#schematic-corridor-path"
                stroke="#F43F70"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <use
                href="#schematic-corridor-path"
                stroke="var(--ill-ink)"
                strokeWidth="1.8"
                strokeDasharray="8 10"
                strokeLinecap="round"
                className="animate-route-dash"
              />

              {/* Live Moving Telemetry Probe */}
              <g>
                <animateMotion dur="7s" repeatCount="indefinite" rotate="auto">
                  <mpath href="#schematic-corridor-path" />
                </animateMotion>
                <rect x="-12" y="-6" width="24" height="12" rx="6" fill="var(--ill-car-top)" stroke="var(--ill-bg)" strokeWidth="1.2" />
                <rect x="-4" y="-3.5" width="9" height="7" rx="2" fill="var(--ill-car-glass)" />
                <circle cx="-8" cy="0" r="1.8" fill="#F43F70" />
              </g>

              {SCHEMATIC_NODES.map((node) => {
                const isSelected = node.id === activeId;
                return (
                  <g
                    key={node.id}
                    className="cursor-pointer"
                    onClick={() => {
                      setActiveId(node.id);
                      if (node.id !== 'jecrc') onSelectDestination?.(node.label);
                    }}
                  >
                    {isSelected && (
                      <circle cx={node.x} cy={node.y} r="22" fill="#F43F70" fillOpacity="0.22">
                        <animate attributeName="r" values="18;26;18" dur="2.6s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 13 : 10}
                      fill={isSelected ? '#F43F70' : node.color}
                      stroke="var(--ill-bg)"
                      strokeWidth="3.5"
                    />
                    <text
                      x={node.x}
                      y={node.labelPos === 'top' ? node.y - 24 : node.y + 32}
                      textAnchor="middle"
                      fill="var(--ill-ink)"
                      fontFamily="Outfit, sans-serif"
                      fontSize="13.5"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#30303A]/75 bg-[#0B0B0E] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#FF7996]">Corridor Focus</span>
                <span className="rounded-full bg-[#F43F70]/14 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF7996]">
                  {activeNode.eta}
                </span>
              </div>
              <h3 className="mt-2 font-heading text-xl font-bold text-[#F7F4F5]">{activeNode.label}</h3>
              <p className="mt-1 text-xs text-[#8E8E9B]">{activeNode.sample}</p>
              <p className="mt-2 inline-block rounded-lg border border-[#30303A]/70 bg-[#16161B] px-2.5 py-1 text-[11px] font-semibold text-[#F7F4F5]">
                Typical mode: {activeNode.mode}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {SCHEMATIC_NODES.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setActiveId(n.id);
                      if (n.id !== 'jecrc') onSelectDestination?.(n.label);
                    }}
                    className={cn(
                      'rounded-full px-3 py-1 text-[11px] font-semibold transition-colors',
                      activeId === n.id
                        ? 'bg-[#F43F70] text-[#F7F4F5]'
                        : 'border border-[#30303A]/80 bg-[#16161B] text-[#8E8E9B] hover:text-[#F7F4F5]'
                    )}
                  >
                    {n.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * INFOGRAPHIC H — Notification Workflow Diagram
 * ========================================================================== */
export function NotificationWorkflowDiagram() {
  const events = [
    { event: 'Interest Sent', recipient: 'Notifies ride creator', tone: 'bg-[#16161B] text-[#F7F4F5]' },
    { event: 'Request Accepted', recipient: 'Unlocks 1:1 private chat', tone: 'bg-[#F43F70]/12 text-[#FF7996]' },
    { event: 'New Message', recipient: 'Alerts connected peer', tone: 'bg-[#16161B] text-[#F7F4F5]' },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {events.map((item) => (
        <div key={item.event} className={cn('rounded-2xl border border-[#30303A]/75 p-3.5 text-xs', item.tone)}>
          <p className="font-heading font-bold">{item.event}</p>
          <p className="mt-0.5 opacity-80">{item.recipient}</p>
        </div>
      ))}
    </div>
  );
}
