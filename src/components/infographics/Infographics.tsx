import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { RideStatus, VerificationStatus } from '@/types/domain';

/* ============================================================================
 * INFOGRAPHIC A — How Whee-Go Works (4-Stage Minimal Flow)
 * ========================================================================== */
const HOW_STEPS = [
  {
    num: '01',
    title: 'Verify campus ID',
    desc: 'Upload your JECRC student or faculty ID once.',
    accent: 'bg-[#F43F70]/14 text-[#FF7996]',
  },
  {
    num: '02',
    title: 'Pick a route',
    desc: 'Browse live rides or post your departure in IST.',
    accent: 'bg-[#22222A] text-[#F7F4F5]',
  },
  {
    num: '03',
    title: 'Request a seat',
    desc: 'Send an interest request within group capacity.',
    accent: 'bg-[#F43F70]/14 text-[#FF7996]',
  },
  {
    num: '04',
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
          d="M90 22C240 8 340 36 540 22C740 8 850 36 1010 22"
          stroke="#F43F70"
          strokeOpacity="0.4"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <circle cx="90" cy="22" r="5.5" fill="#F43F70" />
        <circle cx="395" cy="24" r="5.5" fill="#FF7996" />
        <circle cx="705" cy="20" r="5.5" fill="#F7F4F5" />
        <circle cx="1010" cy="22" r="5.5" fill="#F43F70" />
      </svg>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_STEPS.map((s) => (
          <div
            key={s.num}
            className="flex flex-col justify-between rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F43F70]/45"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className={cn('rounded-full px-3 py-1 font-heading text-xs font-semibold', s.accent)}>
                  {s.num}
                </span>
                <span className="h-2 w-2 rounded-full bg-[#F43F70]/60" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-lg font-bold tracking-tight text-[#F7F4F5]">{s.title}</h3>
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
  { id: 'jecrc', label: 'JECRC University', shortLabel: 'JECRC', x: 96, y: 175, labelPos: 'bottom' as const, sample: 'Campus Main Gate Hub', eta: 'Origin', mode: 'All rides', color: '#F7F4F5' },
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
            <svg viewBox="0 0 880 320" fill="none" className="h-auto w-full rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-2">
              <g stroke="#1C1C22">
                <line x1="0" y1="78" x2="880" y2="78" />
                <line x1="0" y1="156" x2="880" y2="156" />
                <line x1="0" y1="234" x2="880" y2="234" />
                <line x1="220" y1="0" x2="220" y2="320" />
                <line x1="440" y1="0" x2="440" y2="320" />
                <line x1="660" y1="0" x2="660" y2="320" />
              </g>

              <path
                d="M96 175C165 225 220 240 280 235C360 228 400 130 470 112C545 96 585 215 640 215C700 215 735 125 780 105"
                stroke="#F43F70"
                strokeOpacity="0.16"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M96 175C165 225 220 240 280 235C360 228 400 130 470 112C545 96 585 215 640 215C700 215 735 125 780 105"
                stroke="#F43F70"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M96 175C165 225 220 240 280 235C360 228 400 130 470 112C545 96 585 215 640 215C700 215 735 125 780 105"
                stroke="#F7F4F5"
                strokeWidth="1.8"
                strokeDasharray="8 10"
                strokeLinecap="round"
                className="animate-route-dash"
              />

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
                      <circle cx={node.x} cy={node.y} r="22" fill="#F43F70" fillOpacity="0.22" />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 13 : 10}
                      fill={isSelected ? '#F43F70' : node.color}
                      stroke="#0B0B0E"
                      strokeWidth="3.5"
                    />
                    <text
                      x={node.x}
                      y={node.labelPos === 'top' ? node.y - 24 : node.y + 32}
                      textAnchor="middle"
                      fill="#F7F4F5"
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
