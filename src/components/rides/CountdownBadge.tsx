import { useCountdown } from '@/hooks/useCountdown';
import { DepartureClockIcon } from '@/components/icons/WheeGoIcons';
import type { RideStatus } from '@/types/domain';

interface CountdownBadgeProps {
  confirmationDeadline: string;
  createdAt?: string;
  rideStatus: RideStatus;
  showProgress?: boolean;
}

export function CountdownBadge({
  confirmationDeadline,
  createdAt,
  rideStatus,
  showProgress = true,
}: CountdownBadgeProps) {
  const { formatted, isExpired, progressPercent } = useCountdown(confirmationDeadline, createdAt);

  if (rideStatus === 'COMPLETED' || rideStatus === 'CANCELLED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E8E9B]">
        <DepartureClockIcon className="h-4 w-4" />
        Closed ({rideStatus.toLowerCase()})
      </span>
    );
  }

  const expired = rideStatus === 'EXPIRED' || isExpired;
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - ((expired ? 100 : progressPercent) / 100) * circumference;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] px-3 py-2">
      <div className="flex items-center gap-2.5">
        {showProgress && (
          <svg className="h-9 w-9 -rotate-90 shrink-0" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r={radius} fill="none" stroke="#22222A" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              stroke={expired ? '#F43F70' : progressPercent < 25 ? '#FF7996' : '#F43F70'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
        )}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8E8E9B]">
            Confirm by
          </p>
          <p className="font-heading text-xs font-bold tabular-nums text-[#F7F4F5]">
            {expired ? 'Expired' : `${formatted} left`}
          </p>
        </div>
      </div>

      <span
        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
          expired ? 'bg-[#F43F70]/15 text-[#FF7996]' : 'bg-[#22222A] text-[#F7F4F5]'
        }`}
      >
        IST
      </span>
    </div>
  );
}
