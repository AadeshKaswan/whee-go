import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { WheeGoLogo } from '@/components/brand/WheeGoLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#30303A]/60 bg-[#0B0B0E] text-[#F7F4F5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <WheeGoLogo variant="light" size="lg" showTagline />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#8E8E9B]">
              Peer route sharing built exclusively for JECRC University students and faculty.
            </p>
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#30303A]/70 bg-[#16161B] p-3.5 text-xs leading-relaxed text-[#8E8E9B]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7996]" />
              <p>
                Peer discovery and coordination only. No platform vehicles, assigned drivers, fare calculation, or live GPS tracking.
              </p>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#FF7996]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#8E8E9B]">
              <li><Link to="/" className="hover:text-[#F7F4F5]">Home</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#F7F4F5]">How It Works</Link></li>
              <li><Link to="/about" className="hover:text-[#F7F4F5]">About</Link></li>
              <li><Link to="/register" className="hover:text-[#F7F4F5]">Join Whee-Go</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#FF7996]">
              Trust &amp; Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#8E8E9B]">
              <li><Link to="/verification-status" className="hover:text-[#F7F4F5]">Privacy &amp; ID Policy</Link></li>
              <li><Link to="/help" className="hover:text-[#F7F4F5]">Help &amp; Feedback</Link></li>
              <li><Link to="/login" className="hover:text-[#F7F4F5]">Member Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#30303A]/60 pt-6 text-xs text-[#8E8E9B] sm:flex-row">
          <p>© {new Date().getFullYear()} Whee-Go, JECRC University Mobility Community (IST).</p>
          <p className="font-heading font-semibold text-[#FF7996]">Go your way. Go together.</p>
        </div>
      </div>
    </footer>
  );
}
