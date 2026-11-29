import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, XCircle } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Footer } from '@/components/layout/Footer';
import { TrustVerificationDiagram } from '@/components/infographics/Infographics';
import { IdCardVerifyArtwork } from '@/components/illustrations/Illustrations';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { VerificationBadge } from '@/components/ui/Badge';
import { Reveal } from '@/components/ui/Motion';
import { useAuth } from '@/hooks/useAuth';

export function VerificationStatusPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5]">
      <PublicNavbar />
      <main className="mx-auto max-w-5xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <span className="inline-block rounded-full border border-[#30303A]/80 bg-[#16161B] px-3 py-1 text-xs font-semibold text-[#FF7996]">
              Community Safety Standard
            </span>
            <h1 className="mt-3 font-heading text-4xl font-bold text-[#F7F4F5]">
              University ID Verification Policy
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#8E8E9B]">
              Every JECRC University student and faculty member verifies their campus ID before publishing or joining rides.
            </p>
          </Reveal>
          <Reveal delayMs={80} variant="scale" className="md:col-span-5">
            <IdCardVerifyArtwork className="mx-auto w-full max-w-[290px]" />
          </Reveal>
        </div>

        <TrustVerificationDiagram currentStatus={user?.verificationStatus} />

        {user ? (
          <Card className="shadow-elevated">
            <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-[#8E8E9B]">Signed in as {user.fullName}</p>
                <div className="mt-2">
                  <VerificationBadge status={user.verificationStatus} isDemo={user.isDemo} />
                </div>
              </div>
              <Link to="/verification">
                <Button>Manage ID Submission</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-elevated">
            <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-sm text-[#C8C8D2]">Sign in to check your verification status or upload your ID card.</p>
              <Link to="/login">
                <Button>Sign In</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="space-y-2">
              <Clock className="h-5 w-5 text-[#FCD34D]" />
              <h2 className="font-heading text-sm font-bold text-[#F7F4F5]">PENDING</h2>
              <p className="text-xs text-[#8E8E9B]">
                Default state after signup. Upload your ID card for manual admin review.
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#10B981]/25">
            <CardContent className="space-y-2">
              <ShieldCheck className="h-5 w-5 text-[#6EE7B7]" />
              <h2 className="font-heading text-sm font-bold text-[#F7F4F5]">VERIFIED</h2>
              <p className="text-xs text-[#8E8E9B]">
                Unlocks posting rides, joining routes, and private 1:1 chat.
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#F43F70]/30">
            <CardContent className="space-y-2">
              <XCircle className="h-5 w-5 text-[#FF7996]" />
              <h2 className="font-heading text-sm font-bold text-[#F7F4F5]">REJECTED</h2>
              <p className="text-xs text-[#8E8E9B]">
                Includes an admin note so you can upload a clearer ID photo right away.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
