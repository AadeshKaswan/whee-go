import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, SlidersHorizontal, PlusCircle, LayoutGrid, Map as MapIcon } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { getISTDateString } from '@/lib/ist';
import { RideCard } from '@/components/rides/RideCard';
import { ReportModal } from '@/components/rides/ReportModal';
import { SchematicJaipurRouteMap } from '@/components/infographics/Infographics';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Motion';
import type { RideRequest } from '@/types/domain';

const PAGE_SIZE = 6;

export function ExploreRidesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'cards' | 'schematic'>('cards');
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('to') ?? '');
  const debouncedSearch = useDebounce(searchTerm, 200);
  const [dateFilter, setDateFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'faculty'>('all');
  const [spaceOnly, setSpaceOnly] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'earliest' | 'expiring'>('recent');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [busyRideId, setBusyRideId] = useState<string | null>(null);
  const [reportingRide, setReportingRide] = useState<RideRequest | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const todayIst = getISTDateString();
  const activeFilterCount =
    (dateFilter ? 1 : 0) + (roleFilter !== 'all' ? 1 : 0) + (!spaceOnly ? 1 : 0);

  const { data: rides = [], isLoading } = useQuery({
    queryKey: ['rides'],
    queryFn: () => wheegoApi.listRides(),
  });

  const filteredRides = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const nowMs = Date.now();

    const matching = rides.filter((ride) => {
      const deadlinePassed = new Date(ride.confirmationDeadline).getTime() <= nowMs;
      if (ride.status === 'EXPIRED' || ride.status === 'CANCELLED' || ride.status === 'COMPLETED') {
        return false;
      }
      if (deadlinePassed && ride.status === 'ACTIVE') return false;

      if (q) {
        const hay = `${ride.destination} ${ride.startingLocation} ${ride.additionalMessage ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (dateFilter && getISTDateString(ride.departureAt) !== dateFilter) {
        return false;
      }

      if (roleFilter !== 'all' && ride.creator?.accountType !== roleFilter) {
        return false;
      }

      if (spaceOnly && (ride.status === 'FULL' || 1 + ride.acceptedCount >= ride.maxGroupSize)) {
        return false;
      }

      return true;
    });

    matching.sort((a, b) => {
      if (sortBy === 'earliest') {
        return new Date(a.departureAt).getTime() - new Date(b.departureAt).getTime();
      }
      if (sortBy === 'expiring') {
        return new Date(a.confirmationDeadline).getTime() - new Date(b.confirmationDeadline).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return matching;
  }, [rides, debouncedSearch, dateFilter, roleFilter, spaceOnly, sortBy]);

  const pagedRides = filteredRides.slice(0, visibleCount);

  const handleInterest = async (rideId: string) => {
    setBusyRideId(rideId);
    try {
      await wheegoApi.expressInterest(rideId);
      await queryClient.invalidateQueries({ queryKey: ['rides'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast({
        title: 'Interest request sent',
        description: 'The ride creator has been notified.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Unable to join ride',
        description: err instanceof Error ? err.message : 'Request failed',
        variant: 'error',
      });
    } finally {
      setBusyRideId(null);
    }
  };

  const handleWithdraw = async (interestId: string) => {
    setBusyRideId(interestId);
    try {
      await wheegoApi.withdrawInterest(interestId);
      await queryClient.invalidateQueries({ queryKey: ['rides'] });
      await queryClient.invalidateQueries({ queryKey: ['my-interests'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast({ title: 'Interest withdrawn', variant: 'info' });
    } catch (err) {
      toast({
        title: 'Withdrawal failed',
        description: err instanceof Error ? err.message : 'Action rejected',
        variant: 'error',
      });
    } finally {
      setBusyRideId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
            Live Campus Discovery (IST)
          </span>
          <h1 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5] sm:text-4xl">
            Find a campus ride
          </h1>
          <p className="mt-1 text-sm text-[#8E8E9B]">
            Browse verified JECRC routes heading across Jaipur.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[#30303A]/80 bg-[#16161B] p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'cards' ? 'bg-[#F43F70] text-[#F7F4F5]' : 'text-[#8E8E9B] hover:text-[#F7F4F5]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Route Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('schematic')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'schematic' ? 'bg-[#F43F70] text-[#F7F4F5]' : 'text-[#8E8E9B] hover:text-[#F7F4F5]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Route Board
            </button>
          </div>

          <Link to="/post-ride">
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Post a Ride
            </Button>
          </Link>
        </div>
      </div>

      {/* Prominent Search & Mobile-First Corridor Filter Rail */}
      <Card>
        <CardContent className="space-y-3.5 p-4 sm:p-5">
          <div className="flex items-center gap-2 md:hidden">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#FF7996]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Destination or landmark..."
                aria-label="Search rides on mobile"
                className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] pl-10 pr-3 text-sm text-[#F7F4F5] placeholder:text-[#8E8E9B] shadow-sm focus-visible:border-[#F43F70] focus-visible:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              aria-expanded={mobileFiltersOpen}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3.5 text-xs font-semibold text-[#F7F4F5]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF7996]" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#F43F70] px-1.5 py-0.5 text-[10px] font-bold text-[#F7F4F5]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <div className={`${mobileFiltersOpen ? 'grid' : 'hidden'} gap-3 sm:grid-cols-2 md:grid lg:grid-cols-12`}>
            <div className="relative hidden sm:col-span-2 md:block lg:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#FF7996]" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search destination or landmark... (Press /)"
                aria-label="Search rides"
                className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] pl-10 pr-3 text-sm text-[#F7F4F5] placeholder:text-[#8E8E9B] shadow-sm focus-visible:border-[#F43F70] focus-visible:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                aria-label="Filter by departure date"
                className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 text-sm text-[#F7F4F5] shadow-sm"
              />
            </div>

            <div className="lg:col-span-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | 'student' | 'faculty')}
                aria-label="Filter by member role"
                className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 py-2 text-sm font-medium leading-tight text-[#F7F4F5] shadow-sm"
              >
                <option value="all">All Members</option>
                <option value="student">Students Only</option>
                <option value="faculty">Faculty Only</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'earliest' | 'expiring')}
                aria-label="Sort rides"
                className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 py-2 text-sm font-medium leading-tight text-[#F7F4F5] shadow-sm"
              >
                <option value="recent">Recently Posted</option>
                <option value="earliest">Earliest Departure</option>
                <option value="expiring">Expiring Soon</option>
              </select>
            </div>
          </div>

          {/* One-tap Campus Corridor Quick Filter Chips */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {[
              { label: 'All Corridors', active: !searchTerm && !dateFilter, onSelect: () => { setSearchTerm(''); setDateFilter(''); } },
              { label: 'Airport', active: searchTerm.toLowerCase() === 'airport', onSelect: () => setSearchTerm('Airport') },
              { label: 'Railway Station', active: searchTerm.toLowerCase() === 'railway station', onSelect: () => setSearchTerm('Railway Station') },
              { label: 'Sindhi Camp', active: searchTerm.toLowerCase() === 'sindhi camp', onSelect: () => setSearchTerm('Sindhi Camp') },
              { label: 'Old City', active: searchTerm.toLowerCase() === 'hawa mahal', onSelect: () => setSearchTerm('Hawa Mahal') },
              { label: 'Departing Today', active: dateFilter === todayIst, onSelect: () => setDateFilter((d) => (d === todayIst ? '' : todayIst)) },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onSelect}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  chip.active
                    ? 'border-[#F43F70] bg-[#F43F70] text-[#F7F4F5]'
                    : 'border-[#30303A]/75 bg-[#0B0B0E] text-[#8E8E9B] hover:border-[#F43F70]/45 hover:text-[#F7F4F5]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C8C8D2]">
            <label className="inline-flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={spaceOnly}
                onChange={(e) => setSpaceOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[#F43F70]"
              />
              Only show rides with available group space
            </label>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-medium text-[#8E8E9B]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF7996]" />
                Showing {filteredRides.length} active ride(s)
              </span>
              {(searchTerm || dateFilter || roleFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setDateFilter('');
                    setRoleFilter('all');
                  }}
                  className="font-semibold text-[#FF7996] hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {viewMode === 'schematic' && (
        <SchematicJaipurRouteMap
          onSelectDestination={(dest) => {
            const firstWord = dest.split('/')[0].trim();
            setSearchTerm(firstWord);
          }}
        />
      )}

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : pagedRides.length === 0 ? (
        <EmptyState
          title="No matching journeys found"
          description="Try clearing your search filters or post your own ride request so peers heading the same way can connect."
          action={
            <Link to="/post-ride">
              <Button>Post a Ride</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {pagedRides.map((ride, idx) => (
              <Reveal key={ride.id} delayMs={Math.min(idx * 55, 220)}>
                <RideCard
                  ride={ride}
                  currentUserId={user?.id}
                  onExpressInterest={handleInterest}
                  onWithdrawInterest={handleWithdraw}
                  onReport={(r) => setReportingRide(r)}
                  isBusy={busyRideId === ride.id || busyRideId === ride.myInterest?.id}
                />
              </Reveal>
            ))}
          </div>

          {visibleCount < filteredRides.length && (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Load More Rides ({filteredRides.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}

      <ReportModal
        open={Boolean(reportingRide)}
        onClose={() => setReportingRide(null)}
        reportedUserId={reportingRide?.creatorId}
        reportedUserName={reportingRide?.creator?.fullName}
        rideId={reportingRide?.id}
      />
    </div>
  );
}
