import { Link } from 'react-router-dom';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Footer } from '@/components/layout/Footer';
import {
  HowItWorksInfographic,
  MatchingProcessDiagram,
  NotificationWorkflowDiagram,
} from '@/components/infographics/Infographics';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Motion';

export function HowItWorksPage() {
  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
            Platform Workflow
          </span>
          <h1 className="mt-3 font-heading text-4xl font-bold text-[#F7F4F5] sm:text-5xl">
            How Whee-Go works
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#8E8E9B]">
            Every connection is ID-verified, seat-capped, timed in IST, and coordinated in private chat.
          </p>
        </Reveal>

        <Reveal delayMs={60}>
          <HowItWorksInfographic />
        </Reveal>

        <Reveal delayMs={100}>
          <section className="space-y-5">
            <h2 className="font-heading text-2xl font-bold text-[#F7F4F5]">
              Connection lifecycle
            </h2>
            <MatchingProcessDiagram />
          </section>
        </Reveal>

        <section className="space-y-5">
          <h2 className="font-heading text-2xl font-bold text-[#F7F4F5]">
            Notification flow
          </h2>
          <NotificationWorkflowDiagram />
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#30303A]/75 bg-[#16161B] p-6 shadow-card">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#F7F4F5]">
              Peer coordination boundary
            </h2>
            <p className="mt-1 text-sm text-[#8E8E9B]">
              Whee-Go never assigns drivers, calculates fares, or tracks live GPS. Participants arrange transport independently.
            </p>
          </div>
          <Link to="/register">
            <Button>Join Whee-Go</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
