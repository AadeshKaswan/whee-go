import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Footer } from '@/components/layout/Footer';
import { CampusGroupArtwork } from '@/components/illustrations/Illustrations';
import { Card, CardContent } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Motion';
import { Shield, Lock, Clock, Users } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
              About Whee-Go
            </span>
            <h1 className="mt-3 font-heading text-4xl font-bold text-[#F7F4F5] sm:text-5xl">
              Built for JECRC University mobility
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#8E8E9B]">
              Students and faculty commute daily between Sitapura campus, Jaipur Railway Station, and the airport. Whee-Go makes overlapping routes easy to discover inside a verified campus circle.
            </p>
          </Reveal>
          <Reveal delayMs={80} variant="scale" className="lg:col-span-6">
            <CampusGroupArtwork />
          </Reveal>
        </div>

        <Reveal delayMs={120} className="grid gap-5 sm:grid-cols-2">
          <Card>
            <CardContent className="space-y-2">
              <Shield className="h-5 w-5 text-[#FF7996]" />
              <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Peer coordination only</h2>
              <p className="text-sm leading-relaxed text-[#8E8E9B]">
                We do not book cabs, assign drivers, or process payments. Members travel together independently.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <Lock className="h-5 w-5 text-[#FF7996]" />
              <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Privacy-first design</h2>
              <p className="text-sm leading-relaxed text-[#8E8E9B]">
                Phone numbers, university IDs, and exact addresses stay off public listings. ID documents sit in private admin storage.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <Clock className="h-5 w-5 text-[#FF7996]" />
              <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Consistent IST timing</h2>
              <p className="text-sm leading-relaxed text-[#8E8E9B]">
                Every departure schedule, confirmation timer, and alert runs on Asia/Kolkata (IST).
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <Users className="h-5 w-5 text-[#FF7996]" />
              <h2 className="font-heading text-lg font-bold text-[#F7F4F5]">Students &amp; faculty together</h2>
              <p className="text-sm leading-relaxed text-[#8E8E9B]">
                Clear role tags distinguish students and faculty with the same verification and safety rules.
              </p>
            </CardContent>
          </Card>
        </Reveal>
      </main>
      <Footer />
    </div>
  );
}
