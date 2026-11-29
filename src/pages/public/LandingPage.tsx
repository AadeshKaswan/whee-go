import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Car,
  ChevronDown,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Footer } from '@/components/layout/Footer';
import {
  HeroMobilityArtwork,
  CampusGroupArtwork,
  IdCardVerifyArtwork,
  JaipurCorridorsArtwork,
  PickupBayArtwork,
} from '@/components/illustrations/Illustrations';
import {
  SchematicJaipurRouteMap,
  GroupCapacityGraphic,
} from '@/components/infographics/Infographics';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Motion';
import { useAuth } from '@/hooks/useAuth';

const POPULAR_DESTINATIONS = [
  { name: 'Jaipur Railway Station', eta: '~40 min', mode: 'Cab / Carpool' },
  { name: 'Jaipur Airport', eta: '~25 min', mode: 'Cab / Auto' },
  { name: 'Sindhi Camp Bus Stand', eta: '~45 min', mode: 'Shared Cab' },
  { name: 'Hawa Mahal / Old City', eta: '~42 min', mode: 'Auto / Cab' },
];

const FAQS = [
  {
    q: 'Is Whee-Go a taxi booking app?',
    a: 'No. It helps verified JECRC students and faculty match routes and coordinate rides together directly.',
  },
  {
    q: 'Why verify with a university ID?',
    a: 'Admin review of campus IDs keeps ride listings limited to real JECRC students and faculty.',
  },
  {
    q: 'Is my phone number visible publicly?',
    a: 'No. Phone numbers, emails, and ID details stay hidden unless you opt in for accepted connections.',
  },
  {
    q: 'What happens to chats after a trip?',
    a: 'Private chats lock automatically once a ride ends while keeping past messages readable.',
  },
];

