import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Car,
  Check,
  Edit3,
  MessageSquare,
  ShieldAlert,
  X,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { formatISTDateTime, getISTDateString, getISTTimeString, istInputsToUtcIso } from '@/lib/ist';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { CountdownBadge } from '@/components/rides/CountdownBadge';
import { ReportModal } from '@/components/rides/ReportModal';
import { GroupCapacityGraphic, JourneyLifecycleGraphic } from '@/components/infographics/Infographics';
import { RouteIcon } from '@/components/icons/WheeGoIcons';
import type { TransportPreference } from '@/types/domain';

export function RideDetailPage() {
  const { rideId } = useParams<{ rideId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [busy, setBusy] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const { data: ride, isLoading } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: () => wheegoApi.getRideById(rideId!),
    enabled: Boolean(rideId),
  });

  const isCreator = Boolean(user && ride && user.id === ride.creatorId);

  const { data: interests = [] } = useQuery({
    queryKey: ['ride-interests', rideId],
    queryFn: () => wheegoApi.listRideInterests(rideId!),
    enabled: Boolean(rideId && user),
  });

  const [editForm, setEditForm] = useState({
    startingLocation: '',
    destination: '',
    departureDate: '',
    departureTime: '',
    transportPreference: 'Taxi' as TransportPreference,
    additionalMessage: '',
  });

  const openEdit = () => {
    if (!ride) return;
    setEditForm({
      startingLocation: ride.startingLocation,
      destination: ride.destination,
      departureDate: getISTDateString(ride.departureAt),
      departureTime: getISTTimeString(ride.departureAt),
      transportPreference: ride.transportPreference,
      additionalMessage: ride.additionalMessage ?? '',
    });
    setEditOpen(true);
  };

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['ride', rideId] }),
      queryClient.invalidateQueries({ queryKey: ['rides'] }),
      queryClient.invalidateQueries({ queryKey: ['ride-interests', rideId] }),
      queryClient.invalidateQueries({ queryKey: ['my-interests'] }),
      queryClient.invalidateQueries({ queryKey: ['connections'] }),
      queryClient.invalidateQueries({ queryKey: ['conversations'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
    ]);
  };

  const handleAction = async (fn: () => Promise<unknown>, successTitle: string, redirectTo?: string) => {
    setBusy(true);
    try {
      await fn();
      await invalidateAll();
      toast({ title: successTitle, variant: 'success' });
      if (redirectTo) navigate(redirectTo);
    } catch (err) {
      toast({
        title: 'Action could not be completed',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ride) return;
    setBusy(true);
    try {
      const departureAt = istInputsToUtcIso(editForm.departureDate, editForm.departureTime);
      await wheegoApi.updateRide(ride.id, {
        startingLocation: editForm.startingLocation,
        destination: editForm.destination,
        departureAt,
        transportPreference: editForm.transportPreference,
        additionalMessage: editForm.additionalMessage,
      });
      await invalidateAll();
      setEditOpen(false);
      toast({ title: 'Ride updated', variant: 'success' });
    } catch (err) {
      toast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!ride) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="py-10 text-center">
          <p className="font-heading text-lg font-bold text-[#F7F4F5]">Ride not found</p>
          <Link to="/explore" className="mt-4 inline-block">
            <Button>Back to Explore Rides</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const totalOccupied = 1 + ride.acceptedCount;
  const myInt = ride.myInterest;
  const canWithdraw =
    !isCreator &&
    myInt &&
    myInt.userId === user?.id &&
    (myInt.status === 'PENDING' || myInt.status === 'ACCEPTED') &&
    ride.status !== 'COMPLETED' &&
    ride.status !== 'CANCELLED';

  const handleShareRide = async () => {
    const url = window.location.href;
    const shareTitle = ride ? `JECRC Ride: ${ride.startingLocation} to ${ride.destination}` : 'Whee-Go Ride';
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, url });
        return;
      } catch {
        // Fallback to clipboard when share sheet is dismissed or unavailable
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      toast({ title: 'Ride link copied', description: 'Share it with JECRC peers.', variant: 'info' });
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      toast({ title: 'Copy URL from address bar', variant: 'info' });
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF7996] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Rides
        </Link>
        <Button variant="outline" size="sm" onClick={handleShareRide} className="gap-1.5">
          {copiedLink ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Share2 className="h-3.5 w-3.5 text-[#FF7996]" />}
          {copiedLink ? 'Copied' : 'Share Ride'}
        </Button>
      </div>

      <div className="double-bezel shadow-card">
        <div className="double-bezel-inner p-6 text-[#F7F4F5] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3 py-1 text-xs font-semibold text-[#FF7996]">
                  <RouteIcon className="h-4 w-4 text-[#FF7996]" />
                  Route Summary
                </span>
                <Badge tone={ride.status === 'ACTIVE' ? 'brand' : ride.status === 'COMPLETED' ? 'success' : 'neutral'}>
                  {ride.status}
                </Badge>
              </div>

              <h1 className="font-heading text-3xl font-bold tracking-tight text-[#F7F4F5] sm:text-4xl">
                {ride.startingLocation} <span className="text-[#F43F70]">→</span> {ride.destination}
              </h1>
            </div>

            {isCreator && (
              <div className="flex flex-wrap gap-2">
                {ride.status === 'ACTIVE' && (
                  <Button variant="outline" size="sm" onClick={openEdit} className="gap-1.5">
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Ride
                  </Button>
                )}
                {(ride.status === 'ACTIVE' || ride.status === 'FULL') && (
                  <>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => handleAction(() => wheegoApi.completeRide(ride.id), 'Journey marked completed & chats locked')}
                      className="gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Completed
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleAction(() => wheegoApi.cancelRide(ride.id), 'Ride cancelled')}
                    >
                      Cancel Ride
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-6">
          {ride.creator && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-4">
              <div className="flex items-center gap-3">
                <Avatar name={ride.creator.fullName} src={ride.creator.avatarUrl} size="md" />
                <div>
                  <p className="font-heading text-sm font-bold text-[#F7F4F5]">
                    {ride.creator.fullName}
                  </p>
                  <p className="text-xs capitalize text-[#8E8E9B]">
                    {ride.creator.accountType} · {ride.creator.department}
                  </p>
                  <div className="mt-1">
                    <VerificationBadge status={ride.creator.verificationStatus} isDemo={ride.creator.isDemo} />
                  </div>
                </div>
              </div>

              {!isCreator && (
                <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
                  Report Ride
                </Button>
              )}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <JourneyLifecycleGraphic
              status={ride.status}
              hasInterest={interests.length > 0 || Boolean(myInt)}
              hasAccepted={ride.acceptedCount > 0}
            />
            <div className="rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] p-3">
              <GroupCapacityGraphic occupied={totalOccupied} maxGroupSize={ride.maxGroupSize} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8E8E9B]">
                <Calendar className="h-3.5 w-3.5 text-[#FF7996]" />
                Departure (IST)
              </p>
              <p className="mt-1 font-heading text-base font-bold tabular-nums text-[#F7F4F5]">
                {formatISTDateTime(ride.departureAt)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8E8E9B]">
                <Car className="h-3.5 w-3.5 text-[#FF7996]" />
                Transport Preference
              </p>
              <p className="mt-1 font-heading text-base font-bold text-[#F7F4F5]">
                {ride.transportPreference}
              </p>
            </div>
          </div>

          {ride.additionalMessage && (
            <div className="rounded-2xl border border-[#F43F70]/25 bg-[#F43F70]/10 p-4 text-sm text-[#F7F4F5]">
              &ldquo;{ride.additionalMessage}&rdquo;
            </div>
          )}

          <CountdownBadge
            confirmationDeadline={ride.confirmationDeadline}
            createdAt={ride.createdAt}
            rideStatus={ride.status}
          />

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-4 text-xs text-[#C8C8D2]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7996]" />
            <p>
              <strong className="text-[#F7F4F5]">Safety Note:</strong> Verify your co-traveller&apos;s campus ID at pickup and confirm meeting points in private chat.
            </p>
          </div>

          {!isCreator && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#30303A] pt-4">
              <div>
                {myInt ? (
                  <p className="text-sm text-[#C8C8D2]">
                    Your request status: <strong className="text-[#FF7996]">{myInt.status}</strong>
                  </p>
                ) : (
                  <p className="text-sm text-[#9E9EA9]">Interested in joining this route?</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {myInt?.status === 'ACCEPTED' && (
                  <Link to="/messages">
                    <Button variant="secondary" className="gap-1.5">
                      <MessageSquare className="h-4 w-4" />
                      Open Private Chat
                    </Button>
                  </Link>
                )}

                {canWithdraw && (
                  <Button
                    variant="danger"
                    disabled={busy}
                    onClick={() => handleAction(() => wheegoApi.withdrawInterest(myInt.id), 'Interest withdrawn')}
                  >
                    Withdraw Interest
                  </Button>
                )}

                {ride.status === 'ACTIVE' &&
                  new Date(ride.confirmationDeadline).getTime() > Date.now() &&
                  totalOccupied < ride.maxGroupSize &&
                  (!myInt || myInt.status === 'WITHDRAWN') && (
                    <Button
                      disabled={busy}
                      onClick={() => handleAction(() => wheegoApi.expressInterest(ride.id), 'Interest request sent')}
                    >
                      I&apos;m Interested
                    </Button>
                  )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {isCreator && (
        <Card>
          <CardHeader>
            <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">
              Interested University Members ({interests.length})
            </h2>
          </CardHeader>
          <CardContent>
            {interests.length === 0 ? (
              <p className="text-sm text-[#9E9EA9]">
                No members have requested to join yet. Active requests appear here in real time.
              </p>
            ) : (
              <div className="space-y-3">
                {interests.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        name={item.member?.fullName ?? 'Member'}
                        src={item.member?.avatarUrl}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#F7F4F5]">
                          {item.member?.fullName ?? 'University Member'}
                        </p>
                        <p className="text-xs capitalize text-[#9E9EA9]">
                          {item.member?.accountType} · {item.member?.department}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          item.status === 'ACCEPTED'
                            ? 'success'
                            : item.status === 'DECLINED' || item.status === 'WITHDRAWN'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {item.status}
                      </Badge>

                      {item.status === 'PENDING' && ride.status === 'ACTIVE' && (
                        <>
                          <Button
                            size="sm"
                            disabled={busy}
                            onClick={() =>
                              handleAction(
                                () => wheegoApi.acceptInterest(item.id),
                                'Member accepted - private chat created',
                                '/messages'
                              )
                            }
                            className="gap-1"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() =>
                              handleAction(() => wheegoApi.declineInterest(item.id), 'Request declined')
                            }
                            className="gap-1"
                          >
                            <X className="h-3.5 w-3.5" />
                            Decline
                          </Button>
                        </>
                      )}

                      {item.status === 'ACCEPTED' && (
                        <Link to="/messages">
                          <Button variant="secondary" size="sm">
                            Message
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Ride Details">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            label="Starting Location"
            value={editForm.startingLocation}
            onChange={(e) => setEditForm((f) => ({ ...f, startingLocation: e.target.value }))}
            required
          />
          <Input
            label="Destination"
            value={editForm.destination}
            onChange={(e) => setEditForm((f) => ({ ...f, destination: e.target.value }))}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Departure Date (IST)"
              type="date"
              value={editForm.departureDate}
              onChange={(e) => setEditForm((f) => ({ ...f, departureDate: e.target.value }))}
              required
            />
            <Input
              label="Departure Time (IST)"
              type="time"
              value={editForm.departureTime}
              onChange={(e) => setEditForm((f) => ({ ...f, departureTime: e.target.value }))}
              required
            />
          </div>
          <Textarea
            label="Additional Message"
            value={editForm.additionalMessage}
            onChange={(e) => setEditForm((f) => ({ ...f, additionalMessage: e.target.value }))}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportedUserId={ride.creatorId}
        reportedUserName={ride.creator?.fullName}
        rideId={ride.id}
      />
    </div>
  );
}
