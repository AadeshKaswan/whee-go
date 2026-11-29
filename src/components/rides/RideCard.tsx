import { Link } from 'react-router-dom';
import { Calendar, Car, Flag } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { GroupCapacityGraphic } from '@/components/infographics/Infographics';
import { CountdownBadge } from './CountdownBadge';
import { formatISTDate, formatISTTime } from '@/lib/ist';
import type { RideRequest } from '@/types/domain';

interface RideCardProps {
  ride: RideRequest;
  currentUserId?: string;
  onExpressInterest?: (rideId: string) => void;
  onWithdrawInterest?: (interestId: string) => void;
  onReport?: (ride: RideRequest) => void;
  isBusy?: boolean;
}

export function RideCard({
  ride,
  currentUserId,
  onExpressInterest,
  onWithdrawInterest,
  onReport,
  isBusy,
}: RideCardProps) {
  const isOwner = currentUserId === ride.creatorId;
  const totalOccupied = 1 + ride.acceptedCount;
  const myInt = ride.myInterest;

  const canWithdraw =
    !isOwner &&
    myInt &&
    myInt.userId === currentUserId &&
    (myInt.status === 'PENDING' || myInt.status === 'ACCEPTED') &&
    ride.status !== 'COMPLETED' &&
    ride.status !== 'CANCELLED';

  const isDeadlinePassed = new Date(ride.confirmationDeadline).getTime() <= Date.now();
  const canExpressInterest =
    !isOwner &&
    ride.status === 'ACTIVE' &&
    !isDeadlinePassed &&
    totalOccupied < ride.maxGroupSize &&
    (!myInt || myInt.status === 'WITHDRAWN');

  const statusLabel =
    ride.status === 'ACTIVE' && !isDeadlinePassed
      ? 'Open Seats'
      : ride.status === 'FULL'
        ? 'Group Full'
        : isDeadlinePassed || ride.status === 'EXPIRED'
          ? 'Expired'
          : ride.status;

  const statusTone =
    statusLabel === 'Open Seats'
      ? 'gold'
      : statusLabel === 'COMPLETED'
        ? 'success'
        : statusLabel === 'CANCELLED' || statusLabel === 'Expired'
          ? 'danger'
          : 'neutral';

  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F43F70]/45 hover:shadow-elevated">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F43F70]/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-4">
          {/* Dark Nocturnal Boarding-Pass Route Header */}
          <div className="rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7996]">
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  {statusLabel === 'Open Seats' && (
                    <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#F43F70]" />
                  )}
                  <span className="relative h-2 w-2 rounded-full bg-[#F43F70]" />
                </span>
                <span>Campus Corridor</span>
              </div>
              <Badge tone={statusTone}>{statusLabel}</Badge>
            </div>

            <div className="mt-3 flex items-stretch gap-3">
              <div className="flex flex-col items-center py-1" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-[#F7F4F5] bg-[#0B0B0E]" />
                <span className="my-1 w-0.5 flex-1 border-l border-dashed border-[#30303A]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#F43F70]" />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="truncate text-xs font-medium text-[#8E8E9B]">
                  From {ride.startingLocation}
                </p>
                <Link
                  to={`/rides/${ride.id}`}
                  className="block truncate font-heading text-xl font-bold tracking-tight text-[#F7F4F5] transition-colors hover:text-[#FF7996]"
                >
                  {ride.destination}
                </Link>
              </div>
            </div>
          </div>

          {/* Creator Summary */}
          {ride.creator && (
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={ride.creator.fullName} src={ride.creator.avatarUrl} size="sm" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-[#F7F4F5]">
                      {ride.creator.fullName}
                    </p>
                    <span className="rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#C8C8D2]">
                      {ride.creator.accountType}
                    </span>
                  </div>
                  <div className="mt-0.5">
                    <VerificationBadge status={ride.creator.verificationStatus} isDemo={ride.creator.isDemo} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Departure + Transport metadata */}
          <div className="grid grid-cols-2 gap-2.5 text-xs text-[#F7F4F5]">
            <div className="flex items-center gap-1.5 rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] px-3 py-2 tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#FF7996]" />
              <span>
                {formatISTDate(ride.departureAt)} · <strong>{formatISTTime(ride.departureAt)}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] px-3 py-2">
              <Car className="h-3.5 w-3.5 shrink-0 text-[#FF7996]" />
              <span className="truncate font-medium">{ride.transportPreference}</span>
            </div>
          </div>

          <GroupCapacityGraphic occupied={totalOccupied} maxGroupSize={ride.maxGroupSize} compact />

          {ride.additionalMessage && (
            <p className="rounded-xl border border-[#30303A]/70 bg-[#0B0B0E]/85 px-3 py-2 text-xs leading-relaxed text-[#C8C8D2]">
              &ldquo;{ride.additionalMessage}&rdquo;
            </p>
          )}

          <CountdownBadge
            confirmationDeadline={ride.confirmationDeadline}
            createdAt={ride.createdAt}
            rideStatus={ride.status}
          />
        </div>

        {/* Actions Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#30303A]/70 pt-3">
          <div className="flex items-center gap-1.5">
            <Link to={`/rides/${ride.id}`}>
              <Button variant="outline" size="sm">
                View Details
              </Button>
            </Link>
            {!isOwner && onReport && (
              <button
                type="button"
                onClick={() => onReport(ride)}
                title="Report ride"
                aria-label="Report this ride"
                className="rounded-full p-2 text-[#8E8E9B] transition-colors hover:bg-[#F43F70]/15 hover:text-[#FF7996]"
              >
                <Flag className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {myInt && myInt.status === 'PENDING' && (
              <Badge tone="warning">Pending</Badge>
            )}
            {myInt && myInt.status === 'ACCEPTED' && (
              <Badge tone="success">Accepted</Badge>
            )}
            {myInt && myInt.status === 'DECLINED' && (
              <Badge tone="danger">Declined</Badge>
            )}

            {canWithdraw && onWithdrawInterest && (
              <Button
                variant="danger"
                size="sm"
                className="px-3.5"
                disabled={isBusy}
                onClick={() => onWithdrawInterest(myInt.id)}
              >
                Withdraw Interest
              </Button>
            )}

            {canExpressInterest && onExpressInterest && (
              <Button
                size="sm"
                disabled={isBusy}
                onClick={() => onExpressInterest(ride.id)}
              >
                I&apos;m Interested
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