export function LandingPage() {
  const { user, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [selectedDest, setSelectedDest] = useState(POPULAR_DESTINATIONS[0].name);
  const [corridorView, setCorridorView] = useState<'art' | 'interactive'>('art');
  const [previewSeats, setPreviewSeats] = useState(2);
  const [previewMode, setPreviewMode] = useState<'Cab' | 'Auto' | 'Carpool'>('Cab');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleFindRoute = () => {
    if (user) {
      navigate(`/explore?to=${encodeURIComponent(selectedDest)}`);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />

      {/* HERO — Deep Obsidian Split with Quick Route Finder & Nocturnal Corridor Art */}
      <section className="relative overflow-hidden bg-[#0B0B0E]">
        <div
          aria-hidden="true"
          className="bg-transit-dots-soft pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[#F43F70]/10 blur-[150px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Crisp Value Prop + Interactive Route Finder Card */}
            <div className="animate-fade-up lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#30303A]/80 bg-[#16161B] px-3.5 py-1 text-xs font-semibold text-[#FF7996]">
                <span className="relative flex h-2 w-2 items-center justify-center">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#F43F70]" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-[#F43F70]" />
                </span>
                JECRC University · Jaipur
              </span>

              <h1 className="mt-5 font-heading text-[2.35rem] font-bold leading-[1.06] tracking-[-0.032em] text-[#F7F4F5] sm:text-5xl lg:text-[3.75rem]">
                Share the ride home.{' '}
                <span className="text-[#FF7996]">Go together.</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#8E8E9B] sm:text-lg">
                Match routes with verified campus peers heading to Jaipur hubs in IST.
              </p>

              {/* Double-Bezel Route Finder Card */}
              <div className="double-bezel mt-6 sm:mt-7">
                <div className="double-bezel-inner p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2 border-b border-[#30303A]/65 pb-3 text-xs font-semibold text-[#8E8E9B]">
                    <span className="inline-flex items-center gap-1.5 text-[#F7F4F5]">
                      <span className="h-2.5 w-2.5 rounded-full border-2 border-[#F43F70] bg-[#0B0B0E]" />
                      From: JECRC Campus
                    </span>
                    <span aria-hidden="true" className="text-[#FF7996]">→</span>
                    <span className="text-[#FF7996]">Select destination</span>
                  </div>

                  <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                    {POPULAR_DESTINATIONS.map((dest) => {
                      const active = selectedDest === dest.name;
                      return (
                        <button
                          key={dest.name}
                          type="button"
                          onClick={() => setSelectedDest(dest.name)}
                          className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                            active
                              ? 'bg-[#F43F70] text-[#F7F4F5] shadow-sm'
                              : 'border border-[#30303A]/80 bg-[#0B0B0E] text-[#8E8E9B] hover:border-[#FF7996]/40 hover:text-[#F7F4F5]'
                          }`}
                        >
                          {dest.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <Button size="lg" onClick={handleFindRoute} className="w-full gap-2 sm:w-auto">
                      Find a Ride <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Link to={user ? '/post-ride' : '/login'} className="w-full sm:w-auto">
                      <Button variant="outline" size="lg" className="w-full sm:w-auto">
                        Post a Journey
                      </Button>
                    </Link>
                    {!user && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="lg"
                        className="w-full border border-[#30303A]/80 text-[#FF7996] hover:bg-[#16161B] sm:w-auto"
                        onClick={async () => {
                          await enterDemoMode('demo-user-aarav');
                          navigate('/dashboard');
                        }}
                      >
                        Explore Whee-Go Demo
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Hero Art + Floating Dark Glass Boarding Card */}
            <div className="animate-scale-in relative lg:col-span-6">
              <HeroMobilityArtwork />
              <div className="animate-float-slow mt-3.5 rounded-2xl border border-[#30303A]/85 bg-[#16161B]/95 p-3.5 text-[#F7F4F5] shadow-floating backdrop-blur-xl sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0 sm:w-80 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF7996]">
                    <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                      <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#F43F70]" />
                      <span className="relative h-2 w-2 rounded-full bg-[#F43F70]" />
                    </span>
                    Sample Ride
                  </span>
                  <Badge tone="gold">6:30 PM IST</Badge>
                </div>
                <p className="mt-1.5 font-heading text-base font-bold text-[#F7F4F5]">
                  JECRC → {selectedDest}
                </p>
                <div className="mt-2.5">
                  <GroupCapacityGraphic occupied={2} maxGroupSize={4} compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL CORRIDOR SHOWCASE — Isometric Diorama + Interactive Transit Map */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-bold text-[#F7F4F5] sm:text-4xl">
              Popular campus corridors
            </h2>
            <p className="mt-2 text-sm text-[#8E8E9B]">
              Daily student and faculty routes connecting Sitapura with Jaipur hubs.
            </p>
          </div>

          <div className="inline-flex w-fit rounded-full border border-[#30303A]/80 bg-[#16161B] p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setCorridorView('art')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                corridorView === 'art'
                  ? 'bg-[#F43F70] text-[#F7F4F5]'
                  : 'text-[#8E8E9B] hover:text-[#F7F4F5]'
              }`}
            >
              Route Map Art
            </button>
            <button
              type="button"
              onClick={() => setCorridorView('interactive')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                corridorView === 'interactive'
                  ? 'bg-[#F43F70] text-[#F7F4F5]'
                  : 'text-[#8E8E9B] hover:text-[#F7F4F5]'
              }`}
            >
              Interactive Nodes
            </button>
          </div>
        </div>

        {corridorView === 'art' ? (
          <Reveal className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <JaipurCorridorsArtwork />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              {POPULAR_DESTINATIONS.map((d, idx) => (
                <Reveal key={d.name} delayMs={idx * 70}>
                  <button
                    type="button"
                    onClick={() => setSelectedDest(d.name)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 ${
                      selectedDest === d.name
                        ? 'border-[#F43F70]/60 bg-[#1C1C22]'
                        : 'border-[#30303A]/75 bg-[#16161B] hover:border-[#F43F70]/45'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F43F70]/12 text-[#FF7996]">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-heading text-sm font-bold text-[#F7F4F5]">{d.name}</p>
                        <p className="text-xs text-[#8E8E9B]">{d.mode}</p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#30303A]/80 bg-[#0B0B0E] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#F7F4F5]">
                      {d.eta}
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <SchematicJaipurRouteMap
              onSelectDestination={(dest) => setSelectedDest(dest)}
            />
          </Reveal>
        )}
      </section>

      {/* VISUAL BENTO — Illustrated Ride Experience & Interactive Previews */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF7996]">
            Built for Campus Life
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold text-[#F7F4F5] sm:text-4xl">
            Everything you need to ride together
          </h2>
        </div>

        <Reveal className="grid gap-6 lg:grid-cols-12">
          {/* Tile 1: Illustrated Verify ID Card */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-6 shadow-card transition-colors duration-200 hover:border-[#F43F70]/40 lg:col-span-5">
            <IdCardVerifyArtwork className="mx-auto w-full max-w-[300px]" />
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7996]">
                <ShieldCheck className="h-4 w-4" />
                Verified campus network
              </div>
              <h3 className="mt-1.5 font-heading text-xl font-bold text-[#F7F4F5]">
                Approved JECRC IDs only
              </h3>
              <p className="mt-1 text-sm text-[#8E8E9B]">
                Private ID checks keep ride boards exclusive to verified students and faculty.
              </p>
            </div>
          </div>

          {/* Tile 2: Interactive Seat & Transport Selector Demo */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-6 shadow-card lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-2xl font-bold text-[#F7F4F5]">
                  Pick your mode and group seats
                </h3>
                <p className="mt-1 text-sm text-[#8E8E9B]">
                  Preview how group capacity and travel modes appear on a ride.
                </p>
              </div>
              <div className="flex gap-1.5 rounded-full border border-[#30303A]/80 bg-[#0B0B0E] p-1">
                {(['Cab', 'Auto', 'Carpool'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewMode(mode)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      previewMode === mode
                        ? 'bg-[#F43F70] text-[#F7F4F5]'
                        : 'text-[#8E8E9B] hover:text-[#F7F4F5]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid items-center gap-5 rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-5 sm:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7996]">
                  <Car className="h-4 w-4" />
                  <span>Selected: {previewMode}</span>
                </div>
                <GroupCapacityGraphic occupied={previewSeats} maxGroupSize={4} />
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs text-[#8E8E9B]">Seats filled:</span>
                  {[1, 2, 3, 4].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setPreviewSeats(count)}
                      className={`h-7 w-7 rounded-full text-xs font-bold transition-colors ${
                        previewSeats === count
                          ? 'bg-[#F43F70] text-[#F7F4F5]'
                          : 'border border-[#30303A]/80 bg-[#16161B] text-[#F7F4F5] hover:border-[#FF7996]'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
              <PickupBayArtwork />
            </div>
          </div>

          {/* Tile 3: Visual Private Chat Snippet */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-6 shadow-card lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7996]">
                <MessageCircle className="h-4 w-4" />
                Private coordination
              </div>
              <h3 className="mt-1.5 font-heading text-xl font-bold text-[#F7F4F5]">
                1:1 pickup chat
              </h3>
            </div>

            <div className="my-5 space-y-2.5 rounded-2xl border border-[#30303A]/70 bg-[#0B0B0E] p-4 text-xs">
              <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm border border-[#30303A]/75 bg-[#16161B] px-3.5 py-2.5 font-medium text-[#F7F4F5]">
                Meet near Main Gate canopy at 6:20 PM?
              </div>
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#F43F70] px-3.5 py-2.5 font-medium text-[#F7F4F5] shadow-sm">
                Sounds good, walking out now!
              </div>
              <div className="flex w-fit items-center gap-1.5 rounded-full border border-[#30303A]/70 bg-[#16161B] px-3 py-2" aria-hidden="true">
                <span className="animate-typing-1 h-1.5 w-1.5 rounded-full bg-[#FF7996]" />
                <span className="animate-typing-2 h-1.5 w-1.5 rounded-full bg-[#FF7996]" />
                <span className="animate-typing-3 h-1.5 w-1.5 rounded-full bg-[#FF7996]" />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-[#8E8E9B]">
              <Lock className="h-3.5 w-3.5 text-[#FF7996]" />
              Chats lock automatically when a ride completes.
            </div>
          </div>

          {/* Tile 4: Campus Community Illustrated Card */}
          <div className="grid items-center gap-6 rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-6 shadow-card sm:grid-cols-12 lg:col-span-7">
            <div className="space-y-3 sm:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FF7996]">
                <Users className="h-4 w-4" />
                Students &amp; Faculty
              </div>
              <h3 className="font-heading text-2xl font-bold text-[#F7F4F5]">
                Better commutes with familiar peers
              </h3>
              <p className="text-sm text-[#8E8E9B]">
                No live GPS tracking or hidden fares. Just campus peers sharing the same road.
              </p>
              <Link to="/how-it-works" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF7996] hover:underline">
                See the full flow <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="sm:col-span-7">
              <CampusGroupArtwork />
            </div>
          </div>
        </Reveal>
      </section>

      {/* CONCISE COLLAPSIBLE FAQ */}
      <Reveal className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center font-heading text-3xl font-bold text-[#F7F4F5]">
          Quick answers
        </h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="h-fit rounded-2xl border border-[#30303A]/75 bg-[#16161B] shadow-card"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-2 px-5 py-4 text-left font-heading text-sm font-bold text-[#F7F4F5]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#FF7996] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#30303A]/65 px-5 py-3.5 text-xs leading-relaxed text-[#8E8E9B]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Reveal>

      {/* DARK MINIMALIST FINAL CTA */}
      <Reveal className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="double-bezel">
          <div className="double-bezel-inner relative overflow-hidden px-6 py-12 text-center sm:px-12 sm:py-16">
            <div aria-hidden="true" className="bg-transit-grid pointer-events-none absolute inset-0 opacity-35" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-56 w-80 -translate-x-1/2 rounded-full bg-[#F43F70]/12 blur-[120px]"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#F7F4F5] sm:text-5xl">
                Your next ride is heading out.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#8E8E9B] sm:text-base">
                Join verified JECRC University students and faculty sharing routes across Jaipur.
              </p>
              <div className="mt-7 flex justify-center">
                <Link to={user ? '/explore' : '/register'}>
                  <Button size="lg" className="gap-2">
                    Join Whee-Go <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      <Footer />
    </div>
  );
}
