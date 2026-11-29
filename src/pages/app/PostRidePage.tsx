import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, ArrowUpDown } from 'lucide-react';
import { rideSchema, type RideFormValues } from '@/lib/validation';
import { formatISTDate, formatISTTime, getISTDateString, getISTTimeString, istInputsToUtcIso } from '@/lib/ist';
import { wheegoApi } from '@/services/api';
import { useToast } from '@/hooks/useToast';
import { VerifiedGuard } from '@/components/auth/Guards';
import { GroupCapacityGraphic } from '@/components/infographics/Infographics';
import { LiveRoutePreviewArtwork } from '@/components/illustrations/Illustrations';
import { RouteIcon } from '@/components/icons/WheeGoIcons';
import { Card, CardContent } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const START_SUGGESTIONS = ['JECRC University', 'Hostel', 'Sitapura Circle', 'Campus Main Gate'];
const DEST_SUGGESTIONS = [
  'Jaipur Railway Station',
  'Jaipur Airport',
  'Hawa Mahal',
  'Sindhi Camp Bus Stand',
  'Jaipur Junction',
  'Jaipur City',
];

export function PostRidePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const defaultDeparture = new Date(Date.now() + 2 * 3_600_000);
  const [deadlinePreset, setDeadlinePreset] = useState<'5' | '10' | '15' | '30' | 'custom'>('15');
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RideFormValues>({
    resolver: zodResolver(rideSchema),
    defaultValues: {
      startingLocation: 'JECRC University',
      destination: '',
      departureDate: getISTDateString(defaultDeparture),
      departureTime: getISTTimeString(defaultDeparture),
      maxGroupSize: 4,
      deadlineMinutes: 15,
      transportPreference: 'Taxi',
      additionalMessage: '',
    },
  });

  const watchedStart = watch('startingLocation');
  const watchedDest = watch('destination');
  const watchedDate = watch('departureDate');
  const watchedTime = watch('departureTime');
  const watchedGroup = Number(watch('maxGroupSize') || 4);
  const watchedDeadline = Number(watch('deadlineMinutes') || 15);
  const watchedTransport = watch('transportPreference');

  let previewSchedule = 'Select future IST time';
  try {
    const iso = istInputsToUtcIso(watchedDate, watchedTime);
    previewSchedule = `${formatISTDate(iso)} · ${formatISTTime(iso)}`;
  } catch {
    previewSchedule = 'Select future IST time';
  }

  const onSubmit = async (values: RideFormValues) => {
    setServerError(null);
    try {
      const departureUtc = istInputsToUtcIso(values.departureDate, values.departureTime);
      const created = await wheegoApi.createRide({
        startingLocation: values.startingLocation,
        destination: values.destination,
        departureAt: departureUtc,
        maxGroupSize: values.maxGroupSize,
        deadlineMinutes: values.deadlineMinutes,
        transportPreference: values.transportPreference,
        additionalMessage: values.additionalMessage,
      });

      await queryClient.invalidateQueries({ queryKey: ['rides'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });

      toast({
        title: 'Ride published',
        description: `Your route to ${created.destination} is now live in Explore Rides.`,
        variant: 'success',
      });
      navigate(`/rides/${created.id}`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to publish ride');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
          Route Builder
        </span>
        <h1 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5] sm:text-4xl">
          Post a campus ride
        </h1>
        <p className="mt-1 text-sm text-[#8E8E9B]">
          Share your planned route and connect with peers heading the same way in IST.
        </p>
      </div>

      <VerifiedGuard actionLabel="publish a ride request">
        {/* Compact Mobile Live Route Preview */}
        <div className="rounded-2xl border border-[#30303A]/75 bg-[#16161B] p-4 shadow-card lg:hidden">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7996]">
              <RouteIcon className="h-4 w-4 text-[#FF7996]" />
              Live Route Preview
            </span>
            <Badge tone="brand">{watchedDeadline}m Window · {watchedGroup} seats</Badge>
          </div>
          <LiveRoutePreviewArtwork
            hasStart={Boolean(watchedStart?.trim())}
            hasDest={Boolean(watchedDest?.trim())}
            maxGroupSize={watchedGroup}
          />
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 lg:col-span-8" noValidate>
            {/* Stage 1 */}
            <Card>
              <CardContent className="space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-[#30303A]/65 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#F43F70] px-3 py-1 font-heading text-xs font-semibold text-[#F7F4F5]">
                      1
                    </span>
                    <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Route</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const prevStart = watchedStart ?? '';
                      const prevDest = watchedDest ?? '';
                      setValue('startingLocation', prevDest, { shouldValidate: true });
                      setValue('destination', prevStart, { shouldValidate: true });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3 py-1 text-xs font-semibold text-[#FF7996] transition-colors hover:border-[#F43F70]/55"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    Swap
                  </button>
                </div>

                <div className="space-y-2">
                  <Input
                    label="Starting Location (General Pickup / Landmark)"
                    placeholder="e.g. JECRC University Main Gate"
                    hint="Do not disclose exact residential addresses publicly."
                    error={errors.startingLocation?.message}
                    {...register('startingLocation')}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {START_SUGGESTIONS.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setValue('startingLocation', loc, { shouldValidate: true })}
                        className="rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3 py-1 text-xs font-medium text-[#C8C8D2] hover:border-[#F43F70]/50 hover:text-[#F7F4F5]"
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Input
                    label="Destination"
                    list="wheego-destinations"
                    placeholder="Search or enter custom destination..."
                    error={errors.destination?.message}
                    {...register('destination')}
                  />
                  <datalist id="wheego-destinations">
                    {DEST_SUGGESTIONS.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                  <div className="flex flex-wrap gap-1.5">
                    {DEST_SUGGESTIONS.map((dest) => (
                      <button
                        key={dest}
                        type="button"
                        onClick={() => setValue('destination', dest, { shouldValidate: true })}
                        className="rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-3 py-1 text-xs font-medium text-[#C8C8D2] hover:border-[#F43F70]/50 hover:text-[#F7F4F5]"
                      >
                        {dest}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stage 2 */}
            <Card>
              <CardContent className="space-y-5">
                <div className="flex items-center gap-3 border-b border-[#30303A]/65 pb-3">
                  <span className="rounded-full bg-[#F43F70] px-3 py-1 font-heading text-xs font-semibold text-[#F7F4F5]">
                    2
                  </span>
                  <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Schedule (IST)</h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Departure Date (IST)"
                    type="date"
                    min={getISTDateString()}
                    error={errors.departureDate?.message}
                    {...register('departureDate')}
                  />
                  <Input
                    label="Departure Time (IST)"
                    type="time"
                    error={errors.departureTime?.message}
                    {...register('departureTime')}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
                    Confirmation Window
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['5', '10', '15', '30', 'custom'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setDeadlinePreset(opt);
                          if (opt !== 'custom') {
                            setValue('deadlineMinutes', Number(opt), { shouldValidate: true });
                          }
                        }}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          deadlinePreset === opt
                            ? 'border-[#F43F70] bg-[#F43F70] text-[#F7F4F5]'
                            : 'border-[#30303A]/80 bg-[#0B0B0E] text-[#C8C8D2] hover:border-[#FF7996]/50'
                        }`}
                      >
                        {opt === 'custom' ? 'Custom Minutes' : `${opt} minutes`}
                      </button>
                    ))}
                  </div>
                  {deadlinePreset === 'custom' && (
                    <Input
                      label="Custom Duration (Minutes)"
                      type="number"
                      min={5}
                      max={1440}
                      error={errors.deadlineMinutes?.message}
                      {...register('deadlineMinutes')}
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Stage 3 */}
            <Card>
              <CardContent className="space-y-5">
                <div className="flex items-center gap-3 border-b border-[#30303A]/65 pb-3">
                  <span className="rounded-full bg-[#F43F70] px-3 py-1 font-heading text-xs font-semibold text-[#F7F4F5]">
                    3
                  </span>
                  <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Group &amp; Mode</h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Maximum Total Group Size"
                    type="number"
                    min={2}
                    max={12}
                    hint={`Includes you - up to ${Math.max(1, watchedGroup - 1)} additional member(s) can join.`}
                    error={errors.maxGroupSize?.message}
                    {...register('maxGroupSize')}
                  />

                  <div className="space-y-1.5">
                    <label htmlFor="transportPreference" className="block text-xs font-semibold tracking-wide text-[#F7F4F5]">
                      Transportation Preference
                    </label>
                    <select
                      id="transportPreference"
                      className="h-11 w-full rounded-xl border border-[#30303A]/85 bg-[#0B0B0E] px-3 text-sm text-[#F7F4F5] shadow-sm"
                      {...register('transportPreference')}
                    >
                      <option value="Taxi">Taxi</option>
                      <option value="Auto">Auto</option>
                      <option value="Personal Vehicle">Personal Vehicle</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <Textarea
                  label="Additional Message (Optional)"
                  placeholder="Leaving for Jaipur Railway Station around 6 PM. Heading the same way?"
                  error={errors.additionalMessage?.message}
                  {...register('additionalMessage')}
                />

                {serverError && (
                  <div role="alert" className="rounded-xl border border-[#F43F70]/35 bg-[#F43F70]/12 px-3 py-2 text-xs font-semibold text-[#FF7996]">
                    {serverError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#30303A]/65 pt-4 md:pr-40">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E8E9B]">
                    <ShieldCheck className="h-4 w-4 text-[#FF7996]" />
                    Peer coordination only
                  </span>
                  <Button type="submit" size="lg" isLoading={isSubmitting}>
                    Publish Ride Request
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>

          {/* Desktop Live Boarding Card Preview */}
          <aside className="sticky top-6 space-y-4 lg:col-span-4">
            <div className="double-bezel shadow-elevated">
              <div className="double-bezel-inner p-5 text-[#F7F4F5]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7996]">
                    <RouteIcon className="h-4 w-4 text-[#FF7996]" />
                    Live Route Preview
                  </span>
                  <Badge tone="brand">{watchedDeadline}m Window</Badge>
                </div>

                <LiveRoutePreviewArtwork
                  hasStart={Boolean(watchedStart?.trim())}
                  hasDest={Boolean(watchedDest?.trim())}
                  maxGroupSize={watchedGroup}
                  className="mt-4"
                />

                <div className="mt-4 space-y-2 border-l-2 border-dashed border-[#F43F70] pl-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8E9B]">From</p>
                    <p className="font-heading text-sm font-bold text-[#F7F4F5]">
                      {watchedStart || 'Starting location'}
                    </p>
                  </div>
                  <div className="pt-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#FF7996]">To</p>
                    <p className="font-heading text-xl font-bold text-[#F7F4F5]">
                      {watchedDest || 'Destination'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] p-3 text-xs">
                  <p className="text-[#8E8E9B]">Departure (IST)</p>
                  <p className="mt-0.5 font-heading font-semibold text-[#FF7996]">{previewSchedule}</p>
                  <p className="mt-1 text-[#C8C8D2]">Preference: {watchedTransport}</p>
                </div>
              </div>
            </div>

            <Card>
              <CardContent>
                <GroupCapacityGraphic occupied={1} maxGroupSize={watchedGroup} />
              </CardContent>
            </Card>
          </aside>
        </div>
      </VerifiedGuard>
    </div>
  );
}
