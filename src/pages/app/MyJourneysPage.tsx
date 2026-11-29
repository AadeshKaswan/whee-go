import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Star, PlusCircle, Phone } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { formatISTDateTime } from '@/lib/ist';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import { GroupCapacityGraphic, JourneyLifecycleGraphic } from '@/components/infographics/Infographics';
import type { Connection } from '@/types/domain';

type TabKey = 'posted' | 'joined' | 'connections' | 'history';

export function MyJourneysPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabKey>('posted');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Connection | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const { data: rides = [] } = useQuery({
    queryKey: ['rides'],
    queryFn: () => wheegoApi.listRides(),
    enabled: Boolean(user),
  });

  const { data: myInterests = [] } = useQuery({
    queryKey: ['my-interests'],
    queryFn: () => wheegoApi.listMyInterests(),
    enabled: Boolean(user),
  });

  const { data: connections = [] } = useQuery({
    queryKey: ['connections'],
    queryFn: () => wheegoApi.listMyConnections(),
    enabled: Boolean(user),
  });

  if (!user) return null;

  const postedActive = rides.filter(
    (r) => r.creatorId === user.id && (r.status === 'ACTIVE' || r.status === 'FULL')
  );
  const completedOrCancelled = rides.filter(
    (r) =>
      (r.creatorId === user.id || r.myInterest?.status === 'ACCEPTED') &&
      (r.status === 'COMPLETED' || r.status === 'CANCELLED' || r.status === 'EXPIRED')
  );
  const activeConnections = connections.filter((c) => c.status === 'ACTIVE');
  const completedConnections = connections.filter((c) => c.status === 'COMPLETED');

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['rides'] }),
      queryClient.invalidateQueries({ queryKey: ['my-interests'] }),
      queryClient.invalidateQueries({ queryKey: ['connections'] }),
      queryClient.invalidateQueries({ queryKey: ['conversations'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] }),
    ]);
  };

  const handleWithdraw = async (interestId: string) => {
    setBusyId(interestId);
    try {
      await wheegoApi.withdrawInterest(interestId);
      await refresh();
      toast({ title: 'Interest withdrawn', variant: 'info' });
    } catch (err) {
      toast({
        title: 'Cannot withdraw',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    const otherId = reviewTarget.creatorId === user.id ? reviewTarget.memberId : reviewTarget.creatorId;
    setBusyId(reviewTarget.id);
    try {
      await wheegoApi.submitReview({
        rideId: reviewTarget.rideId,
        reviewedUserId: otherId,
        rating,
        reviewContent: reviewText,
      });
      toast({ title: 'Feedback submitted', variant: 'success' });
      setReviewTarget(null);
      setReviewText('');
    } catch (err) {
      toast({
        title: 'Unable to submit feedback',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: 'posted', label: 'Posted', count: postedActive.length },
    { key: 'joined', label: 'Joined', count: myInterests.length },
    { key: 'connections', label: 'Connections', count: activeConnections.length },
    { key: 'history', label: 'Completed / Closed', count: completedOrCancelled.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
            Journeys
          </span>
          <h1 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5]">My Journeys</h1>
          <p className="mt-0.5 text-sm text-[#8E8E9B]">
            Track published routes, requests, connections, and completed rides.
          </p>
        </div>
        <Link to="/post-ride">
          <Button className="gap-1.5">
            <PlusCircle className="h-4 w-4" />
            Post a Ride
          </Button>
        </Link>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-[#30303A]/70 pb-3" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
              tab === t.key
                ? 'border-[#F43F70] bg-[#F43F70] text-[#F7F4F5] shadow-sm'
                : 'border-[#30303A]/75 bg-[#16161B] text-[#C8C8D2] hover:border-[#FF7996]/50'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {tab === 'posted' && (
        <div className="space-y-4">
          {postedActive.length === 0 ? (
            <EmptyState
              title="No active posted rides"
              description="Publish a ride when you plan to leave campus so others going the same way can connect."
              action={
                <Link to="/post-ride">
                  <Button size="sm">Post a Ride</Button>
                </Link>
              }
            />
          ) : (
            postedActive.map((r) => (
              <Card key={r.id}>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link to={`/rides/${r.id}`} className="font-heading text-lg font-bold text-[#F7F4F5] hover:text-[#FF7996]">
                          {r.startingLocation} → {r.destination}
                        </Link>
                        <Badge tone={r.status === 'FULL' ? 'neutral' : 'gold'}>{r.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#9E9EA9]">
                        Departure: {formatISTDateTime(r.departureAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link to={`/rides/${r.id}`}>
                        <Button variant="outline" size="sm">Manage &amp; Requests</Button>
                      </Link>
                      <Button
                        size="sm"
                        disabled={busyId === r.id}
                        onClick={async () => {
                          setBusyId(r.id);
                          try {
                            await wheegoApi.completeRide(r.id);
                            await refresh();
                            toast({ title: 'Journey marked completed', variant: 'success' });
                          } finally {
                            setBusyId(null);
                          }
                        }}
                      >
                        Mark Completed
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <JourneyLifecycleGraphic status={r.status} hasAccepted={r.acceptedCount > 0} />
                    <GroupCapacityGraphic occupied={1 + r.acceptedCount} maxGroupSize={r.maxGroupSize} compact />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'joined' && (
        <div className="space-y-4">
          {myInterests.length === 0 ? (
            <EmptyState
              title="No ride interests sent yet"
              description="Browse Explore Rides and click I'm Interested to join an upcoming route."
            />
          ) : (
            myInterests.map((item) => {
              const canWithdraw =
                item.userId === user.id &&
                (item.status === 'PENDING' || item.status === 'ACCEPTED') &&
                item.ride?.status !== 'COMPLETED' &&
                item.ride?.status !== 'CANCELLED';
              return (
                <Card key={item.id}>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <Link
                          to={`/rides/${item.rideId}`}
                          className="font-heading text-lg font-bold text-[#F7F4F5] hover:text-[#FF7996]"
                        >
                          {item.ride?.destination ?? 'Ride Request'}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#9E9EA9]">
                          From {item.ride?.startingLocation} · {item.ride ? formatISTDateTime(item.ride.departureAt) : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={
                            item.status === 'ACCEPTED'
                              ? 'success'
                              : item.status === 'PENDING'
                                ? 'warning'
                                : 'danger'
                          }
                        >
                          {item.status}
                        </Badge>
                        {item.status === 'ACCEPTED' && (
                          <Link to="/messages">
                            <Button variant="secondary" size="sm">Open Chat</Button>
                          </Link>
                        )}
                        {canWithdraw && (
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={busyId === item.id}
                            onClick={() => handleWithdraw(item.id)}
                          >
                            Withdraw Interest
                          </Button>
                        )}
                      </div>
                    </div>
                    {item.ride && (
                      <JourneyLifecycleGraphic
                        status={item.ride.status}
                        hasInterest={true}
                        hasAccepted={item.status === 'ACCEPTED'}
                      />
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'connections' && (
        <div className="space-y-3">
          {activeConnections.length === 0 ? (
            <EmptyState
              title="No active connections yet"
              description="Accepted ride connections and their private chat rooms appear here."
            />
          ) : (
            activeConnections.map((conn) => {
              const other = conn.creatorId === user.id ? conn.member : conn.creator;
              return (
                <Card key={conn.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-heading text-base font-bold text-[#F7F4F5]">
                        {other?.fullName ?? 'Connected Member'} · {conn.ride?.destination}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9E9EA9]">
                        {conn.ride ? formatISTDateTime(conn.ride.departureAt) : ''}
                      </p>
                      {conn.otherPhoneIfConsented && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#FF7996]">
                          <Phone className="h-3.5 w-3.5" />
                          Shared Phone: {conn.otherPhoneIfConsented}
                        </p>
                      )}
                    </div>
                    <Link to={conn.conversationId ? `/messages?conv=${conn.conversationId}` : '/messages'}>
                      <Button size="sm" className="gap-1.5">
                        <MessageSquare className="h-4 w-4" />
                        Private Chat
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-4">
          {completedOrCancelled.length === 0 ? (
            <EmptyState
              title="No past rides yet"
              description="Completed, expired, and cancelled rides are archived here with read-only conversation access."
            />
          ) : (
            completedOrCancelled.map((r) => {
              const relatedConn = completedConnections.find((c) => c.rideId === r.id);
              return (
                <Card key={r.id}>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Link to={`/rides/${r.id}`} className="font-heading text-base font-bold text-[#F7F4F5]">
                            {r.startingLocation} → {r.destination}
                          </Link>
                          <Badge tone={r.status === 'COMPLETED' ? 'success' : 'danger'}>{r.status}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#9E9EA9]">{formatISTDateTime(r.departureAt)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link to="/messages">
                          <Button variant="outline" size="sm">View Chat History</Button>
                        </Link>
                        {relatedConn && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setReviewTarget(relatedConn)}
                            className="gap-1.5"
                          >
                            <Star className="h-3.5 w-3.5" />
                            Leave Feedback
                          </Button>
                        )}
                      </div>
                    </div>
                    <JourneyLifecycleGraphic status={r.status} hasAccepted={r.acceptedCount > 0} />
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Journey Coordination Feedback"
        description="Rate your peer coordination experience (punctuality and communication)."
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F7F4F5]">Rating (1-5)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
                    rating >= n
                      ? 'border-[#F43F70] bg-[#F43F70] text-[#F7F4F5]'
                      : 'border-[#30303A]/80 bg-[#0B0B0E] text-[#8E8E9B]'
                  }`}
                >
                  ★ {n}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            label="Optional Feedback"
            placeholder="Share how smooth the coordination and meeting point communication were..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={Boolean(busyId)}>
              Submit Feedback
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
