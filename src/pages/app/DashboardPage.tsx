import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Bell, Compass, PlusCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { wheegoApi } from '@/services/api';
import { formatISTFullBanner, formatISTDateTime } from '@/lib/ist';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { AnimatedNumber, Reveal } from '@/components/ui/Motion';
import { WelcomeTravelerArtwork } from '@/components/illustrations/Illustrations';
import { PersonalActivityTimeline } from '@/components/infographics/Infographics';
import { RouteIcon, SharedJourneyIcon, DepartureClockIcon, ConnectionLinkIcon } from '@/components/icons/WheeGoIcons';

export function DashboardPage() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => wheegoApi.getDashboardStats(),
    enabled: Boolean(user),
  });

  const { data: rides = [], isLoading: ridesLoading } = useQuery({
    queryKey: ['rides'],
    queryFn: () => wheegoApi.listRides(),
    enabled: Boolean(user),
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => wheegoApi.listNotifications(),
    enabled: Boolean(user),
  });

  if (!user) return null;

  const activeExploreRides = rides
    .filter(
      (r) =>
        r.status === 'ACTIVE' &&
        new Date(r.confirmationDeadline).getTime() > Date.now()
    )
    .slice(0, 4);

  const upcomingOwnOrConnected = rides
    .filter(
      (r) =>
        (r.creatorId === user.id || r.myInterest?.status === 'ACCEPTED') &&
        (r.status === 'ACTIVE' || r.status === 'FULL')
    )
    .slice(0, 3);

  const completedUserRides = rides.filter(
    (r) =>
      (r.creatorId === user.id || r.myInterest?.status === 'ACCEPTED') &&
      r.status === 'COMPLETED'
  ).length;

  return (
    <div className="space-y-6">
      {/* Deep Obsidian Welcome Panel */}
      <div className="double-bezel">
        <div className="double-bezel-inner p-6 text-[#F7F4F5] sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <Avatar name={user.fullName} src={user.avatarUrl} size="lg" />
              <div>
                <p className="text-xs font-semibold text-[#FF7996]">
                  {formatISTFullBanner()}
                </p>
                <h1 className="mt-1 font-heading text-2xl font-bold leading-tight text-[#F7F4F5] sm:text-3xl">
                  Hey, {user.fullName.split(' ')[0]}.{' '}
                  <span className="text-[#FF7996]">Where to next?</span>
                </h1>
                <p className="mt-1 text-sm text-[#8E8E9B]">
                  Browse open campus corridors or share your next departure.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <VerificationBadge status={user.verificationStatus} isDemo={user.isDemo} />
                  <Badge tone="neutral" className="capitalize">
                    {user.accountType} · {user.department}
                  </Badge>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/explore">
                    <Button size="sm" className="gap-1.5">
                      <Compass className="h-4 w-4" />
                      Discover Rides
                    </Button>
                  </Link>
                  <Link to="/post-ride">
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <PlusCircle className="h-4 w-4" />
                      Post a Ride
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <WelcomeTravelerArtwork />
              {user.verificationStatus !== 'VERIFIED' && (
                <Link to="/verification">
                  <Button variant="secondary" size="sm" className="gap-1.5">
                    <ShieldAlert className="h-4 w-4" />
                    Verify ID
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sleek Monochrome Dark Stat Tiles with Restrained Rose Indicator */}
      <Reveal className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-[#F43F70]/35 bg-[#16161B] p-4 text-[#F7F4F5] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F43F70]/55 sm:p-5 lg:col-span-4">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#F43F70] to-[#FF7996]" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF7996] sm:text-xs">Active Rides</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#F43F70]/15 text-[#FF7996] sm:h-8 sm:w-8">
              <RouteIcon className="h-4 w-4" />
            </span>
          </div>
          {statsLoading ? (
            <Skeleton className="mt-3 h-9 w-16 sm:h-10" />
          ) : (
            <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-[#F7F4F5] sm:text-5xl">
              <AnimatedNumber value={stats?.activeRidesCount ?? 0} />
            </p>
          )}
          <p className="mt-1 text-[11px] text-[#8E8E9B] sm:text-xs">Published &amp; currently live</p>
        </div>

        <div className="rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-4 text-[#F7F4F5] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#30303A] sm:p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E9B] sm:text-xs">Pending Requests</span>
            <DepartureClockIcon className="h-5 w-5 text-[#FF7996]" />
          </div>
          {statsLoading ? (
            <Skeleton className="mt-3 h-9 w-16 sm:h-10" />
          ) : (
            <p className="mt-2 font-heading text-3xl font-bold tabular-nums sm:text-4xl">
              <AnimatedNumber value={stats?.pendingInterestsCount ?? 0} />
            </p>
          )}
          <p className="mt-1 text-[11px] text-[#8E8E9B] sm:text-xs">Awaiting creator reply</p>
        </div>

        <div className="rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-4 text-[#F7F4F5] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#30303A] sm:p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E9B] sm:text-xs">Connections</span>
            <ConnectionLinkIcon className="h-5 w-5 text-[#FF7996]" />
          </div>
          {statsLoading ? (
            <Skeleton className="mt-3 h-9 w-16 sm:h-10" />
          ) : (
            <p className="mt-2 font-heading text-3xl font-bold tabular-nums text-[#FF7996] sm:text-4xl">
              <AnimatedNumber value={stats?.acceptedConnectionsCount ?? 0} />
            </p>
          )}
          <p className="mt-1 text-[11px] text-[#8E8E9B] sm:text-xs">Accepted peers</p>
        </div>

        <div className="rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-4 text-[#F7F4F5] shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#30303A] sm:p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E9B] sm:text-xs">Upcoming</span>
            <SharedJourneyIcon className="h-5 w-5 text-[#F7F4F5]" />
          </div>
          {statsLoading ? (
            <Skeleton className="mt-3 h-9 w-12 sm:h-10" />
          ) : (
            <p className="mt-2 font-heading text-3xl font-bold tabular-nums sm:text-4xl">
              <AnimatedNumber value={stats?.upcomingJourneysCount ?? 0} />
            </p>
          )}
          <p className="mt-1 text-[11px] text-[#8E8E9B] sm:text-xs">Scheduled IST</p>
        </div>
      </Reveal>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">
                Live Campus Corridors
              </h2>
              <Link to="/explore" className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7996] hover:underline">
                Explore all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {ridesLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : activeExploreRides.length === 0 ? (
                <EmptyState
                  title="No active rides posted right now"
                  description="Be the first JECRC University member to publish an upcoming journey."
                  action={
                    <Link to="/post-ride">
                      <Button size="sm">Post a Ride</Button>
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {activeExploreRides.map((r) => (
                    <Link
                      key={r.id}
                      to={`/rides/${r.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] p-3.5 transition-colors hover:border-[#F43F70]/50"
                    >
                      <div>
                        <p className="font-heading text-sm font-bold text-[#F7F4F5]">
                          {r.startingLocation} → {r.destination}
                        </p>
                        <p className="text-xs text-[#8E8E9B]">
                          {r.creator?.fullName} · {formatISTDateTime(r.departureAt)}
                        </p>
                      </div>
                      <Badge tone="gold" className="tabular-nums">
                        {1 + r.acceptedCount} / {r.maxGroupSize} seats
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
                Upcoming Journeys
              </h2>
              <Link to="/my-journeys" className="text-xs font-semibold text-[#FF7996] hover:underline">
                Manage Journeys
              </Link>
            </CardHeader>
            <CardContent>
              {upcomingOwnOrConnected.length === 0 ? (
                <EmptyState
                  title="No upcoming journeys yet"
                  description="Publish a ride or get accepted into one to see your schedule here."
                />
              ) : (
                <div className="space-y-3">
                  {upcomingOwnOrConnected.map((r) => (
                    <Link
                      key={r.id}
                      to={`/rides/${r.id}`}
                      className="flex items-center justify-between rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] p-3.5 transition-colors hover:border-[#F43F70]/50"
                    >
                      <div>
                        <p className="font-heading text-sm font-bold text-[#F7F4F5]">{r.destination}</p>
                        <p className="text-xs text-[#8E8E9B]">
                          From {r.startingLocation} · {formatISTDateTime(r.departureAt)}
                        </p>
                      </div>
                      <Badge tone={r.creatorId === user.id ? 'brand' : 'success'}>
                        {r.creatorId === user.id ? 'Organizer' : 'Joined'}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardHeader>
              <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
                Activity Timeline
              </h2>
            </CardHeader>
            <CardContent>
              <PersonalActivityTimeline
                postedCount={stats?.activeRidesCount ?? 0}
                pendingCount={stats?.pendingInterestsCount ?? 0}
                acceptedCount={stats?.acceptedConnectionsCount ?? 0}
                upcomingCount={stats?.upcomingJourneysCount ?? 0}
                completedCount={completedUserRides}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-[#F7F4F5]">
                Recent Alerts
              </h2>
              <Link to="/notifications" className="text-xs font-semibold text-[#FF7996] hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <EmptyState
                  icon={<Bell className="h-4 w-4" />}
                  title="All caught up"
                  description="Alerts for requests, acceptances, and messages appear here."
                />
              ) : (
                <div className="space-y-3">
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl border p-3 text-xs ${
                        n.isRead
                          ? 'border-[#30303A]/70 bg-[#0B0B0E]'
                          : 'border-[#F43F70]/35 bg-[#F43F70]/10'
                      }`}
                    >
                      <p className="font-semibold text-[#F7F4F5]">{n.title}</p>
                      <p className="mt-0.5 text-[#C8C8D2]">{n.message}</p>
                      <p className="mt-1 text-[10px] text-[#8E8E9B]">{formatISTDateTime(n.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
